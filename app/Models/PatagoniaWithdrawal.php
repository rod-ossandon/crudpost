<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class PatagoniaWithdrawal extends Model
{
    use HasFactory;

    protected $fillable = ['total_amount', 'total_items', 'notes'];

    public function sales()
    {
        return $this->hasMany(PatagoniaSale::class, 'withdrawal_id');
    }
}
