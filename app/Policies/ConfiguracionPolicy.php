<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Configuracion;

class ConfiguracionPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->role->nombre === 'Administrador' || $user->role->nombre === 'ADMINISTRADOR';
    }

    public function update(User $user, Configuracion $configuracion): bool
    {
        return $user->role->nombre === 'Administrador' || $user->role->nombre === 'ADMINISTRADOR';
    }
}
