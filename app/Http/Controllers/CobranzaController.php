<?php

namespace App\Http\Controllers;

use App\Models\Venta;
use App\Models\AbonoVenta;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class CobranzaController extends Controller
{
    public function index(Request $request)
    {
        $query = Venta::with('cliente')
            ->where('metodo_pago', 'CREDITO')
            ->where('monto_pendiente', '>', 0)
            ->where('estado', 'VALIDO')
            ->latest();

        if ($request->search) {
            $query->whereHas('cliente', function($q) use ($request) {
                $q->where('nombre', 'like', '%' . $request->search . '%')
                  ->orWhere('numero_documento', 'like', '%' . $request->search . '%');
            });
        }

        return Inertia::render('Finanzas/Cobranzas', [
            'cuentas' => $query->paginate(10),
            'filtros' => $request->only(['search']),
            'totalPendiente' => $query->sum('monto_pendiente')
        ]);
    }

    public function registrarAbono(Request $request, Venta $venta)
    {
        $request->validate([
            'monto' => 'required|numeric|min:0.01|max:' . $venta->monto_pendiente,
            'metodo' => 'required|string',
            'notas' => 'nullable|string'
        ]);

        DB::transaction(function () use ($request, $venta) {
            AbonoVenta::create([
                'venta_id' => $venta->id,
                'monto' => $request->monto,
                'fecha' => now()->toDateString(),
                'metodo' => $request->metodo,
                'user_id' => Auth::id(),
                'notas' => $request->notas
            ]);

            $venta->increment('monto_pagado', $request->monto);
            $venta->decrement('monto_pendiente', $request->monto);
        });

        return redirect()->back()->with('message', 'Abono registrado con éxito');
    }

    public function historial(Venta $venta)
    {
        return response()->json([
            'abonos' => $venta->abonos()->with('user')->latest()->get()
        ]);
    }
}
