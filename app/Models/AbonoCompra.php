<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AbonoCompra extends Model
{
    use HasFactory;

    protected $table = 'abonos_compras';

    protected $fillable = [
        'compra_id',
        'monto',
        'fecha',
        'metodo',
        'user_id',
        'notas'
    ];

    public function compra(): BelongsTo
    {
        return $this->belongsTo(Compra::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
