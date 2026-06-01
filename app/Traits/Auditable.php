<?php

namespace App\Traits;

use App\Models\Auditoria;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Request;

trait Auditable
{
    public static function bootAuditable()
    {
        static::updated(function ($model) {
            $cambios = $model->getChanges();
            unset($cambios['updated_at']);
            
            if (empty($cambios)) return;

            $original = array_intersect_key($model->getOriginal(), $cambios);

            Auditoria::create([
                'user_id' => Auth::id() ?? 1,
                'evento' => 'EDITADO',
                'auditable_type' => $model->getMorphClass(),
                'auditable_id' => $model->id,
                'datos_anteriores' => $original,
                'datos_nuevos' => $cambios,
                'ip_address' => Request::ip(),
                'user_agent' => Request::userAgent(),
            ]);
        });

        static::deleted(function ($model) {
            Auditoria::create([
                'user_id' => Auth::id() ?? 1,
                'evento' => 'ELIMINADO',
                'auditable_type' => $model->getMorphClass(),
                'auditable_id' => $model->id,
                'datos_anteriores' => $model->getOriginal(),
                'ip_address' => Request::ip(),
                'user_agent' => Request::userAgent(),
            ]);
        });
    }

    public function registrarAuditoria(string $evento, ?array $anteriores = null, ?array $nuevos = null)
    {
        Auditoria::create([
            'user_id' => Auth::id() ?? 1,
            'evento' => $evento,
            'auditable_type' => $this->getMorphClass(),
            'auditable_id' => $this->id,
            'datos_anteriores' => $anteriores,
            'datos_nuevos' => $nuevos,
            'ip_address' => Request::ip(),
            'user_agent' => Request::userAgent(),
        ]);
    }
}
