<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MaterialResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'category' => $this->category,
            'sku' => $this->sku,
            'unit' => $this->unit,
            'stock_quantity' => (float) $this->stock_quantity,
            'minimum_stock' => (float) $this->minimum_stock,
            'maximum_stock' => $this->maximum_stock === null ? null : (float) $this->maximum_stock,
            'average_daily_usage' => (float) $this->average_daily_usage,
            'lead_time_days' => $this->lead_time_days,
            'safety_stock' => (float) $this->safety_stock,
            'reorder_point' => $this->reorder_point,
            'is_low_stock' => $this->is_low_stock,
            'suggested_reorder_quantity' => $this->maximum_stock === null
                ? null
                : max(0, (float) $this->maximum_stock - (float) $this->stock_quantity),
            'supplier' => $this->supplier,
            'notes' => $this->notes,
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
