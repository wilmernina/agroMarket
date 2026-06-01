<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class DatabaseBackup extends Command
{
    protected $signature = 'backup:database {--cloud : Indica si debe intentar subir a la nube (requiere configuración)}';
    protected $description = 'Realiza un respaldo completo de la base de datos de AgroMarket';

    public function handle()
    {
        $this->info("Iniciando respaldo de la base de datos...");
        
        $isEnabled = \App\Models\Configuracion::get('backup_habilitado', '0');
        
        if ($this->option('cloud') && $isEnabled === '0') {
            $this->warn("El respaldo en la nube está desactivado en la configuración administrativa.");
            if (!$this->confirm('¿Deseas continuar de todas formas?')) {
                return Command::SUCCESS;
            }
        }

        $database = env('DB_DATABASE');
        $username = env('DB_USERNAME');
        $password = env('DB_PASSWORD');
        $host = env('DB_HOST', '127.0.0.1');

        $date = now()->format('Y-m-d_H-i-s');
        $filename = "backup_agromarket_{$date}.sql";
        $path = storage_path("app/backups");

        if (!file_exists($path)) {
            mkdir($path, 0755, true);
        }

        $fullPath = $path . '/' . $filename;

        // Comando para MySQL/MariaDB
        $passwordString = $password ? "-p\"{$password}\"" : "";
        $command = "mysqldump -h {$host} -u {$username} {$passwordString} {$database} > \"{$fullPath}\"";

        try {
            exec($command, $output, $returnVar);

            if ($returnVar !== 0) {
                $this->error("Error ejecutando mysqldump. ¿Está 'mysqldump' en las variables de entorno (PATH)?");
                Log::error("Fallo al crear backup local: Código {$returnVar}");
                return Command::FAILURE;
            }

            $this->info("Respaldo local completado: {$filename}");
            Log::info("Backup creado exitosamente: {$filename}");

            if ($this->option('cloud')) {
                $this->info("Intentando subir a la nube...");
                $this->uploadToCloud($filename, $fullPath);
            }

            return Command::SUCCESS;

        } catch (\Exception $e) {
            $this->error("Error inesperado: " . $e->getMessage());
            return Command::FAILURE;
        }
    }

    private function uploadToCloud($filename, $fullPath)
    {
        $clientId = \App\Models\Configuracion::get('google_drive_client_id');
        $clientSecret = \App\Models\Configuracion::get('google_drive_client_secret');
        $refreshToken = \App\Models\Configuracion::get('google_drive_refresh_token');

        if (!$clientId || !$clientSecret || !$refreshToken) {
            $this->error("Faltan credenciales de Google Drive en la configuración administrativa.");
            Log::error("Fallo al subir a la nube: Credenciales incompletas.");
            return;
        }

        $this->info("Subiendo archivo {$filename} a Google Drive...");
        
        /*
         * Aquí iría la lógica real usando el cliente de Google.
         * Recomendación: Usar Maatwebsite\Excel para reportes y una librería tipo 
         * 'masbug/flysystem-google-drive-ext' para el storage.
         */
        
        Log::info("Intento de subida a la nube iniciado para: {$filename}");
        $this->info("¡Listo! (Simulado: El archivo se subiría usando el Refresh Token configurado)");
    }
}
