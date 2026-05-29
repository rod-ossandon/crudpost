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
        Schema::create('patagonia_withdrawals', function (Blueprint $table) {
            $table->id();
            $table->integer('total_amount'); // Monto total retirado
            $table->integer('total_items');  // Cantidad de productos en este corte
            $table->text('notes')->nullable(); // Opcional: Para notas como "Compra de mercadería"
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('patagonia_withdrawals');
    }
};
