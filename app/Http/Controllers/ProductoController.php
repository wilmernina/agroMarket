<?php

declare(strict_types=1);

// filepath: app/Http/Controllers/ProductoController.php

namespace App\Http\Controllers;

use App\Models\Producto;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductoController extends Controller
{
    public function index(Request $request)
    {
        $query = Producto::with(['categoria', 'unidadMedida']);

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('nombre', 'LIKE', "%{$search}%")
                  ->orWhere('codigo', 'LIKE', "%{$search}%");
            });
        }

        if ($request->filled('categoria_id')) {
            $query->where('categoria_id', $request->categoria_id);
        }

        $productos = $query->latest()->paginate(10)->withQueryString();
        $categorias = \App\Models\Categoria::all();
        $unidades = \App\Models\UnidadMedida::all();

        if ($request->wantsJson()) {
            return response()->json([
                'productos' => $productos,
                'categorias' => $categorias,
                'unidades' => $unidades
            ]);
        }

        return Inertia::render('Productos/Index', [
            'productos' => $productos,
            'categorias' => $categorias,
            'unidades' => $unidades,
            'filters' => $request->only(['search', 'categoria_id'])
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'codigo' => 'nullable|string|unique:productos,codigo',
            'nombre' => 'required|string|max:255',
            'descripcion' => 'nullable|string',
            'precio_venta' => 'required|numeric|min:0',
            'precio_mayoreo' => 'nullable|numeric|min:0',
            'cantidad_mayoreo' => 'nullable|integer|min:0',
            'precio_compra' => 'nullable|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'stock_minimo' => 'required|integer|min:0',
            'categoria_id' => 'required|exists:categorias,id',
            'unidad_medida_id' => 'nullable|exists:unidades_medida,id',
        ]);

        $producto = Producto::create($data);

        return $request->wantsJson() 
            ? $producto 
            : redirect()->back()->with('message', 'Producto creado con éxito');
    }

    public function update(Request $request, Producto $producto)
    {
        $data = $request->validate([
            'codigo' => 'nullable|string|unique:productos,codigo,' . $producto->id,
            'nombre' => 'required|string|max:255',
            'descripcion' => 'nullable|string',
            'precio_venta' => 'required|numeric|min:0',
            'precio_mayoreo' => 'nullable|numeric|min:0',
            'cantidad_mayoreo' => 'nullable|integer|min:0',
            'precio_compra' => 'nullable|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'stock_minimo' => 'required|integer|min:0',
            'categoria_id' => 'required|exists:categorias,id',
            'unidad_medida_id' => 'nullable|exists:unidades_medida,id',
        ]);

        $producto->update($data);

        return $request->wantsJson() 
            ? $producto 
            : redirect()->back()->with('message', 'Producto actualizado con éxito');
    }

    public function destroy(Request $request, Producto $producto)
    {
        $producto->delete();

        if ($request->wantsJson()) {
            return response()->noContent();
        }

        return redirect()->back()->with('message', 'Producto eliminado con éxito');
    }
}
