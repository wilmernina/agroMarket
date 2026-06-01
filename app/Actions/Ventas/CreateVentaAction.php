<?php

namespace App\Actions\Ventas;

use App\Models\Venta;
use App\Models\DetalleVenta;
use App\Models\AbonoVenta;
use App\Services\InventarioService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class CreateVentaAction
{
    public function execute(array $data): Venta
    {
        return DB::transaction(function () use ($data) {
            $total = $data['total'];
            $montoPagado = $data['monto_pagado'];
            $montoPendiente = $data['metodo_pago'] === 'CREDITO' ? ($total - $montoPagado) : 0;
            $taxRate = config('settings.tax_rate', 0.18);

            $lastVenta = Venta::orderBy('id', 'desc')->lockForUpdate()->first();
            $nextNumber = $lastVenta ? ($lastVenta->id + 1) : 1;

            $venta = Venta::create([
                'numero_comprobante' => 'V-' . str_pad((string)$nextNumber, 8, '0', STR_PAD_LEFT),
                'user_id' => Auth::id(),
                'cliente_id' => $data['cliente_id'],
                'impuesto' => $total * ($taxRate / (1 + $taxRate)), // Ejemplo de cálculo si el total ya incluye IGV
                'total' => $total,
                'metodo_pago' => $data['metodo_pago'],
                'sub_metodo_pago' => $data['sub_metodo_pago'] ?? null,
                'monto_pagado' => $data['metodo_pago'] === 'CONTADO' && isset($data['monto_recibido']) && $data['monto_recibido'] > $total ? $data['monto_recibido'] : ($data['metodo_pago'] === 'CONTADO' ? $total : $montoPagado),
                'monto_pendiente' => $montoPendiente,
                'estado' => 'VALIDO',
            ]);

            if ($data['metodo_pago'] === 'CREDITO' && $montoPagado > 0) {
                AbonoVenta::create([
                    'venta_id' => $venta->id,
                    'monto' => $montoPagado,
                    'fecha' => now()->toDateString(),
                    'metodo' => 'EFECTIVO',
                    'user_id' => Auth::id(),
                    'notas' => 'Pago inicial'
                ]);
            }

            foreach ($data['detalles'] as $detalle) {
                DetalleVenta::create([
                    'venta_id' => $venta->id,
                    'producto_id' => $detalle['producto_id'],
                    'cantidad' => $detalle['cantidad'],
                    'precio' => $detalle['precio'],
                    'descuento' => 0,
                ]);

                InventarioService::registrarMovimiento(
                    $detalle['producto_id'], 
                    $detalle['cantidad'], 
                    'SALIDA', 
                    'VENTA', 
                    $venta
                );
            }

            return $venta;
        });
    }
}
