<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PatagoniaSale extends Model
{
    use HasFactory;

    protected $fillable = ['type', 'quantity', 'unit_price', 'total_price'];

    const PRICE_HELADO = 1750;
    const PRICE_CASSATA = 5500;

    public function withdrawal()
    {
        return $this->belongsTo(PatagoniaWithdrawal::class);
    }

    // Scope para obtener solo lo que está "En Caja" (no retirado)
    public function scopePending($query)
    {
        return $query->whereNull('withdrawal_id');
    }
}
