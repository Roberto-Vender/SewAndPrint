<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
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
            'order_number' => $this->order_number,
            'customer_name' => $this->customer_name,
            'customer_phone' => $this->customer_phone,
            'order_type' => $this->order_type,
            'order_type_label' => $this->order_type === 'sew_and_print' ? 'Sew and print' : 'Print only',
            'product_name' => $this->product_name,
            'quantity' => $this->quantity,
            'jersey_specs' => $this->jersey_specs ?? [],
            'design_notes' => $this->design_notes,
            'down_payment' => (float) $this->down_payment,
            'total_price' => (float) $this->total_price,
            'balance_due' => max(0, (float) $this->total_price - (float) $this->down_payment),
            'deposit_received_at' => $this->deposit_received_at?->toIso8601String(),
            'promised_at' => $this->promised_at?->toDateString(),
            'status' => $this->status,
            'status_label' => match ($this->status) {
                'pending' => 'Pending',
                'sewing' => 'Sewing',
                'printing' => 'Printing and pressing',
                'quality_check' => 'Quality checking',
                'packing' => 'Packing',
                'completed' => 'Completed',
                default => $this->status,
            },
            'status_history' => $this->whenLoaded('statusHistory', fn () => $this->statusHistory->map(fn ($entry): array => [
                'from_status' => $entry->from_status,
                'to_status' => $entry->to_status,
                'note' => $entry->note,
                'created_at' => $entry->created_at?->toIso8601String(),
            ])),
            'material_requirements' => $this->whenLoaded('requiredMaterials', fn () => $this->requiredMaterials->map(fn ($material): array => [
                'material_id' => $material->id,
                'material_name' => $material->name,
                'unit' => $material->unit,
                'quantity_required' => (float) $material->pivot->quantity_required,
                'stock_quantity' => (float) $material->stock_quantity,
                'is_sufficient' => (float) $material->stock_quantity >= (float) $material->pivot->quantity_required,
            ])),
            'has_stock_issues' => $this->whenLoaded('requiredMaterials', fn (): bool => $this->requiredMaterials->contains(
                fn ($material): bool => (float) $material->stock_quantity < (float) $material->pivot->quantity_required,
            )),
            'stock_check_complete' => $this->whenLoaded('requiredMaterials', fn (): bool => $this->requiredMaterials->isNotEmpty()),
            'completed_at' => $this->completed_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
