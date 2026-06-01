import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { 
    Chart as ChartJS, 
    CategoryScale, 
    LinearScale, 
    PointElement, 
    LineElement, 
    Title, 
    Tooltip, 
    Legend, 
    Filler 
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

export default function Index({ auth, ventas, compras, ventasDiarias, filtros, resumen }) {
    const [fechaInicio, setFechaInicio] = useState(filtros.fecha_inicio);
    const [fechaFin, setFechaFin] = useState(filtros.fecha_fin);

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reportes.index'), { 
            fecha_inicio: fechaInicio, 
            fecha_fin: fechaFin 
        }, { preserveState: true });
    };

    const chartData = {
        labels: ventasDiarias.map(v => v.fecha),
        datasets: [
            {
                fill: true,
                label: 'Ventas Diarias (Bs.)',
                data: ventasDiarias.map(v => v.total),
                borderColor: 'rgb(79, 70, 229)',
                backgroundColor: 'rgba(79, 70, 229, 0.2)',
                tension: 0.4,
            },
        ],
    };

    return (
        <AuthenticatedLayout
            user={auth?.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Reportes de Negocio</h2>}
        >
            <Head title="Reportes" />

            <div className="py-6">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    
                    {/* Filtros y Exportación */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm mb-6 border dark:border-gray-700">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-4 border-b dark:border-gray-700 pb-4">
                            <h3 className="text-lg font-bold dark:text-white">Filtros de Reporte</h3>
                            <div className="flex gap-2">
                                <a 
                                    href={route('reportes.ventas.excel', { fecha_inicio: fechaInicio, fecha_fin: fechaFin })}
                                    className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-2 px-3 rounded shadow transition flex items-center gap-2"
                                >
                                    <i className="fas fa-file-excel"></i> Exportar Ventas
                                </a>
                                <a 
                                    href={route('reportes.compras.excel', { fecha_inicio: fechaInicio, fecha_fin: fechaFin })}
                                    className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-2 px-3 rounded shadow transition flex items-center gap-2"
                                >
                                    <i className="fas fa-file-excel"></i> Exportar Compras
                                </a>
                            </div>
                        </div>

                        <form onSubmit={handleFilter} className="flex flex-col md:flex-row items-end gap-4">
                            <div className="flex-1 w-full">
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Fecha Inicio</label>
                                <input 
                                    type="date" 
                                    value={fechaInicio} 
                                    onChange={e => setFechaInicio(e.target.value)}
                                    className="w-full rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white shadow-sm"
                                />
                            </div>
                            <div className="flex-1 w-full">
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Fecha Fin</label>
                                <input 
                                    type="date" 
                                    value={fechaFin} 
                                    onChange={e => setFechaFin(e.target.value)}
                                    className="w-full rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white shadow-sm"
                                />
                            </div>
                            <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-md transition duration-150">
                                <i className="fas fa-filter mr-2"></i> Filtrar
                            </button>
                        </form>
                    </div>

                    {/* Resumen Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                        <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-sm border-l-4 border-indigo-500">
                            <p className="text-xs text-gray-500 uppercase font-bold">Total Ventas</p>
                            <h3 className="text-xl font-black dark:text-white">Bs. {resumen.total_ventas.toFixed(2)}</h3>
                            <p className="text-[10px] text-gray-400 mt-1">{resumen.cantidad_ventas} transacciones</p>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-sm border-l-4 border-red-500">
                            <p className="text-xs text-gray-500 uppercase font-bold">Total Compras</p>
                            <h3 className="text-xl font-black dark:text-white">Bs. {resumen.total_compras.toFixed(2)}</h3>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-sm border-l-4 border-orange-500">
                            <p className="text-xs text-gray-500 uppercase font-bold">Gastos Oper.</p>
                            <h3 className="text-xl font-black dark:text-white">Bs. {resumen.total_gastos.toFixed(2)}</h3>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-sm border-l-4 border-yellow-500">
                            <p className="text-xs text-gray-500 uppercase font-bold">G. Bruta</p>
                            <h3 className="text-xl font-black dark:text-white">Bs. {resumen.ganancia_bruta.toFixed(2)}</h3>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-sm border-l-4 border-green-500">
                            <p className="text-xs text-gray-500 uppercase font-bold">G. Neta (Real)</p>
                            <h3 className="text-xl font-black dark:text-white text-green-600">Bs. {resumen.ganancia_neta.toFixed(2)}</h3>
                        </div>
                    </div>

                    {/* Gráfico de Tendencia */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm mb-6 border dark:border-gray-700">
                        <h3 className="text-lg font-bold dark:text-white mb-4">Tendencia de Ventas en el Periodo</h3>
                        <div className="h-80">
                            <Line data={chartData} options={{ maintainAspectRatio: false }} />
                        </div>
                    </div>

                    {/* Tablas Detalladas */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Ventas en el periodo */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border dark:border-gray-700 overflow-hidden">
                            <div className="p-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex justify-between items-center">
                                <h4 className="font-bold dark:text-white">Desglose de Ventas</h4>
                                <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">Validadas</span>
                            </div>
                            <div className="overflow-x-auto max-h-96">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                                        <tr>
                                            <th className="px-4 py-2 text-left text-[10px] font-bold text-gray-500 uppercase">Fecha</th>
                                            <th className="px-4 py-2 text-left text-[10px] font-bold text-gray-500 uppercase">Cliente</th>
                                            <th className="px-4 py-2 text-right text-[10px] font-bold text-gray-500 uppercase">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                        {ventas.map(v => (
                                            <tr key={v.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                                <td className="px-4 py-3 text-xs dark:text-gray-300">{new Date(v.created_at).toLocaleDateString()}</td>
                                                <td className="px-4 py-3 text-xs dark:text-gray-300 font-medium">{v.cliente?.nombre}</td>
                                                <td className="px-4 py-3 text-xs dark:text-white text-right font-black">Bs. {v.total}</td>
                                            </tr>
                                        ))}
                                        {ventas.length === 0 && <tr><td colSpan="3" className="p-10 text-center text-gray-400 italic">No hay ventas en este rango</td></tr>}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Compras en el periodo */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border dark:border-gray-700 overflow-hidden">
                            <div className="p-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex justify-between items-center">
                                <h4 className="font-bold dark:text-white">Desglose de Compras</h4>
                                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold">Inversión</span>
                            </div>
                            <div className="overflow-x-auto max-h-96">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                                        <tr>
                                            <th className="px-4 py-2 text-left text-[10px] font-bold text-gray-500 uppercase">Fecha</th>
                                            <th className="px-4 py-2 text-left text-[10px] font-bold text-gray-500 uppercase">Proveedor</th>
                                            <th className="px-4 py-2 text-right text-[10px] font-bold text-gray-500 uppercase">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                        {compras.map(c => (
                                            <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                                <td className="px-4 py-3 text-xs dark:text-gray-300">{new Date(c.created_at).toLocaleDateString()}</td>
                                                <td className="px-4 py-3 text-xs dark:text-gray-300 font-medium">{c.proveedor?.nombre}</td>
                                                <td className="px-4 py-3 text-xs dark:text-white text-right font-black text-red-500">-Bs. {c.total}</td>
                                            </tr>
                                        ))}
                                        {compras.length === 0 && <tr><td colSpan="3" className="p-10 text-center text-gray-400 italic">No hay compras en este rango</td></tr>}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
