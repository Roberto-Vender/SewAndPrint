<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreStockMovementRequest;
use App\Http\Resources\MaterialResource;
use App\Models\Material;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StockMovementController extends Controller
{
    public function index(Material $material): JsonResponse
    {
        return response()->json([
            'data' => $material->stockMovements()
                ->with('order:id,order_number')
                ->latest()
                ->limit(20)
                ->get()
                ->map(fn ($movement): array => [
                    'id' => $movement->id,
                    'type' => $movement->type,
                    'quantity' => (float) $movement->quantity,
                    'note' => $movement->note,
                    'order_number' => $movement->order?->order_number,
                    'created_at' => $movement->created_at?->toIso8601String(),
                ]),
        ]);
    }

    public function store(StoreStockMovementRequest $request, Material $material): JsonResponse
    {
        $data = $request->validated();
        $movement = DB::transaction(function () use ($data, $material) {
            $lockedMaterial = Material::query()->lockForUpdate()->findOrFail($material->id);
            $quantity = (float) $data['quantity'];

            if ($data['type'] === 'used' && $quantity > (float) $lockedMaterial->stock_quantity) {
                throw ValidationException::withMessages([
                    'quantity' => 'Usage cannot be greater than the available stock.',
                ]);
            }

            if ($data['type'] === 'received') {
                $lockedMaterial->increment('stock_quantity', $quantity);
            } else {
                $lockedMaterial->decrement('stock_quantity', $quantity);
            }

            return $lockedMaterial->stockMovements()->create($data);
        });

        return response()->json([
            'movement_id' => $movement->id,
            'material' => (new MaterialResource($material->refresh()))->resolve(request()),
        ], 201);
    }
}
