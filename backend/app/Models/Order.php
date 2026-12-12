<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Order extends Model
{
    protected $attributes = [
        'status' => 'pending',
    ];

    protected $fillable = [
        'order_number',
        'customer_name',
        'customer_phone',
        'order_type',
        'product_name',
        'quantity',
        'jersey_specs',
        'design_notes',
        'down_payment',
        'total_price',
        'deposit_received_at',
        'promised_at',
        'status',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'jersey_specs' => 'array',
            'down_payment' => 'decimal:2',
            'total_price' => 'decimal:2',
            'deposit_received_at' => 'datetime',
            'promised_at' => 'date',
            'completed_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Order $order): void {
            if (blank($order->order_number)) {
                $order->order_number = 'ORD-'.now()->format('ymd').'-'.Str::upper(Str::random(6));
            }
        });
    }

    public function statusHistory(): HasMany
    {
        return $this->hasMany(OrderStatusHistory::class);
    }

    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }

    public function requiredMaterials(): BelongsToMany
    {
        return $this->belongsToMany(Material::class)->withPivot('quantity_required')->withTimestamps();
    }
}
