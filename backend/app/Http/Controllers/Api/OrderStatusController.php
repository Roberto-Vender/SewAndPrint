<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateOrderStatusRequest;
use App\Http\Resources\OrderResource;
use App\Models\Material;
use App\Models\Order;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderStatusController extends Controller
{
    private const STATUS_WORKFLOWS = [
        'sew_and_print' => ['pending', 'sewing', 'printing', 'quality_check', 'packing', 'completed'],
        'print_only' => ['pending', 'printing', 'quality_check', 'packing', 'completed'],
    ];

    public function update(UpdateOrderStatusRequest $request, Order $order): OrderResource
    {
        $data = $request->validated();
        $updatedOrder = DB::transaction(function () use ($data, $order): Order {
            $lockedOrder = Order::query()->lockForUpdate()->findOrFail($order->id);
            $workflow = self::STATUS_WORKFLOWS[$lockedOrder->order_type];
            $currentIndex = array_search($lockedOrder->status, $workflow, true);
            $nextStatus = $workflow[$currentIndex + 1] ?? null;

            if ($data['status'] !== $nextStatus) {
                throw ValidationException::withMessages([
                    'status' => ['Orders must move through their production stages in order.'],
                ]);
            }

            if ($data['status'] === 'completed' && (float) $lockedOrder->down_payment < (float) $lockedOrder->total_price) {
                throw ValidationException::withMessages([
                    'status' => ['This order is not fully paid yet. Please collect the full balance before completing it.'],
                ]);
            }

            if ($lockedOrder->status === 'pending') {
                $requiredMaterials = $lockedOrder->requiredMaterials()
                    ->orderBy('materials.id')
                    ->get();

                if ($requiredMaterials->isEmpty()) {
                    throw ValidationException::withMessages([
                        'status' => ['Add this order’s required materials before releasing it to production.'],
                    ]);
                }

                $lockedMaterials = Material::query()
                    ->whereKey($requiredMaterials->modelKeys())
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->get()
                    ->keyBy('id');

                $insufficientMaterials = $requiredMaterials->filter(
                    fn ($material): bool => (float) $lockedMaterials->get($material->id)->stock_quantity < (float) $material->pivot->quantity_required,
                );

                if ($insufficientMaterials->isNotEmpty()) {
                    throw ValidationException::withMessages([
                        'status' => ['Record enough material stock before releasing this order to production.'],
                    ]);
                }

                foreach ($requiredMaterials as $requiredMaterial) {
                    $quantity = (float) $requiredMaterial->pivot->quantity_required;
                    $material = $lockedMaterials->get($requiredMaterial->id);
                    $material->decrement('stock_quantity', $quantity);
                    $lockedOrder->stockMovements()->create([
                        'material_id' => $material->id,
                        'type' => 'used',
                        'quantity' => $quantity,
                        'note' => 'Consumed when production started.',
                    ]);
                }
            }

            $previousStatus = $lockedOrder->status;
            $lockedOrder->update([
                'status' => $data['status'],
                'completed_at' => $data['status'] === 'completed' ? now() : null,
            ]);
            $lockedOrder->statusHistory()->create([
                'from_status' => $previousStatus,
                'to_status' => $data['status'],
                'note' => $data['note'] ?? null,
            ]);

            return $lockedOrder;
        });

        return new OrderResource($updatedOrder->load(['statusHistory', 'requiredMaterials']));
    }
}
