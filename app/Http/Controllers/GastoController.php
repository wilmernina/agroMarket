<?php

namespace App\Http\Controllers;

use App\Models\Gasto;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class GastoController extends Controller
{
    public function index(Request $request)
    {
        $query = Gasto::with('user')->latest();

        if ($request->fecha_inicio && $request->fecha_fin) {
            $query->whereBetween('fecha', [$request->fecha_inicio, $request->fecha_fin]);
        }

        if ($request->categoria) {
            $query->where('categoria', $request->categoria);
        }

        $gastos = $query->paginate(10);

        return Inertia::render('Finanzas/Gastos', [
            'gastos' => $gastos,
            'filtros' => $request->only(['fecha_inicio', 'fecha_fin', 'categoria']),
            'totalGastos' => $query->sum('monto')
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'descripcion' => 'required|string|max:255',
            'monto' => 'required|numeric|min:0',
            'fecha' => 'required|date',
            'categoria' => 'required|string',
            'observaciones' => 'nullable|string',
        ]);

        Gasto::create([
            ...$request->all(),
            'user_id' => Auth::id(),
        ]);

        return redirect()->back()->with('message', 'Gasto registrado con éxito');
    }

    public function update(Request $request, Gasto $gasto)
    {
        $request->validate([
            'descripcion' => 'required|string|max:255',
            'monto' => 'required|numeric|min:0',
            'fecha' => 'required|date',
            'categoria' => 'required|string',
            'observaciones' => 'nullable|string',
        ]);

        $gasto->update($request->all());

        return redirect()->back()->with('message', 'Gasto actualizado con éxito');
    }

    public function destroy(Gasto $gasto)
    {
        $gasto->delete();
        return redirect()->back()->with('message', 'Gasto eliminado correctamente');
    }
}
