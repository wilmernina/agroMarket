import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Show({ auth, compra }) {
    return (
        <AuthenticatedLayout
            user={auth?.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Detalle de Compra: {compra.numero_comprobante}</h2>}
        >
            <Head title={`Compra ${compra.numero_comprobante}`} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg p-6">
                        
                        {/* Cabecera del Detalle */}
                        <div className="flex flex-col md:flex-row justify-between border-b dark:border-gray-700 pb-6 mb-6">
                            <div>
                                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Información del Proveedor</h3>
                                <p className="text-gray-600 dark:text-gray-400"><span className="font-semibold">Razón Social:</span> {compra.proveedor?.nombre}</p>
                                <p className="text-gray-600 dark:text-gray-400"><span className="font-semibold">RUC:</span> {compra.proveedor?.ruc || 'S/N'}</p>
                            </div>
                            <div className="mt-4 md:mt-0 text-right">
                                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Datos del Comprobante</h3>
                                <p className="text-gray-600 dark:text-gray-400"><span className="font-semibold">Fecha:</span> {new Date(compra.created_at).toLocaleString()}</p>
                                <p className="text-gray-600 dark:text-gray-400"><span className="font-semibold">Usuario:</span> {compra.user?.name}</p>
                                <span className={`mt-2 px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${
                                    compra.estado === 'VALIDO' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                }`}>
                                    {compra.estado}
                                </span>
                            </div>
                        </div>

                        {/* Tabla de Productos Ingresados */}
                        <div className="overflow-x-auto mb-8">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Producto</th>
                                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Cantidad</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Costo Unit.</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Subtotal</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {compra.detalles.map((detalle) => (
                                        <tr key={detalle.id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white font-medium">
                                                {detalle.producto?.nombre}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-500 dark:text-gray-400">
                                                {detalle.cantidad}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500 dark:text-gray-400">
                                                ${detalle.precio}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900 dark:text-white font-semibold">
                                                ${(detalle.cantidad * detalle.precio).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Totales */}
                        <div className="flex justify-end">
                            <div className="w-full md:w-64 space-y-2">
                                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Subtotal:</span>
                                    <span>Bs. {(compra.total - compra.impuesto).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Impuesto (18%):</span>
                                    <span>Bs. {compra.impuesto}</span>
                                </div>
                                <div className="flex justify-between text-xl font-bold text-gray-800 dark:text-white pt-2 border-t dark:border-gray-700">
                                    <span>Total Compra:</span>
                                    <span>Bs. {compra.total}</span>
                                </div>
                            </div>
                        </div>

                        {/* Botones de Acción */}
                        <div className="mt-8 pt-6 border-t dark:border-gray-700 flex flex-col sm:flex-row gap-4">
                            <Link 
                                href={route('compras.index')}
                                className="inline-flex items-center px-4 py-2 bg-gray-200 dark:bg-gray-700 border border-transparent rounded-md font-semibold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-widest hover:bg-gray-300 dark:hover:bg-gray-600 transition ease-in-out duration-150"
                            >
                                <i className="fas fa-arrow-left mr-2"></i> Volver al Listado
                            </Link>
                            <a 
                                href={route('compras.pdf', compra.id)}
                                target="_blank"
                                className="inline-flex items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-blue-700 transition ease-in-out duration-150"
                            >
                                <i className="fas fa-print mr-2"></i> Imprimir Orden
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
