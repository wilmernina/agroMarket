import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import Swal from 'sweetalert2';
import Modal from '@/Components/Modal';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import axios from 'axios';

export default function CuentasPagar({ auth, cuentas, totalPendiente, filtros }) {
    const [selectedCompra, setSelectedCompra] = useState(null);
    const [showAbonoModal, setShowAbonoModal] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [historial, setHistorial] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);

    const { data, setData, post, processing, reset, errors } = useForm({
        monto: '',
        metodo: 'EFECTIVO',
        notas: ''
    });

    const openAbonoModal = (compra) => {
        setSelectedCompra(compra);
        reset();
        setData('monto', compra.monto_pendiente);
        setShowAbonoModal(true);
    };

    const openHistoryModal = async (compra) => {
        setSelectedCompra(compra);
        setLoadingHistory(true);
        setShowHistoryModal(true);
        try {
            const response = await axios.get(route('cuentas-pagar.historial', compra.id));
            setHistorial(response.data.abonos);
        } catch (error) {
            Swal.fire('Error', 'No se pudo cargar el historial', 'error');
        } finally {
            setLoadingHistory(false);
        }
    };

    const handleAbono = (e) => {
        e.preventDefault();
        post(route('cuentas-pagar.abono', selectedCompra.id), {
            onSuccess: () => {
                setShowAbonoModal(false);
                Swal.fire('¡Éxito!', 'Pago registrado correctamente', 'success');
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header="Cuentas por Pagar (Deudas a Proveedores)"
        >
            <Head title="Cuentas por Pagar" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border-l-4 border-red-500">
                            <p className="text-sm text-gray-500 uppercase font-bold">Total por Pagar</p>
                            <h3 className="text-2xl font-black dark:text-white">Bs. {parseFloat(totalPendiente).toFixed(2)}</h3>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg border dark:border-gray-700">
                        <div className="p-6 text-gray-900 dark:text-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-medium">Facturas Pendientes</h3>
                                <div className="w-1/3">
                                    <TextInput 
                                        placeholder="Buscar por proveedor..."
                                        className="w-full text-sm"
                                        defaultValue={filtros.search}
                                        onKeyUp={(e) => {
                                            if (e.key === 'Enter') {
                                                router.get(route('cuentas-pagar.index'), { search: e.target.value }, { preserveState: true });
                                            }
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Comprobante</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Proveedor</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Total Compra</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Pagado</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Pendiente</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {cuentas.data.map((cuenta) => (
                                            <tr key={cuenta.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-red-600">{cuenta.numero_comprobante}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{cuenta.proveedor?.nombre}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">Bs. {cuenta.total}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-bold">Bs. {cuenta.monto_pagado}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-black">Bs. {cuenta.monto_pendiente}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-3">
                                                    <button 
                                                        onClick={() => openAbonoModal(cuenta)}
                                                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded text-xs transition shadow"
                                                    >
                                                        <i className="fas fa-hand-holding-usd mr-1"></i> Pagar
                                                    </button>
                                                    <button 
                                                        onClick={() => openHistoryModal(cuenta)}
                                                        className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-white px-3 py-1 rounded text-xs hover:bg-gray-300 transition"
                                                    >
                                                        <i className="fas fa-history mr-1"></i> Ver Pagos
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {cuentas.data.length === 0 && (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-10 text-center text-gray-500 italic">No hay cuentas pendientes por pagar</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal para Registrar Pago */}
            <Modal show={showAbonoModal} onClose={() => setShowAbonoModal(false)}>
                <form onSubmit={handleAbono} className="p-6">
                    <h2 className="text-lg font-bold dark:text-white mb-4">Registrar Pago a Proveedor - {selectedCompra?.numero_comprobante}</h2>
                    <p className="text-sm text-gray-500 mb-4">Proveedor: <span className="font-bold text-gray-900 dark:text-white">{selectedCompra?.proveedor?.nombre}</span></p>
                    
                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <InputLabel value="Monto del Pago (Bs.)" />
                            <TextInput 
                                type="number" 
                                step="0.01" 
                                className="w-full" 
                                value={data.monto} 
                                onChange={e => setData('monto', e.target.value)}
                                required
                            />
                            <p className="text-[10px] text-orange-600 font-bold mt-1">Deuda pendiente: ${selectedCompra?.monto_pendiente}</p>
                            {errors.monto && <div className="text-red-500 text-xs mt-1">{errors.monto}</div>}
                        </div>

                        <div>
                            <InputLabel value="Método de Pago" />
                            <select 
                                className="w-full rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white shadow-sm"
                                value={data.metodo}
                                onChange={e => setData('metodo', e.target.value)}
                            >
                                <option value="EFECTIVO">EFECTIVO</option>
                                <option value="TRANSFERENCIA">TRANSFERENCIA</option>
                                <option value="CHEQUE">CHEQUE</option>
                                <option value="OTROS">OTROS</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel value="Notas / Referencia" />
                            <textarea 
                                className="w-full rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white shadow-sm"
                                value={data.notas}
                                onChange={e => setData('notas', e.target.value)}
                                rows="2"
                                placeholder="Ej: Pago con transferencia BCP"
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={() => setShowAbonoModal(false)}>Cancelar</SecondaryButton>
                        <PrimaryButton disabled={processing} className="bg-indigo-600 hover:bg-indigo-700">Guardar Pago</PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal de Historial de Pagos */}
            <Modal show={showHistoryModal} onClose={() => setShowHistoryModal(false)} maxWidth="2xl">
                <div className="p-6">
                    <h2 className="text-lg font-bold dark:text-white mb-4">Historial de Pagos - {selectedCompra?.numero_comprobante}</h2>
                    
                    {loadingHistory ? (
                        <div className="text-center py-10">Cargando...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-4 py-2 text-left text-[10px] font-bold text-gray-500 uppercase">Fecha</th>
                                        <th className="px-4 py-2 text-left text-[10px] font-bold text-gray-500 uppercase">Monto</th>
                                        <th className="px-4 py-2 text-left text-[10px] font-bold text-gray-500 uppercase">Método</th>
                                        <th className="px-4 py-2 text-left text-[10px] font-bold text-gray-500 uppercase">Notas</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {historial.map(abono => (
                                        <tr key={abono.id}>
                                            <td className="px-4 py-3 text-xs">{abono.fecha}</td>
                                            <td className="px-4 py-3 text-xs font-bold text-red-600">Bs. {abono.monto}</td>
                                            <td className="px-4 py-3 text-xs">{abono.metodo}</td>
                                            <td className="px-4 py-3 text-xs italic text-gray-500">{abono.notas || '-'}</td>
                                        </tr>
                                    ))}
                                    {historial.length === 0 && (
                                        <tr><td colSpan="4" className="p-6 text-center text-gray-400 italic">No hay pagos registrados</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                    
                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={() => setShowHistoryModal(false)}>Cerrar</SecondaryButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
