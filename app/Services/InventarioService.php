<?php

namespace App\Services;

use App\Models\Producto;
use App\Models\MovimientoInventario;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class InventarioService
{
    /**
     * Registra un movimiento de inventario y actualiza el stock del producto.
     *
     * @param int $productoId
     * @param int $cantidad
     * @param string $tipo 'ENTRADA' o 'SALIDA'
     * @param string $motivo 'COMPRA', 'VENTA', 'AJUSTE', 'MERMA', etc.
     * @param Model|null $referencia Objeto relacionado (Venta, Compra, etc.)
     * @return void
     */
    public static function registrarMovimiento($productoId, $cantidad, $tipo, $motivo, $referencia = null)
    {
        $producto = Producto::findOrFail($productoId);
        $stockAnterior = $producto->stock;

        if ($tipo === 'ENTRADA') {
            $producto->increment('stock', $cantidad);
        } else {
            if ($producto->stock < $cantidad) {
                throw new \App\Exceptions\BusinessException("Stock insuficiente para el producto: {$producto->nombre}. Stock disponible: {$producto->stock}");
            }
            $producto->decrement('stock', $cantidad);
        }

        $producto->refresh();

        MovimientoInventario::create([
            'producto_id' => $producto->id,
            'user_id' => Auth::id() ?? 1, // Fallback a user 1 si es por consola
            'tipo' => $tipo,
            'cantidad' => $cantidad,
            'motivo' => $motivo,
            'referencia_id' => $referencia?->id,
            'referencia_tipo' => $referencia ? get_class($referencia) : null,
            'stock_anterior' => $stockAnterior,
            'stock_actual' => $producto->stock,
        ]);
    }
}
