<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AbonoVenta extends Model
{
    use HasFactory;

    protected $table = 'abonos_ventas';

    protected $fillable = [
        'venta_id',
        'monto',
        'fecha',
        'metodo',
        'user_id',
        'notas'
    ];

    public function venta(): BelongsTo
    {
        return $this->belongsTo(Venta::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
