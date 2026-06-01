<?php

declare(strict_types=1);

// filepath: app/Models/Producto.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Producto extends Model
{
    use \App\Traits\Auditable;

    protected $fillable = [
        'codigo', 'nombre', 'descripcion', 'precio_venta', 'precio_mayoreo', 'cantidad_mayoreo',
        'precio_compra', 'stock', 'stock_minimo', 'categoria_id', 'unidad_medida_id', 'estado'
    ];

    public function categoria(): BelongsTo
    {
        return $this->belongsTo(Categoria::class);
    }

    public function unidadMedida(): BelongsTo
    {
        return $this->belongsTo(UnidadMedida::class, 'unidad_medida_id');
    }
}
