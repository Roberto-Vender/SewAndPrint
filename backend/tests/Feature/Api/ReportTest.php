<?php

namespace Tests\Feature\Api;

use App\Http\Middleware\RequireAdminToken;
use App\Models\Order;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReportTest extends TestCase
{
    use RefreshDatabase;

    public function test_reports_include_order_totals_by_order_type(): void
    {
        Order::query()->create([
            'order_number' => 'ORD-PRINT-001',
            'customer_name' => 'Customer One',
            'order_type' => 'print_only',
            'product_name' => 'Printed shirt',
            'quantity' => 3,
            'promised_at' => now()->addWeek()->toDateString(),
        ]);
        Order::query()->create([
            'order_number' => 'ORD-PRINT-002',
            'customer_name' => 'Customer Two',
            'order_type' => 'print_only',
            'product_name' => 'Printed shirt',
            'quantity' => 2,
            'promised_at' => now()->addWeek()->toDateString(),
        ]);
        Order::query()->create([
            'order_number' => 'ORD-SEW-001',
            'customer_name' => 'Customer Three',
            'order_type' => 'sew_and_print',
            'product_name' => 'Custom jersey',
            'quantity' => 1,
            'promised_at' => now()->addWeek()->toDateString(),
        ]);

        $this->withoutMiddleware(RequireAdminToken::class)
            ->getJson('/api/reports')
            ->assertOk()
            ->assertJsonPath('orders_by_type.0.order_type', 'print_only')
            ->assertJsonPath('orders_by_type.0.total', 2)
            ->assertJsonPath('orders_by_type.1.order_type', 'sew_and_print')
            ->assertJsonPath('orders_by_type.1.total', 1);
    }
}
