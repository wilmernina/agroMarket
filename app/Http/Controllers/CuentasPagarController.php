<?php

namespace App\Http\Controllers;

use App\Models\Compra;
use App\Models\AbonoCompra;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class CuentasPagarController extends Controller
{
    public function index(Request $request)
    {
        $query = Compra::with('proveedor')
            ->where('metodo_pago', 'CREDITO')
            ->where('monto_pendiente', '>', 0)
            ->where('estado', 'VALIDO')
            ->latest();

        if ($request->search) {
            $query->whereHas('proveedor', function($q) use ($request) {
                $q->where('nombre', 'like', '%' . $request->search . '%')
                  ->orWhere('ruc', 'like', '%' . $request->search . '%');
            });
        }

        return Inertia::render('Finanzas/CuentasPagar', [
            'cuentas' => $query->paginate(10),
            'filtros' => $request->only(['search']),
            'totalPendiente' => $query->sum('monto_pendiente')
        ]);
    }

    public function registrarAbono(Request $request, Compra $compra)
    {
        $request->validate([
            'monto' => 'required|numeric|min:0.01|max:' . $compra->monto_pendiente,
            'metodo' => 'required|string',
            'notas' => 'nullable|string'
        ]);

        DB::transaction(function () use ($request, $compra) {
            AbonoCompra::create([
                'compra_id' => $compra->id,
                'monto' => $request->monto,
                'fecha' => now()->toDateString(),
                'metodo' => $request->metodo,
                'user_id' => Auth::id(),
                'notas' => $request->notas
            ]);

            $compra->increment('monto_pagado', $request->monto);
            $compra->decrement('monto_pendiente', $request->monto);
        });

        return redirect()->back()->with('message', 'Pago registrado con éxito');
    }

    public function historial(Compra $compra)
    {
        return response()->json([
            'abonos' => $compra->abonos()->with('user')->latest()->get()
        ]);
    }
}
