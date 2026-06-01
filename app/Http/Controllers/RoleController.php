<?php

namespace App\Http\Controllers;

use App\Models\Role;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RoleController extends Controller
{
    public function index()
    {
        return Inertia::render('Roles/Index', [
            'roles' => Role::all()
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nombre' => 'required|string|max:255|unique:roles,nombre',
            'descripcion' => 'nullable|string|max:500',
        ]);

        Role::create($data);

        return redirect()->back()->with('message', 'Rol creado con éxito');
    }

    public function update(Request $request, Role $role)
    {
        $data = $request->validate([
            'nombre' => 'required|string|max:255|unique:roles,nombre,' . $role->id,
            'descripcion' => 'nullable|string|max:500',
        ]);

        $role->update($data);

        return redirect()->back()->with('message', 'Rol actualizado con éxito');
    }

    public function destroy(Role $role)
    {
        if ($role->users()->count() > 0) {
            return redirect()->back()->withErrors(['error' => 'No se puede eliminar un rol que tiene usuarios asignados.']);
        }

        $role->delete();

        return redirect()->back()->with('message', 'Rol eliminado con éxito');
    }
}
