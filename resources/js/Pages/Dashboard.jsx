import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { 
    Chart as ChartJS, 
    CategoryScale, 
    LinearScale, 
    BarElement, 
    PointElement,
    LineElement,
    Title, 
    Tooltip, 
    Legend, 
    ArcElement 
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

export default function Dashboard({ auth, metrics, chartData, topProductos, productosSugeridos }) {
    
    // Configuración Gráfico Ventas vs Compras (Lineal)
    const lineChartData = {
        labels: chartData?.ventas?.length > 0 ? chartData.ventas.map(item => item.mes) : ['Sin datos'],
        datasets: [
            {
                label: 'Ventas (Bs.)',
                data: chartData?.ventas?.length > 0 ? chartData.ventas.map(item => item.total) : [0],
                borderColor: 'rgb(79, 70, 229)',
                backgroundColor: 'rgba(79, 70, 229, 0.5)',
                tension: 0.3,
            },
            {
                label: 'Compras (Bs.)',
                data: chartData?.compras?.length > 0 ? chartData.compras.map(item => item.total) : [0],
                borderColor: 'rgb(239, 68, 68)',
                backgroundColor: 'rgba(239, 68, 68, 0.5)',
                tension: 0.3,
            }
        ],
    };

    // Configuración Gráfico Top Productos (Barra)
    const barChartData = {
        labels: topProductos?.length > 0 ? topProductos.map(p => p.nombre) : ['Sin datos'],
        datasets: [
            {
                label: 'Unidades Vendidas',
                data: topProductos?.length > 0 ? topProductos.map(p => p.total_vendido) : [0],
                backgroundColor: 'rgba(16, 185, 129, 0.7)',
            },
        ],
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header="Panel de Control"
        >
            <Head title="Dashboard" />

            <div className="py-6">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    
                    {/* Info Boxes (Metrics) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                        {/* Ventas */}
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border-l-4 border-indigo-600">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Ventas Totales</p>
                                    <h3 className="text-2xl font-black dark:text-white">Bs. {metrics?.totalVentas || '0.00'}</h3>
                                </div>
                                <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-full">
                                    <i className="fas fa-shopping-bag text-indigo-600 dark:text-indigo-400 text-xl"></i>
                                </div>
                            </div>
                        </div>

                        {/* Compras */}
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border-l-4 border-red-600">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Inversión Compras</p>
                                    <h3 className="text-2xl font-black dark:text-white">Bs. {metrics?.totalCompras || '0.00'}</h3>
                                </div>
                                <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-full">
                                    <i className="fas fa-truck-loading text-red-600 dark:text-red-400 text-xl"></i>
                                </div>
                            </div>
                        </div>

                        {/* Stock Bajo */}
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border-l-4 border-yellow-500">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Stock Bajo</p>
                                    <h3 className="text-2xl font-black dark:text-white">{metrics?.productosBajoStock || 0}</h3>
                                </div>
                                <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-full">
                                    <i className="fas fa-exclamation-triangle text-yellow-500 dark:text-yellow-400 text-xl"></i>
                                </div>
                            </div>
                        </div>

                        {/* Clientes */}
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border-l-4 border-green-500">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Total Clientes</p>
                                    <h3 className="text-2xl font-black dark:text-white">{metrics?.totalClientes || 0}</h3>
                                </div>
                                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
                                    <i className="fas fa-users text-green-500 dark:text-green-400 text-xl"></i>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Gráficos */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        {/* Ventas vs Compras */}
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border dark:border-gray-700">
                            <h4 className="text-lg font-bold mb-4 dark:text-white border-b dark:border-gray-700 pb-2">Balance Mensual: Ventas vs Compras</h4>
                            <div className="h-64">
                                <Line data={lineChartData} options={{ maintainAspectRatio: false }} />
                            </div>
                        </div>

                        {/* Top Productos */}
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border dark:border-gray-700">
                            <h4 className="text-lg font-bold mb-4 dark:text-white border-b dark:border-gray-700 pb-2">Top 5 Productos Más Vendidos</h4>
                            <div className="h-64">
                                <Bar data={barChartData} options={{ maintainAspectRatio: false }} />
                            </div>
                        </div>
                    </div>

                    {/* Dashboard Predictivo */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border dark:border-gray-700 border-l-4 border-l-blue-500">
                        <div className="flex items-center gap-2 mb-4 border-b dark:border-gray-700 pb-2">
                            <i className="fas fa-magic text-blue-500 text-xl"></i>
                            <h4 className="text-lg font-bold dark:text-white">Dashboard Predictivo: Sugerencias de Reabastecimiento</h4>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                            Basado en la tendencia de ventas de los últimos 30 días, el sistema sugiere reabastecer urgentemente los siguientes productos porque su demanda está superando tu stock actual:
                        </p>
                        
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Producto</th>
                                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Demanda (Últimos 30 días)</th>
                                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Stock Actual</th>
                                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Estado</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {productosSugeridos?.length > 0 ? (
                                        productosSugeridos.map((prod) => (
                                            <tr key={prod.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold dark:text-white">{prod.nombre}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-blue-600 font-bold">{prod.demanda_30_dias} unidades</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-red-500 font-bold">{prod.stock} unidades</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                                        ¡Comprar Ahora!
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-8 text-center text-gray-500 italic">
                                                <i className="fas fa-check-circle text-green-500 text-2xl block mb-2"></i>
                                                Tu inventario está sano frente a la demanda actual.
                                            </td>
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
