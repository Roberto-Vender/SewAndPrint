<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MaterialResource;
use App\Http\Resources\OrderResource;
use App\Models\Material;
use App\Models\Order;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $monthStart = now()->startOfMonth();
        $lowStockMaterials = Material::query()->orderBy('stock_quantity')->get()->filter->is_low_stock;
        $recentOrders = Order::query()->with('statusHistory')->latest()->limit(6)->get();

        return response()->json([
            'stats' => [
                'active_orders' => Order::query()->where('status', '!=', 'completed')->count(),
                'pending_orders' => Order::query()->where('status', 'pending')->count(),
                'in_production' => Order::query()->whereNotIn('status', ['pending', 'completed'])->count(),
                'completed_this_month' => Order::query()->where('completed_at', '>=', $monthStart)->count(),
                'overdue_orders' => Order::query()->where('status', '!=', 'completed')->whereDate('promised_at', '<', today())->count(),
                'low_stock_materials' => $lowStockMaterials->count(),
                'payments_this_month' => (float) Order::query()->where('deposit_received_at', '>=', $monthStart)->sum('down_payment'),
            ],
            'low_stock_materials' => MaterialResource::collection($lowStockMaterials->take(5))->resolve(request()),
            'recent_orders' => OrderResource::collection($recentOrders)->resolve(request()),
        ]);
    }
}
