<?php

declare(strict_types=1);

// filepath: app/Models/Cliente.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cliente extends Model
{
    protected $fillable = ['nombre', 'numero_documento', 'direccion', 'telefono', 'email'];

    public function ventas(): HasMany
    {
        return $this->hasMany(Venta::class);
    }
}
