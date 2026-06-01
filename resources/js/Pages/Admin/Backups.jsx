import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { useState } from 'react';
import Swal from 'sweetalert2';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';

export default function Backups({ auth, config, backups }) {
    const { data, setData, post, processing, errors } = useForm({
        google_drive_client_id: config.google_drive_client_id,
        google_drive_client_secret: config.google_drive_client_secret,
        google_drive_refresh_token: config.google_drive_refresh_token,
        google_drive_folder_id: config.google_drive_folder_id,
        backup_frecuencia: config.backup_frecuencia,
        backup_habilitado: config.backup_habilitado,
    });

    const submitSettings = (e) => {
        e.preventDefault();
        post(route('backups.settings.update'), {
            onSuccess: () => {
                Swal.fire('¡Éxito!', 'Configuraciones guardadas', 'success');
            }
        });
    };

    const handleRunBackup = (cloud = false) => {
        Swal.fire({
            title: '¿Iniciar Respaldo?',
            text: cloud ? "Se creará un backup local y se intentará subir a Google Drive." : "Se creará un backup local solamente.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#16a34a',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, iniciar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                post(route('backups.run', { cloud: cloud }), {
                    onSuccess: () => {
                        // El controlador redirige y muestra el mensaje flash
                    }
                });
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Gestión de Respaldos (Cloud Backup)</h2>}
        >
            <Head title="Respaldos" />

            <div className="py-6 space-y-6">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* Configuración Google Drive */}
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg border dark:border-gray-700">
                        <div className="p-6">
                            <h3 className="text-lg font-bold text-green-700 dark:text-green-500 mb-4 flex items-center gap-2">
                                <i className="fab fa-google-drive"></i> Configuración de Google Drive
                            </h3>
                            
                            <form onSubmit={submitSettings} className="space-y-4">
                                <div className="grid grid-cols-1 gap-4">
                                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border dark:border-gray-700">
                                        <div>
                                            <div className="text-sm font-bold dark:text-white">Estado del Servicio</div>
                                            <div className="text-xs text-gray-500">Activa o desactiva la subida automática</div>
                                        </div>
                                        <select 
                                            value={data.backup_habilitado}
                                            onChange={e => setData('backup_habilitado', e.target.value)}
                                            className="rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-800 text-sm"
                                        >
                                            <option value="0">Desactivado</option>
                                            <option value="1">Activado</option>
                                        </select>
                                    </div>

                                    <div>
                                        <InputLabel value="Client ID" />
                                        <TextInput 
                                            className="w-full mt-1"
                                            value={data.google_drive_client_id}
                                            onChange={e => setData('google_drive_client_id', e.target.value)}
                                            placeholder="Introduce tu Client ID de Google Console"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel value="Client Secret" />
                                        <TextInput 
                                            type="password"
                                            className="w-full mt-1"
                                            value={data.google_drive_client_secret}
                                            onChange={e => setData('google_drive_client_secret', e.target.value)}
                                        />
                                    </div>

                                    <div>
                                        <InputLabel value="Refresh Token" />
                                        <TextInput 
                                            className="w-full mt-1"
                                            value={data.google_drive_refresh_token}
                                            onChange={e => setData('google_drive_refresh_token', e.target.value)}
                                        />
                                    </div>

                                    <div>
                                        <InputLabel value="ID de Carpeta en Drive (Opcional)" />
                                        <TextInput 
                                            className="w-full mt-1"
                                            value={data.google_drive_folder_id}
                                            onChange={e => setData('google_drive_folder_id', e.target.value)}
                                            placeholder="ID de la carpeta donde se guardarán los archivos"
                                        />
                                    </div>

                                    <div className="pt-2">
                                        <PrimaryButton disabled={processing} className="w-full justify-center">
                                            <i className="fas fa-save mr-2"></i> Guardar Configuración
                                        </PrimaryButton>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Acciones y Estado */}
                    <div className="space-y-6">
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border dark:border-gray-700">
                            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Acciones Rápidas</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <button 
                                    onClick={() => handleRunBackup(false)}
                                    className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-900 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl hover:border-green-500 transition-all group"
                                >
                                    <i className="fas fa-database text-3xl text-gray-400 group-hover:text-green-500 mb-2"></i>
                                    <span className="text-sm font-bold dark:text-white">Backup Local</span>
                                    <span className="text-[10px] text-gray-500">Solo en servidor</span>
                                </button>

                                <button 
                                    onClick={() => handleRunBackup(true)}
                                    className="flex flex-col items-center justify-center p-4 bg-green-50 dark:bg-green-900/20 border-2 border-dashed border-green-200 dark:border-green-800 rounded-xl hover:border-green-500 transition-all group"
                                >
                                    <i className="fas fa-cloud-upload-alt text-3xl text-green-500 mb-2"></i>
                                    <span className="text-sm font-bold dark:text-white">Backup Cloud</span>
                                    <span className="text-[10px] text-gray-500">Subir a Google Drive</span>
                                </button>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border dark:border-gray-700">
                            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Ayuda de Configuración</h3>
                            <div className="text-sm text-gray-600 dark:text-gray-400 space-y-3">
                                <p>Para habilitar el respaldo en la nube:</p>
                                <ol className="list-decimal ml-4 space-y-1 text-xs">
                                    <li>Crea un proyecto en <b>Google Cloud Console</b>.</li>
                                    <li>Habilita la <b>Google Drive API</b>.</li>
                                    <li>Configura la pantalla de consentimiento OAuth.</li>
                                    <li>Crea credenciales de ID de cliente de OAuth.</li>
                                    <li>Obtén el Refresh Token mediante una herramienta como OAuth2 Playground.</li>
                                </ol>
                            </div>
                        </div>
                    </div>

                    {/* Historial de Respaldos Locales */}
                    <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm border dark:border-gray-700 overflow-hidden">
                        <div className="p-6 border-b dark:border-gray-700 flex justify-between items-center">
                            <h3 className="text-lg font-bold dark:text-white">Respaldos Recientes en el Servidor</h3>
                            <span className="text-xs bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full text-gray-500">Directorio: /storage/app/backups</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 dark:bg-gray-900 text-[10px] uppercase font-bold text-gray-500">
                                    <tr>
                                        <th className="px-6 py-3">Archivo</th>
                                        <th className="px-6 py-3">Tamaño</th>
                                        <th className="px-6 py-3">Fecha</th>
                                        <th className="px-6 py-3 text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y dark:divide-gray-700">
                                    {backups.length > 0 ? backups.map((backup, idx) => (
                                        <tr key={idx} className="text-sm hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                            <td className="px-6 py-4 font-medium dark:text-white flex items-center gap-2">
                                                <i className="fas fa-file-code text-indigo-500"></i> {backup.nombre}
                                            </td>
                                            <td className="px-6 py-4 text-gray-500">{backup.tamaño}</td>
                                            <td className="px-6 py-4 text-gray-500">{backup.fecha}</td>
                                            <td className="px-6 py-4 text-right space-x-2">
                                                <a 
                                                    href={route('backups.download', { filename: backup.nombre })}
                                                    className="inline-flex items-center px-3 py-1 bg-indigo-50 text-indigo-700 rounded-md hover:bg-indigo-100 text-xs font-bold"
                                                >
                                                    <i className="fas fa-download mr-1"></i> Descargar
                                                </a>
                                                <Link 
                                                    method="delete"
                                                    href={route('backups.destroy', { filename: backup.nombre })}
                                                    as="button"
                                                    className="inline-flex items-center px-3 py-1 bg-red-50 text-red-700 rounded-md hover:bg-red-100 text-xs font-bold"
                                                >
                                                    <i className="fas fa-trash-alt mr-1"></i> Borrar
                                                </Link>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-10 text-center text-gray-500 italic">No hay archivos de respaldo generados.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
