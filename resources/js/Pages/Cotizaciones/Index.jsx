import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import Swal from 'sweetalert2';

export default function Index({ auth, cotizaciones }) {
    const cancelCotizacion = (id) => {
        Swal.fire({
            title: '¿Anular cotización?',
            text: "Esta acción cambiará el estado a ANULADA.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, anular',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('cotizaciones.destroy', id), {
                    onSuccess: () => Swal.fire('Anulada', 'La cotización fue anulada', 'success')
                });
            }
        });
    };

    const convertToSale = (id) => {
        Swal.fire({
            title: '¿Convertir a Venta?',
            text: "Esto restará el stock y generará un comprobante de venta al contado.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#28a745',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, convertir',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(route('cotizaciones.convert', id), {}, {
                    onSuccess: () => Swal.fire('Éxito', 'Cotización convertida en venta', 'success'),
                    onError: (err) => Swal.fire('Error', 'No se pudo convertir. Verifica el stock.', 'error')
                });
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth?.user}
            header="Historial de Cotizaciones"
        >
            <Head title="Cotizaciones" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg border dark:border-gray-700">
                        <div className="p-6 text-gray-900 dark:text-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-medium">Cotizaciones Generadas</h3>
                                <Link 
                                    href={route('cotizaciones.create')}
                                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition duration-150 shadow-md"
                                >
                                    <i className="fas fa-file-invoice mr-2"></i> Nueva Cotización
                                </Link>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">N° Cotización</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Cliente</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Total</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Fecha</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Estado</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {cotizaciones.data.map((cotizacion) => (
                                            <tr key={cotizacion.id} className={cotizacion.estado === 'ANULADA' ? 'opacity-50 grayscale' : ''}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-600 dark:text-blue-400">{cotizacion.numero_cotizacion}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{cotizacion.cliente?.nombre || 'Cliente General'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-white">Bs. {cotizacion.total}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                                    {new Date(cotizacion.created_at).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                                        ${cotizacion.estado === 'ACEPTADA' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 
                                                          cotizacion.estado === 'PENDIENTE' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'}`}>
                                                        {cotizacion.estado}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    {cotizacion.estado === 'PENDIENTE' && (
                                                        <button 
                                                            onClick={() => convertToSale(cotizacion.id)}
                                                            className="text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300 mr-4"
                                                            title="Convertir a Venta"
                                                        >
                                                            <i className="fas fa-check-circle"></i>
                                                        </button>
                                                    )}
                                                    <a 
                                                        href={route('cotizaciones.pdf', cotizacion.id)}
                                                        target="_blank"
                                                        className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 mr-4"
                                                        title="Descargar PDF"
                                                    >
                                                        <i className="fas fa-file-pdf"></i>
                                                    </a>
                                                    {cotizacion.cliente?.telefono && (
                                                        <a 
                                                            href={`https://wa.me/${cotizacion.cliente.telefono.replace(/\D/g,'')}?text=Hola ${cotizacion.cliente.nombre}, adjuntamos su cotización N° ${cotizacion.numero_cotizacion}. Puede revisarla y descargarla aquí: ${window.location.origin}/cotizaciones/${cotizacion.id}/pdf`}
                                                            target="_blank"
                                                            className="text-green-500 hover:text-green-700 mr-4"
                                                            title="Enviar por WhatsApp"
                                                        >
                                                            <i className="fab fa-whatsapp text-lg"></i>
                                                        </a>
                                                    )}
                                                    {cotizacion.estado === 'PENDIENTE' && (
                                                        <button 
                                                            onClick={() => cancelCotizacion(cotizacion.id)}
                                                            className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                                                            title="Anular Cotización"
                                                        >
                                                            <i className="fas fa-ban"></i>
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                        {cotizaciones.data.length === 0 && (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-10 text-center text-gray-500 italic">No hay cotizaciones registradas</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            
                            <div className="mt-4 flex justify-center">
                                {cotizaciones.links.map((link, index) => (
                                    <button
                                        key={index}
                                        onClick={() => link.url && router.get(link.url)}
                                        className={`mx-1 px-3 py-1 border rounded ${link.active ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300'} ${!link.url && 'opacity-50 cursor-not-allowed'}`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}