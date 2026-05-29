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
        Schema::table('patagonia_sales', function (Blueprint $table) {
            // Si withdrawal_id es NULL, el dinero sigue en caja.
            // Si tiene ID, ese dinero ya se retiró.
            $table->foreignId('withdrawal_id')->nullable()->constrained('patagonia_withdrawals')->onDelete('set null');
        });
    }
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('patagonia_sales', function (Blueprint $table) {
            //
        });
    }
};
