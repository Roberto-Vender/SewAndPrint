<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMaterialRequest;
use App\Http\Requests\UpdateMaterialRequest;
use App\Http\Resources\MaterialResource;
use App\Models\Material;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

class MaterialController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return MaterialResource::collection(Material::query()->orderBy('name')->get());
    }

    public function store(StoreMaterialRequest $request): MaterialResource
    {
        $material = DB::transaction(function () use ($request): Material {
            $material = Material::create($request->validated());

            if ((float) $material->stock_quantity > 0) {
                $material->stockMovements()->create([
                    'type' => 'received',
                    'quantity' => $material->stock_quantity,
                    'note' => 'Opening stock',
                ]);
            }

            return $material;
        });

        return new MaterialResource($material);
    }

    public function show(Material $material): MaterialResource
    {
        return new MaterialResource($material);
    }

    public function update(UpdateMaterialRequest $request, Material $material): MaterialResource
    {
        $material->update($request->validated());

        return new MaterialResource($material->refresh());
    }

    public function destroy(Material $material): Response
    {
        if ($material->requiredOrders()->exists() || $material->stockMovements()->where(function ($query): void {
            $query->where('type', '!=', 'received')->orWhereNull('note')->orWhere('note', '!=', 'Opening stock');
        })->exists()) {
            throw ValidationException::withMessages([
                'material' => 'Materials linked to stock history or job tickets cannot be deleted.',
            ]);
        }

        DB::transaction(function () use ($material): void {
            $material->stockMovements()->delete();
            $material->delete();
        });

        return response()->noContent();
    }
}
