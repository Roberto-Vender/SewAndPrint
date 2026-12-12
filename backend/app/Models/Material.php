<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Material extends Model
{
    protected $fillable = [
        'name',
        'category',
        'sku',
        'unit',
        'stock_quantity',
        'minimum_stock',
        'maximum_stock',
        'average_daily_usage',
        'lead_time_days',
        'safety_stock',
        'supplier',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'stock_quantity' => 'decimal:2',
            'minimum_stock' => 'decimal:2',
            'maximum_stock' => 'decimal:2',
            'average_daily_usage' => 'decimal:2',
            'lead_time_days' => 'integer',
            'safety_stock' => 'decimal:2',
        ];
    }

    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }

    public function requiredOrders(): BelongsToMany
    {
        return $this->belongsToMany(Order::class)->withPivot('quantity_required')->withTimestamps();
    }

    public function getReorderPointAttribute(): float
    {
        $leadTimeDemand = (float) $this->average_daily_usage * (int) $this->lead_time_days;

        return max((float) $this->minimum_stock, $leadTimeDemand + (float) $this->safety_stock);
    }

    public function getIsLowStockAttribute(): bool
    {
        return (float) $this->stock_quantity <= $this->reorder_point;
    }
}
