<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Compra;

class CompraPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Compra $compra): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return strtoupper($user->role->nombre) === 'ADMINISTRADOR';
    }

    public function delete(User $user, Compra $compra): bool
    {
        return strtoupper($user->role->nombre) === 'ADMINISTRADOR';
    }
}
