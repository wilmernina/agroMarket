<?php

namespace App\Http\Controllers;

use App\Models\MovimientoInventario;
use App\Models\Producto;
use App\Services\InventarioService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class InventarioController extends Controller
{
    public function index(Request $request)
    {
        $query = MovimientoInventario::with(['producto', 'user', 'referencia'])->latest();

        if ($request->producto_id) {
            $query->where('producto_id', $request->producto_id);
        }

        if ($request->tipo) {
            $query->where('tipo', $request->tipo);
        }

        $movimientos = $query->paginate(20);

        return Inertia::render('Inventario/Kardex', [
            'movimientos' => $movimientos,
            'productos' => Producto::all(['id', 'nombre']),
            'filtros' => $request->only(['producto_id', 'tipo'])
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'producto_id' => 'required|exists:productos,id',
            'cantidad' => 'required|integer|min:1',
            'tipo' => 'required|in:ENTRADA,SALIDA',
            'motivo' => 'required|string|max:255', // AJUSTE, MERMA, DEVOLUCION, etc.
        ]);

        InventarioService::registrarMovimiento(
            $request->producto_id,
            $request->cantidad,
            $request->tipo,
            $request->motivo
        );

        return redirect()->back()->with('message', 'Movimiento de inventario registrado con éxito');
    }
}
