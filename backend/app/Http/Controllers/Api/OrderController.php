<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Http\Requests\UpdateOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

class OrderController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $orders = Order::query()
            ->with(['statusHistory', 'requiredMaterials'])
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')->toString()))
            ->when($request->filled('search'), function ($query) use ($request): void {
                $search = '%'.$request->string('search')->toString().'%';
                $query->where(function ($query) use ($search): void {
                    $query->where('order_number', 'like', $search)
                        ->orWhere('customer_name', 'like', $search)
                        ->orWhere('product_name', 'like', $search);
                });
            })
            ->when($request->boolean('queue'), function ($query): void {
                $query->where('status', '!=', 'completed')
                    ->orderByRaw('CASE WHEN deposit_received_at IS NULL THEN 1 ELSE 0 END')
                    ->orderBy('deposit_received_at')
                    ->orderBy('id');
            }, fn ($query) => $query->latest())
            ->get();

        return OrderResource::collection($orders);
    }

    public function store(StoreOrderRequest $request): OrderResource
    {
        $data = $request->validated();
        $materialRequirements = $data['material_requirements'] ?? [];
        unset($data['material_requirements']);

        $order = DB::transaction(function () use ($data, $materialRequirements): Order {
            $order = Order::create($data);
            $order->requiredMaterials()->sync($this->materialRequirementsForSync($materialRequirements));
            OrderStatusHistory::create([
                'order_id' => $order->id,
                'from_status' => null,
                'to_status' => $order->status,
                'note' => 'Order created',
            ]);

            return $order;
        });

        return new OrderResource($order->load(['statusHistory', 'requiredMaterials']));
    }

    public function show(Order $order): OrderResource
    {
        return new OrderResource($order->load(['statusHistory', 'requiredMaterials']));
    }

    public function update(UpdateOrderRequest $request, Order $order): OrderResource
    {
        $data = $request->validated();
        $materialRequirements = $data['material_requirements'] ?? null;
        unset($data['material_requirements']);

        if (isset($data['order_type']) && $order->status !== 'pending' && $data['order_type'] !== $order->order_type) {
            throw ValidationException::withMessages([
                'order_type' => 'Order type cannot be changed after production has started.',
            ]);
        }

        DB::transaction(function () use ($data, $materialRequirements, $order): void {
            $order->update($data);

            if ($materialRequirements !== null) {
                $order->requiredMaterials()->sync($this->materialRequirementsForSync($materialRequirements));
            }
        });

        return new OrderResource($order->load(['statusHistory', 'requiredMaterials']));
    }

    public function destroy(Order $order): Response
    {
        if ($order->stockMovements()->exists()) {
            throw ValidationException::withMessages([
                'order' => 'This order is linked to inventory activity and cannot be deleted.',
            ]);
        }

        $order->delete();

        return response()->noContent();
    }

    public function queue(): AnonymousResourceCollection
    {
        $orders = Order::query()
            ->with(['statusHistory', 'requiredMaterials'])
            ->where('status', '!=', 'completed')
            ->orderByRaw('CASE WHEN deposit_received_at IS NULL THEN 1 ELSE 0 END')
            ->orderBy('deposit_received_at')
            ->orderBy('id')
            ->get();

        return OrderResource::collection($orders);
    }

    /** @param array<int, array{material_id: int, quantity_required: numeric-string|int|float}> $requirements
     * @return array<int, array{quantity_required: numeric-string|int|float}>
     */
    private function materialRequirementsForSync(array $requirements): array
    {
        $syncData = [];

        foreach ($requirements as $requirement) {
            $syncData[(int) $requirement['material_id']] = [
                'quantity_required' => $requirement['quantity_required'],
            ];
        }

        return $syncData;
    }
}
