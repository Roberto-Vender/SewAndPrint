<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MaterialResource;
use App\Models\Material;
use App\Models\Order;
use Illuminate\Http\JsonResponse;

class ReportController extends Controller
{
    public function index(): JsonResponse
    {
        $monthStart = now()->startOfMonth();
        $activeOrders = Order::query()->where('status', '!=', 'completed');
        $lowStockMaterials = Material::query()->orderBy('stock_quantity')->get()->filter->is_low_stock;

        return response()->json([
            'summary' => [
                'orders_this_month' => Order::query()->where('created_at', '>=', $monthStart)->count(),
                'completed_this_month' => Order::query()->where('completed_at', '>=', $monthStart)->count(),
                'payments_this_month' => (float) Order::query()->where('deposit_received_at', '>=', $monthStart)->sum('down_payment'),
                'active_orders' => (clone $activeOrders)->count(),
                'overdue_orders' => (clone $activeOrders)->whereDate('promised_at', '<', today())->count(),
                'low_stock_materials' => $lowStockMaterials->count(),
            ],
            'orders_by_status' => Order::query()
                ->selectRaw('status, COUNT(*) as total')
                ->groupBy('status')
                ->orderBy('status')
                ->get()
                ->map(fn ($row): array => ['status' => $row->status, 'total' => (int) $row->total]),
            'top_products' => Order::query()
                ->selectRaw('product_name, SUM(quantity) as quantity, COUNT(*) as orders_count')
                ->groupBy('product_name')
                ->orderByDesc('quantity')
                ->limit(5)
                ->get()
                ->map(fn ($row): array => [
                    'product_name' => $row->product_name,
                    'quantity' => (int) $row->quantity,
                    'orders_count' => (int) $row->orders_count,
                ]),
            'orders_by_type' => Order::query()
                ->selectRaw('order_type, COUNT(*) as total')
                ->groupBy('order_type')
                ->orderBy('order_type')
                ->get()
                ->map(fn ($row): array => ['order_type' => $row->order_type, 'total' => (int) $row->total]),
            'low_stock_materials' => MaterialResource::collection($lowStockMaterials->take(5))->resolve(request()),
        ]);
    }
}
