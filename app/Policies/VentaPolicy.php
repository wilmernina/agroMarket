<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Venta;

class VentaPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Venta $venta): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function delete(User $user, Venta $venta): bool
    {
        // Solo el administrador puede anular ventas
        $role = strtoupper($user->role->nombre);
        return $role === 'ADMINISTRADOR';
    }
}
