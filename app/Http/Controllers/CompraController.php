<?php

declare(strict_types=1);

// filepath: app/Http/Controllers/CompraController.php

namespace App\Http\Controllers;

use App\Models\Compra;
use App\Models\DetalleCompra;
use App\Models\Producto;
use App\Models\Proveedor;
use App\Models\AbonoCompra;
use App\Services\InventarioService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Barryvdh\DomPDF\Facade\Pdf;

class CompraController extends Controller
{
    public function index(Request $request)
    {
        $compras = Compra::with(['proveedor', 'user'])->latest()->paginate(10);

        if ($request->wantsJson()) {
            return $compras;
        }

        return Inertia::render('Compras/Index', [
            'compras' => $compras
        ]);
    }

    public function create()
    {
        return Inertia::render('Compras/Create', [
            'proveedores' => Proveedor::all(),
            'productos' => Producto::all(),
            'categorias' => \App\Models\Categoria::all()
        ]);
    }

    public function store(\App\Http\Requests\CompraStoreRequest $request, \App\Actions\Compras\CreateCompraAction $action)
    {
        $this->authorize('create', Compra::class);

        $action->execute($request->validated());

        return redirect()->route('compras.index')->with('message', 'Compra registrada con éxito y stock actualizado');
    }

    public function show(Compra $compra)
    {
        return Inertia::render('Compras/Show', [
            'compra' => $compra->load(['proveedor', 'user', 'detalles.producto'])
        ]);
    }

    public function downloadPDF(Compra $compra)
    {
        $compra->load(['proveedor', 'user', 'detalles.producto']);
        $pdf = Pdf::loadView('pdf.compra', compact('compra'));
        return $pdf->stream('compra-' . $compra->numero_comprobante . '.pdf');
    }

    public function destroy(Request $request, Compra $compra)
    {
        DB::transaction(function () use ($compra) {
            foreach ($compra->detalles as $detalle) {
                // Restar lo que se compró y registrar movimiento
                InventarioService::registrarMovimiento(
                    $detalle->producto_id,
                    $detalle->cantidad,
                    'SALIDA',
                    'ANULACION COMPRA',
                    $compra
                );
            }
            $compra->update(['estado' => 'ANULADO']);
        });

        return redirect()->back()->with('message', 'Compra anulada correctamente');
    }
}
