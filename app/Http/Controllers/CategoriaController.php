<?php

declare(strict_types=1);

// filepath: app/Http/Controllers/CategoriaController.php

namespace App\Http\Controllers;

use App\Models\Categoria;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CategoriaController extends Controller
{
    public function index(Request $request)
    {
        $categorias = Categoria::latest()->paginate(10);

        if ($request->wantsJson()) {
            return $categorias;
        }

        return Inertia::render('Categorias/Index', [
            'categorias' => $categorias
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nombre' => 'required|string|max:255|unique:categorias,nombre',
            'descripcion' => 'nullable|string|max:500',
        ]);

        $categoria = Categoria::create($data);

        return $request->wantsJson() 
            ? $categoria 
            : redirect()->back()->with('message', 'Categoría creada con éxito');
    }

    public function update(Request $request, Categoria $categoria)
    {
        $data = $request->validate([
            'nombre' => 'required|string|max:255|unique:categorias,nombre,' . $categoria->id,
            'descripcion' => 'nullable|string|max:500',
        ]);

        $categoria->update($data);

        return $request->wantsJson() 
            ? $categoria 
            : redirect()->back()->with('message', 'Categoría actualizada con éxito');
    }

    public function destroy(Request $request, Categoria $categoria)
    {
        // Verificar si tiene productos antes de eliminar (opcional, pero recomendado)
        if ($categoria->productos()->count() > 0) {
            return redirect()->back()->withErrors(['error' => 'No se puede eliminar la categoría porque tiene productos asociados.']);
        }

        $categoria->delete();

        if ($request->wantsJson()) {
            return response()->noContent();
        }

        return redirect()->back()->with('message', 'Categoría eliminada con éxito');
    }
}
