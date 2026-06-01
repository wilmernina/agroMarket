<?php

declare(strict_types=1);

// filepath: app/Models/Proveedor.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Proveedor extends Model
{
    protected $table = 'proveedores';

    protected $fillable = ['nombre', 'ruc', 'direccion', 'telefono', 'email'];

    public function compras(): HasMany
    {
        return $this->hasMany(Compra::class);
    }
}
