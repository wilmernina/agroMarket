import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import Swal from 'sweetalert2';

export default function Gastos({ auth, gastos, totalGastos, filtros }) {
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [editId, setEditId] = useState(null);

    const { data, setData, post, put, delete: destroy, processing, errors, reset } = useForm({
        descripcion: '',
        monto: '',
        fecha: new Date().toISOString().split('T')[0],
        categoria: 'Otros',
        observaciones: '',
    });

    const categorias = ['Servicios', 'Alquiler', 'Salarios', 'Transporte', 'Mantenimiento', 'Otros'];

    const openCreateModal = () => {
        setEditMode(false);
        reset();
        setShowModal(true);
    };

    const openEditModal = (gasto) => {
        setEditMode(true);
        setEditId(gasto.id);
        setData({
            descripcion: gasto.descripcion,
            monto: gasto.monto,
            fecha: gasto.fecha,
            categoria: gasto.categoria,
            observaciones: gasto.observaciones || '',
        });
        setShowModal(true);
    };

    const submit = (e) => {
        e.preventDefault();
        if (editMode) {
            put(route('gastos.update', editId), {
                onSuccess: () => {
                    setShowModal(false);
                    reset();
                    Swal.fire('¡Actualizado!', 'Gasto actualizado con éxito', 'success');
                },
            });
        } else {
            post(route('gastos.store'), {
                onSuccess: () => {
                    setShowModal(false);
                    reset();
                    Swal.fire('¡Guardado!', 'Gasto registrado con éxito', 'success');
                },
            });
        }
    };

    const deleteGasto = (id) => {
        Swal.fire({
            title: '¿Estás seguro?',
            text: "No podrás revertir esto.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#4f46e5',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                destroy(route('gastos.destroy', id), {
                    onSuccess: () => Swal.fire('Eliminado', 'El gasto ha sido eliminado', 'success'),
                });
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header="Gastos Operativos"
        >
            <Head title="Gastos Operativos" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    
                    {/* Resumen Rápido */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border-l-4 border-red-500">
                            <p className="text-sm text-gray-500 uppercase font-bold">Total Gastos (Filtrados)</p>
                            <h3 className="text-2xl font-black dark:text-white">Bs. {parseFloat(totalGastos).toFixed(2)}</h3>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg border dark:border-gray-700">
                        <div className="p-6 text-gray-900 dark:text-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-medium">Registro de Gastos</h3>
                                <button 
                                    onClick={openCreateModal}
                                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition shadow-md"
                                >
                                    <i className="fas fa-minus-circle mr-2"></i> Registrar Gasto
                                </button>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Fecha</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Descripción</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Categoría</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Monto</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Usuario</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {gastos.data.map((gasto) => (
                                            <tr key={gasto.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">{gasto.fecha}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{gasto.descripcion}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">
                                                        {gasto.categoria}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-red-600 dark:text-red-400">Bs. {gasto.monto}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{gasto.user?.name}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <button 
                                                        onClick={() => openEditModal(gasto)}
                                                        className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 mr-4"
                                                    >
                                                        <i className="fas fa-edit"></i>
                                                    </button>
                                                    <button 
                                                        onClick={() => deleteGasto(gasto.id)}
                                                        className="text-red-600 dark:text-red-400 hover:text-red-900"
                                                    >
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal para Crear/Editar */}
            {showModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setShowModal(false)}></div>
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="inline-block align-middle bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                            <form onSubmit={submit}>
                                <div className="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                    <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-4">
                                        {editMode ? 'Editar Gasto' : 'Registrar Nuevo Gasto'}
                                    </h3>
                                    
                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Fecha</label>
                                            <input 
                                                type="date" 
                                                className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 shadow-sm focus:border-indigo-500"
                                                value={data.fecha}
                                                onChange={e => setData('fecha', e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Monto (Bs.)</label>
                                            <input 
                                                type="number" 
                                                step="0.01"
                                                className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 shadow-sm focus:border-indigo-500"
                                                value={data.monto}
                                                onChange={e => setData('monto', e.target.value)}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Descripción</label>
                                        <input 
                                            type="text" 
                                            className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 shadow-sm focus:border-indigo-500"
                                            value={data.descripcion}
                                            onChange={e => setData('descripcion', e.target.value)}
                                            required
                                            placeholder="Ej: Pago de luz local central"
                                        />
                                    </div>

                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Categoría</label>
                                        <select 
                                            className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 shadow-sm focus:border-indigo-500"
                                            value={data.categoria}
                                            onChange={e => setData('categoria', e.target.value)}
                                            required
                                        >
                                            {categorias.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                        </select>
                                    </div>

                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Observaciones (Opcional)</label>
                                        <textarea 
                                            className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 shadow-sm focus:border-indigo-500"
                                            value={data.observaciones}
                                            onChange={e => setData('observaciones', e.target.value)}
                                            rows="2"
                                        />
                                    </div>
                                </div>
                                <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                                    <button 
                                        type="submit" 
                                        disabled={processing}
                                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                                    >
                                        {processing ? 'Guardando...' : 'Guardar Gasto'}
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={() => setShowModal(false)}
                                        className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                                    >
                                        Cancelar
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
