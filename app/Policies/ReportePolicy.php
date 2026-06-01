<?php

namespace App\Policies;

use App\Models\User;

class ReportePolicy
{
    public function viewAny(User $user): bool
    {
        // Solo administradores pueden ver reportes
        return strtoupper($user->role->nombre) === 'ADMINISTRADOR';
    }
}
