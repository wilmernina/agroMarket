<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Gasto extends Model
{
    use HasFactory;

    protected $fillable = [
        'descripcion',
        'monto',
        'fecha',
        'categoria',
        'user_id',
        'observaciones'
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
