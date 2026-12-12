<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number')->unique();
            $table->string('customer_name');
            $table->string('customer_phone')->nullable();
            $table->string('order_type', 30);
            $table->string('product_name');
            $table->unsignedInteger('quantity');
            $table->text('design_notes')->nullable();
            $table->string('design_file_path')->nullable();
            $table->decimal('down_payment', 10, 2)->default(0);
            $table->timestamp('deposit_received_at')->nullable()->index();
            $table->date('promised_at')->index();
            $table->string('status', 30)->default('pending')->index();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
