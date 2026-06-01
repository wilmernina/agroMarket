<?php

namespace App\Http\Controllers;

use App\Models\Cotizacion;
use App\Models\DetalleCotizacion;
use App\Models\Producto;
use App\Models\Cliente;
use App\Models\Venta;
use App\Models\DetalleVenta;
use App\Services\InventarioService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Barryvdh\DomPDF\Facade\Pdf;

class CotizacionController extends Controller
{
    public function index()
    {
        return Inertia::render('Cotizaciones/Index', [
            'cotizaciones' => Cotizacion::with(['cliente', 'user'])->latest()->paginate(10)
        ]);
    }

    public function create()
    {
        return Inertia::render('Cotizaciones/Create', [
            'clientes' => Cliente::all(),
            'productos' => Producto::all(),
            'categorias' => \App\Models\Categoria::all()
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'cliente_id' => 'required|exists:clientes,id',
            'detalles' => 'required|array|min:1',
            'detalles.*.producto_id' => 'required|exists:productos,id',
            'detalles.*.cantidad' => 'required|integer|min:1',
            'total' => 'required|numeric|min:0',
        ]);

        $cotizacion = DB::transaction(function () use ($request) {
            $cotizacion = Cotizacion::create([
                'numero_cotizacion' => 'COT-' . str_pad((string)(Cotizacion::count() + 1), 8, '0', STR_PAD_LEFT),
                'user_id' => Auth::id(),
                'cliente_id' => $request->cliente_id,
                'total' => $request->total,
                'fecha_vencimiento' => now()->addDays(7)->toDateString(),
                'estado' => 'PENDIENTE',
                'observaciones' => $request->observaciones,
            ]);

            foreach ($request->detalles as $detalle) {
                DetalleCotizacion::create([
                    'cotizacion_id' => $cotizacion->id,
                    'producto_id' => $detalle['producto_id'],
                    'cantidad' => $detalle['cantidad'],
                    'precio' => $detalle['precio'],
                    'descuento' => 0,
                ]);
            }

            return $cotizacion;
        });

        return redirect()->route('cotizaciones.index')->with('message', 'Cotización generada con éxito');
    }

    public function show(Cotizacion $cotizacion)
    {
        return Inertia::render('Cotizaciones/Show', [
            'cotizacion' => $cotizacion->load(['cliente', 'user', 'detalles.producto'])
        ]);
    }

    public function downloadPDF(Cotizacion $cotizacion)
    {
        $cotizacion->load(['cliente', 'user', 'detalles.producto']);
        $pdf = Pdf::loadView('pdf.cotizacion', compact('cotizacion'));
        return $pdf->stream('cotizacion-' . $cotizacion->numero_cotizacion . '.pdf');
    }

    public function destroy(Cotizacion $cotizacion)
    {
        $cotizacion->delete();
        return redirect()->back()->with('message', 'Cotización eliminada correctamente');
    }

    public function convertToSale(Cotizacion $cotizacion)
    {
        if ($cotizacion->estado !== 'PENDIENTE') {
            return redirect()->back()->with('error', 'Esta cotización ya fue procesada');
        }

        try {
            DB::transaction(function () use ($cotizacion) {
                // Crear la Venta
                $venta = Venta::create([
                    'numero_comprobante' => 'V-' . str_pad((string)(Venta::count() + 1), 8, '0', STR_PAD_LEFT),
                    'user_id' => Auth::id(),
                    'cliente_id' => $cotizacion->cliente_id,
                    'impuesto' => $cotizacion->total * 0.18,
                    'total' => $cotizacion->total,
                    'metodo_pago' => 'CONTADO', // Por defecto
                    'monto_pagado' => $cotizacion->total,
                    'monto_pendiente' => 0,
                    'estado' => 'VALIDO',
                ]);

                foreach ($cotizacion->detalles as $detalle) {
                    DetalleVenta::create([
                        'venta_id' => $venta->id,
                        'producto_id' => $detalle->producto_id,
                        'cantidad' => $detalle->cantidad,
                        'precio' => $detalle->precio,
                        'descuento' => $detalle->descuento,
                    ]);

                    // Actualizar Stock y Registrar Movimiento
                    InventarioService::registrarMovimiento(
                        $detalle->producto_id,
                        $detalle->cantidad,
                        'SALIDA',
                        'VENTA (DESDE COTIZACION)',
                        $venta
                    );
                }

                $cotizacion->update(['estado' => 'ACEPTADA']);
            });

            return redirect()->route('ventas.index')->with('message', 'Cotización convertida en venta exitosamente');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Error al convertir: ' . $e->getMessage());
        }
    }
}
