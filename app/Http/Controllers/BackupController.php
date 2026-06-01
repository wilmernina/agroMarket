<?php

namespace App\Http\Controllers;

use App\Models\Configuracion;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;

class BackupController extends Controller
{
    public function index()
    {
        $this->authorize('viewAny', \App\Models\Configuracion::class); // Solo admins

        $configuraciones = [
            'google_drive_client_id' => Configuracion::get('google_drive_client_id', ''),
            'google_drive_client_secret' => Configuracion::get('google_drive_client_secret', ''),
            'google_drive_refresh_token' => Configuracion::get('google_drive_refresh_token', ''),
            'google_drive_folder_id' => Configuracion::get('google_drive_folder_id', ''),
            'backup_frecuencia' => Configuracion::get('backup_frecuencia', 'diaria'),
            'backup_habilitado' => Configuracion::get('backup_habilitado', '0'),
        ];

        $backupsLocales = [];
        if (file_exists(storage_path('app/backups'))) {
            $files = scandir(storage_path('app/backups'), SCANDIR_SORT_DESCENDING);
            foreach ($files as $file) {
                if ($file !== '.' && $file !== '..') {
                    $backupsLocales[] = [
                        'nombre' => $file,
                        'tamaño' => round(filesize(storage_path('app/backups/' . $file)) / 1024 / 1024, 2) . ' MB',
                        'fecha' => date("Y-m-d H:i:s", filemtime(storage_path('app/backups/' . $file))),
                    ];
                }
            }
        }

        return Inertia::render('Admin/Backups', [
            'config' => $configuraciones,
            'backups' => $backupsLocales
        ]);
    }

    public function updateSettings(Request $request)
    {
        $this->authorize('viewAny', \App\Models\Configuracion::class);

        $data = $request->validate([
            'google_drive_client_id' => 'nullable|string',
            'google_drive_client_secret' => 'nullable|string',
            'google_drive_refresh_token' => 'nullable|string',
            'google_drive_folder_id' => 'nullable|string',
            'backup_frecuencia' => 'required|in:diaria,semanal,mensual',
            'backup_habilitado' => 'required|in:0,1',
        ]);

        foreach ($data as $clave => $valor) {
            Configuracion::set($clave, $valor);
        }

        return redirect()->back()->with('message', 'Configuraciones de respaldo actualizadas correctamente.');
    }

    public function createBackup(Request $request)
    {
        $this->authorize('viewAny', \App\Models\Configuracion::class);

        // Ejecutar el comando de backup
        // El comando ya maneja la lógica de subir a la nube si se pasa el flag --cloud
        $exitCode = Artisan::call('backup:database', [
            '--cloud' => $request->cloud ?? false
        ]);

        if ($exitCode === 0) {
            return redirect()->back()->with('message', 'Respaldo iniciado correctamente. Revisa los logs para confirmar el estado.');
        }

        return redirect()->back()->withErrors(['error' => 'Hubo un error al intentar crear el respaldo.']);
    }

    public function download($filename)
    {
        $this->authorize('viewAny', \App\Models\Configuracion::class);
        
        $path = storage_path('app/backups/' . $filename);
        if (file_exists($path)) {
            return response()->download($path);
        }

        return redirect()->back()->withErrors(['error' => 'El archivo no existe.']);
    }

    public function destroy($filename)
    {
        $this->authorize('viewAny', \App\Models\Configuracion::class);
        
        $path = storage_path('app/backups/' . $filename);
        if (file_exists($path)) {
            unlink($path);
            return redirect()->back()->with('message', 'Archivo de respaldo eliminado.');
        }

        return redirect()->back()->withErrors(['error' => 'El archivo no existe.']);
    }
}
