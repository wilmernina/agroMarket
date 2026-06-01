<?php

declare(strict_types=1);

// filepath: app/Models/Venta.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Venta extends Model
{
    use \App\Traits\Auditable;

    protected $table = 'ventas';

    protected $fillable = [
        'numero_comprobante', 'user_id', 'cliente_id', 'impuesto', 'total', 
        'metodo_pago', 'sub_metodo_pago', 'monto_pagado', 'monto_pendiente', 'estado'
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class);
    }

    public function detalles(): HasMany
    {
        return $this->hasMany(DetalleVenta::class);
    }

    public function abonos(): HasMany
    {
        return $this->hasMany(AbonoVenta::class);
    }
}
