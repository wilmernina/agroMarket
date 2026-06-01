<?php

declare(strict_types=1);

// filepath: app/Http/Controllers/ClienteController.php

namespace App\Http\Controllers;

use App\Models\Cliente;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ClienteController extends Controller
{
    public function index(Request $request)
    {
        $clientes = Cliente::latest()->paginate(10);

        if ($request->wantsJson()) {
            return $clientes;
        }

        return Inertia::render('Clientes/Index', [
            'clientes' => $clientes
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nombre' => 'required|string|max:255',
            'numero_documento' => 'nullable|string|max:20|unique:clientes,numero_documento',
            'direccion' => 'nullable|string|max:255',
            'telefono' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255|unique:clientes,email',
        ]);

        $cliente = Cliente::create($data);

        return $request->wantsJson() 
            ? $cliente 
            : redirect()->back()->with('message', 'Cliente creado con éxito');
    }

    public function update(Request $request, Cliente $cliente)
    {
        $data = $request->validate([
            'nombre' => 'required|string|max:255',
            'numero_documento' => 'nullable|string|max:20|unique:clientes,numero_documento,' . $cliente->id,
            'direccion' => 'nullable|string|max:255',
            'telefono' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255|unique:clientes,email,' . $cliente->id,
        ]);

        $cliente->update($data);

        return $request->wantsJson() 
            ? $cliente 
            : redirect()->back()->with('message', 'Cliente actualizado con éxito');
    }

    public function destroy(Request $request, Cliente $cliente)
    {
        $cliente->delete();

        if ($request->wantsJson()) {
            return response()->noContent();
        }

        return redirect()->back()->with('message', 'Cliente eliminado con éxito');
    }
}
