import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect } from 'react';
import Swal from 'sweetalert2';

export default function Index({ auth, ventas, flash }) {
    
    useEffect(() => {
        if (flash?.last_venta_id) {
            Swal.fire({
                title: '¿Imprimir Comprobante?',
                text: "La venta se registró correctamente.",
                icon: 'success',
                showCancelButton: true,
                confirmButtonColor: '#4f46e5',
                cancelButtonColor: '#6b7280',
                confirmButtonText: '<i class="fas fa-print"></i> Ver Ticket',
                cancelButtonText: 'Cerrar'
            }).then((result) => {
                if (result.isConfirmed) {
                    window.open(route('ventas.pdf', flash.last_venta_id), '_blank');
                }
            });
        }
    }, [flash?.last_venta_id]);

    const deleteVenta = (id) => {
        Swal.fire({
            title: '¿Estás seguro?',
            text: "¡No podrás revertir esto! El stock será devuelto a los productos.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#4f46e5',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, anular',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('ventas.destroy', id));
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth?.user}
            header="Historial de Ventas"
        >
            <Head title="Ventas" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg border dark:border-gray-700">
                        <div className="p-6 text-gray-900 dark:text-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-medium">Ventas Realizadas</h3>
                                <div className="space-x-3 flex items-center">
                                    <a 
                                        href={route('reportes.cierre-caja')}
                                        target="_blank"
                                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded transition duration-150 shadow-md inline-flex items-center"
                                        title="Imprimir resumen de caja para ticketera 80mm"
                                    >
                                        <i className="fas fa-print mr-2"></i> Cierre de Caja
                                    </a>
                                    <Link 
                                        href={route('ventas.create')}
                                        className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition duration-150 shadow-md inline-flex items-center"
                                    >
                                        <i className="fas fa-cart-plus mr-2"></i> Nueva Venta (POS)
                                    </Link>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">N° Comprobante</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Cliente</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Total</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Fecha</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Estado</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {ventas.data.map((venta) => (
                                            <tr key={venta.id} className={venta.estado === 'ANULADO' ? 'opacity-50 grayscale' : ''}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-indigo-600 dark:text-indigo-400">{venta.numero_comprobante}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{venta.cliente?.nombre}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-white">Bs. {venta.total}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                                    {new Date(venta.created_at).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                        venta.estado === 'VALIDO' 
                                                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' 
                                                        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                                    }`}>
                                                        {venta.estado}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-3">
                                                    <Link 
                                                        href={route('ventas.show', venta.id)}
                                                        className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 mr-2"
                                                        title="Ver Detalle"
                                                    >
                                                        <i className="fas fa-eye"></i>
                                                    </Link>
                                                    <a 
                                                        href={route('ventas.pdf', venta.id)}
                                                        target="_blank"
                                                        className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 mr-2"
                                                        title="Descargar PDF"
                                                    >
                                                        <i className="fas fa-file-pdf"></i>
                                                    </a>
                                                    {venta.cliente?.telefono && (
                                                        <a 
                                                            href={`https://wa.me/${venta.cliente.telefono.replace(/\D/g,'')}?text=Hola ${venta.cliente.nombre}, adjuntamos su comprobante de venta N° ${venta.numero_comprobante}. Puede descargarlo aquí: ${window.location.origin}/ventas/${venta.id}/pdf`}
                                                            target="_blank"
                                                            className="text-green-500 hover:text-green-700 mr-2"
                                                            title="Enviar por WhatsApp"
                                                        >
                                                            <i className="fab fa-whatsapp text-lg"></i>
                                                        </a>
                                                    )}
                                                    {venta.estado === 'VALIDO' && (
                                                        <button 
                                                            onClick={() => deleteVenta(venta.id)}
                                                            className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                                                            title="Anular Venta"
                                                        >
                                                            <i className="fas fa-ban"></i>
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            
                            <div className="mt-4 flex justify-center">
                                {ventas.links.map((link, index) => (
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
