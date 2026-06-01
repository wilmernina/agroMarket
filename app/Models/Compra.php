<?php

declare(strict_types=1);

// filepath: app/Models/Compra.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Compra extends Model
{
    protected $table = 'compras';

    protected $fillable = [
        'numero_comprobante', 'user_id', 'proveedor_id', 'impuesto', 'total', 
        'metodo_pago', 'monto_pagado', 'monto_pendiente', 'estado'
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function proveedor(): BelongsTo
    {
        return $this->belongsTo(Proveedor::class);
    }

    public function detalles(): HasMany
    {
        return $this->hasMany(DetalleCompra::class);
    }

    public function abonos(): HasMany
    {
        return $this->hasMany(AbonoCompra::class);
    }
}
