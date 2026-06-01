<?php

declare(strict_types=1);

// filepath: app/Http/Controllers/VentaController.php

namespace App\Http\Controllers;

use App\Models\Venta;
use App\Models\DetalleVenta;
use App\Models\Producto;
use App\Models\Cliente;
use App\Models\AbonoVenta;
use App\Services\InventarioService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Barryvdh\DomPDF\Facade\Pdf;

class VentaController extends Controller
{
    public function index(Request $request)
    {
        $ventas = Venta::with(['cliente', 'user'])->latest()->paginate(10);

        if ($request->wantsJson()) {
            return $ventas;
        }

        return Inertia::render('Ventas/Index', [
            'ventas' => $ventas
        ]);
    }

    public function create()
    {
        return Inertia::render('Ventas/Create', [
            'clientes' => Cliente::all(),
            'productos' => Producto::where('stock', '>', 0)->get(),
            'categorias' => \App\Models\Categoria::all()
        ]);
    }

    public function store(\App\Http\Requests\VentaStoreRequest $request, \App\Actions\Ventas\CreateVentaAction $action)
    {
        $venta = $action->execute($request->validated());

        return redirect()->route('ventas.index')->with([
            'message' => 'Venta realizada con éxito',
            'last_venta_id' => $venta->id
        ]);
    }

    public function show(Venta $venta)
    {
        return Inertia::render('Ventas/Show', [
            'venta' => $venta->load(['cliente', 'user', 'detalles.producto'])
        ]);
    }

    public function downloadPDF(Venta $venta)
    {
        $venta->load(['cliente', 'user', 'detalles.producto']);
        $pdf = Pdf::loadView('pdf.venta', compact('venta'));
        
        // 80mm = ~226.77 puntos. Altura dinámica basada en cantidad de items
        $altura = 350 + ($venta->detalles->count() * 30); 
        $pdf->setPaper([0, 0, 226.77, $altura]);
        
        return $pdf->stream('venta-' . $venta->numero_comprobante . '.pdf');
    }

    public function destroy(Request $request, Venta $venta)
    {
        $this->authorize('delete', $venta);

        DB::transaction(function () use ($venta) {
            foreach ($venta->detalles as $detalle) {
                // Devolver stock y registrar movimiento
                InventarioService::registrarMovimiento(
                    $detalle->producto_id,
                    $detalle->cantidad,
                    'ENTRADA',
                    'ANULACION VENTA',
                    $venta
                );
            }
            $venta->update(['estado' => 'ANULADO']);
            $venta->registrarAuditoria('ANULADO', ['estado' => 'VALIDO'], ['estado' => 'ANULADO']);
        });

        if ($request->wantsJson()) {
            return response()->json(['message' => 'Venta anulada correctamente']);
        }

        return redirect()->back()->with('message', 'Venta anulada correctamente');
    }
}
