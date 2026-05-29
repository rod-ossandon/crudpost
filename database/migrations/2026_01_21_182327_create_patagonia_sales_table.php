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
        Schema::create('patagonia_sales', function (Blueprint $table) {
            $table->id();
            $table->enum('type', ['helado', 'cassata']); // Tipo de producto
            $table->integer('quantity'); // Cantidad vendida
            $table->integer('unit_price'); // Precio al momento de la venta
            $table->integer('total_price'); // Total (cantidad * precio)
            $table->timestamps();
        });
    }
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('patagonia_sales');
    }
};
