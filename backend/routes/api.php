<?php

use App\Http\Controllers\Api\AdminLoginController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\MaterialController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\OrderStatusController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\StockMovementController;
use App\Http\Middleware\RequireAdminToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AdminLoginController::class, 'store'])->middleware('throttle:5,1');

Route::middleware(RequireAdminToken::class)->group(function (): void {
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/production-queue', [OrderController::class, 'queue']);
    Route::get('/reports', [ReportController::class, 'index']);

    Route::patch('/orders/{order}/status', [OrderStatusController::class, 'update']);
    Route::get('/materials/{material}/movements', [StockMovementController::class, 'index']);
    Route::post('/materials/{material}/movements', [StockMovementController::class, 'store']);

    Route::apiResource('orders', OrderController::class);
    Route::apiResource('materials', MaterialController::class);
});

Route::get('/health', function (): JsonResponse {
    return response()->json([
        'status' => 'ok',
        'message' => 'Laravel API is running.',
    ]);
});
