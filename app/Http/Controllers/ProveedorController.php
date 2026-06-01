<?php

declare(strict_types=1);

// filepath: app/Http/Controllers/ProveedorController.php

namespace App\Http\Controllers;

use App\Models\Proveedor;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProveedorController extends Controller
{
    public function index(Request $request)
    {
        $proveedores = Proveedor::latest()->paginate(10);

        if ($request->wantsJson()) {
            return $proveedores;
        }

        return Inertia::render('Proveedores/Index', [
            'proveedores' => $proveedores
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nombre' => 'required|string|max:255',
            'ruc' => 'nullable|string|max:20|unique:proveedores,ruc',
            'direccion' => 'nullable|string|max:255',
            'telefono' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255|unique:proveedores,email',
        ]);

        $proveedor = Proveedor::create($data);

        return $request->wantsJson() 
            ? $proveedor 
            : redirect()->back()->with('message', 'Proveedor creado con éxito');
    }

    public function update(Request $request, Proveedor $proveedore)
    {
        // Nota: Laravel puede pluralizar el parámetro como 'proveedore' por defecto en las rutas de recurso
        $data = $request->validate([
            'nombre' => 'required|string|max:255',
            'ruc' => 'nullable|string|max:20|unique:proveedores,ruc,' . $proveedore->id,
            'direccion' => 'nullable|string|max:255',
            'telefono' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255|unique:proveedores,email,' . $proveedore->id,
        ]);

        $proveedore->update($data);

        return $request->wantsJson() 
            ? $proveedore 
            : redirect()->back()->with('message', 'Proveedor actualizado con éxito');
    }

    public function destroy(Request $request, Proveedor $proveedore)
    {
        $proveedore->delete();

        if ($request->wantsJson()) {
            return response()->noContent();
        }

        return redirect()->back()->with('message', 'Proveedor eliminado con éxito');
    }
}
