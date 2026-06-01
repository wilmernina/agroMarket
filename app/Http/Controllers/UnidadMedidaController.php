<?php

namespace App\Http\Controllers;

use App\Models\UnidadMedida;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UnidadMedidaController extends Controller
{
    public function index()
    {
        return Inertia::render('Unidades/Index', [
            'unidades' => UnidadMedida::all()
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nombre' => 'required|string|max:255|unique:unidades_medida',
            'abreviatura' => 'required|string|max:10|unique:unidades_medida',
        ]);

        UnidadMedida::create($request->all());

        return redirect()->back()->with('message', 'Unidad de medida creada con éxito');
    }

    public function update(Request $request, UnidadMedida $unidades_medida)
    {
        $request->validate([
            'nombre' => 'required|string|max:255|unique:unidades_medida,nombre,' . $unidades_medida->id,
            'abreviatura' => 'required|string|max:10|unique:unidades_medida,abreviatura,' . $unidades_medida->id,
        ]);

        $unidades_medida->update($request->all());

        return redirect()->back()->with('message', 'Unidad de medida actualizada con éxito');
    }

    public function destroy(UnidadMedida $unidades_medida)
    {
        $unidades_medida->delete();
        return redirect()->back()->with('message', 'Unidad de medida eliminada correctamente');
    }
}
