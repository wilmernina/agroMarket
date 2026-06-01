<?php

namespace App\Actions\Compras;

use App\Models\Compra;
use App\Models\DetalleCompra;
use App\Models\Producto;
use App\Models\AbonoCompra;
use App\Services\InventarioService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class CreateCompraAction
{
    public function execute(array $data): Compra
    {
        return DB::transaction(function () use ($data) {
            $total = $data['total'];
            $montoPagado = $data['monto_pagado'];
            $montoPendiente = $data['metodo_pago'] === 'CREDITO' ? ($total - $montoPagado) : 0;
            $taxRate = config('settings.tax_rate', 0.18);

            $lastCompra = Compra::orderBy('id', 'desc')->lockForUpdate()->first();
            $nextNumber = $lastCompra ? ($lastCompra->id + 1) : 1;

            $compra = Compra::create([
                'numero_comprobante' => 'C-' . str_pad((string)$nextNumber, 8, '0', STR_PAD_LEFT),
                'user_id' => Auth::id(),
                'proveedor_id' => $data['proveedor_id'],
                'impuesto' => $total * ($taxRate / (1 + $taxRate)),
                'total' => $total,
                'metodo_pago' => $data['metodo_pago'],
                'monto_pagado' => $data['metodo_pago'] === 'CONTADO' ? $total : $montoPagado,
                'monto_pendiente' => $montoPendiente,
                'estado' => 'VALIDO',
            ]);

            if ($data['metodo_pago'] === 'CREDITO' && $montoPagado > 0) {
                AbonoCompra::create([
                    'compra_id' => $compra->id,
                    'monto' => $montoPagado,
                    'fecha' => now()->toDateString(),
                    'metodo' => 'EFECTIVO',
                    'user_id' => Auth::id(),
                    'notas' => 'Pago inicial al proveedor'
                ]);
            }

            foreach ($data['detalles'] as $detalle) {
                DetalleCompra::create([
                    'compra_id' => $compra->id,
                    'producto_id' => $detalle['producto_id'],
                    'cantidad' => $detalle['cantidad'],
                    'precio' => $detalle['precio'],
                ]);

                InventarioService::registrarMovimiento(
                    $detalle['producto_id'],
                    $detalle['cantidad'],
                    'ENTRADA',
                    'COMPRA',
                    $compra
                );

                Producto::find($detalle['producto_id'])->update(['precio_compra' => $detalle['precio']]);
            }

            return $compra;
        });
    }
}
