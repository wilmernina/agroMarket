import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState, useEffect, useMemo, useRef } from 'react';
import Swal from 'sweetalert2';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';

export default function Create({ auth, clientes, productos, categorias }) {
    const [cart, setCart] = useState([]);
    const [total, setTotal] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    
    // Estados para búsqueda de clientes
    const [clientSearch, setClientSearch] = useState('');
    const [showClientResults, setShowClientResults] = useState(false);
    const [selectedClient, setSelectedSelectedClient] = useState(null);
    const clientRef = useRef(null);
    
    // Estado para modal de nuevo cliente
    const [showClientModal, setShowClientModal] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        cliente_id: '',
        detalles: [],
        total: 0,
        metodo_pago: 'CONTADO',
        sub_metodo_pago: 'EFECTIVO',
        monto_pagado: 0,
        monto_recibido: 0,
    });

    const [cambio, setCambio] = useState(0);

    useEffect(() => {
        if (data.metodo_pago === 'CONTADO' && data.sub_metodo_pago === 'EFECTIVO') {
            const recibido = parseFloat(data.monto_recibido) || 0;
            const res = recibido - total;
            setCambio(res > 0 ? res : 0);
        } else {
            setCambio(0);
        }
    }, [data.monto_recibido, total, data.metodo_pago, data.sub_metodo_pago]);

    const { data: clientData, setData: setClientData, post: postClient, processing: clientProcessing, errors: clientErrors, reset: resetClient } = useForm({
        nombre: '',
        numero_documento: '',
        telefono: '',
        email: ''
    });

    // Filtrado de clientes
    const filteredClientes = useMemo(() => {
        if (clientSearch.length < 1 || selectedClient) return [];
        return clientes.filter(c => 
            c.nombre.toLowerCase().includes(clientSearch.toLowerCase()) || 
            c.numero_documento?.includes(clientSearch)
        ).slice(0, 5);
    }, [clientSearch, clientes, selectedClient]);

    const selectClient = (cliente) => {
        setSelectedSelectedClient(cliente);
        setData('cliente_id', cliente.id);
        setClientSearch(cliente.nombre);
        setShowClientResults(false);
    };

    const clearClient = () => {
        setSelectedSelectedClient(null);
        setData('cliente_id', '');
        setClientSearch('');
    };

    const handleCreateClient = (e) => {
        e.preventDefault();
        postClient(route('clientes.store'), {
            onSuccess: (page) => {
                // Encontrar el cliente más reciente (asumiendo que es el último ID creado)
                const allClients = page.props.clientes;
                if (allClients && allClients.length > 0) {
                    const newClient = allClients.reduce((prev, current) => (prev.id > current.id) ? prev : current);
                    selectClient(newClient);
                }
                
                Swal.fire({
                    icon: 'success',
                    title: '¡Éxito!',
                    text: 'Cliente registrado y seleccionado automáticamente',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 3000
                });
                setShowClientModal(false);
                resetClient();
            }
        });
    };

    // Cerrar resultados al hacer click fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (clientRef.current && !clientRef.current.contains(event.target)) {
                setShowClientResults(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [clientRef]);

    // Filtrado de productos en tiempo real
    const filteredProductos = useMemo(() => {
        return productos.filter(p => {
            const matchesSearch = p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                 p.codigo?.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCategory = selectedCategory === 'all' || p.categoria_id == selectedCategory;
            return matchesSearch && matchesCategory;
        });
    }, [searchTerm, selectedCategory, productos]);

    useEffect(() => {
        const newTotal = cart.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
        setTotal(newTotal);
        setData({
            ...data,
            detalles: cart.map(item => ({
                producto_id: item.id,
                cantidad: item.cantidad,
                precio: item.precio
            })),
            total: newTotal
        });
    }, [cart]);

    const addToCart = (producto) => {
        const existingItem = cart.find(item => item.id === producto.id);
        if (existingItem) {
            updateQuantity(producto.id, existingItem.cantidad + 1, producto.stock);
        } else {
            if (producto.stock < 1) {
                Swal.fire('Sin Stock', 'Este producto no tiene unidades disponibles', 'error');
                return;
            }
            setCart([...cart, { 
                id: producto.id, 
                nombre: producto.nombre, 
                precio: producto.precio_venta, 
                cantidad: 1,
                stock: producto.stock
            }]);
        }
    };

    const searchInputRef = useRef(null);

    const removeFromCart = (id) => {
        setCart(prevCart => prevCart.filter(item => item.id !== id));
        setTimeout(() => {
            if (searchInputRef.current) searchInputRef.current.focus();
        }, 100);
    };

    const updateQuantity = (id, newQty, stock) => {
        const qty = parseInt(newQty);
        
        if (isNaN(qty) || qty === 0) {
            if (newQty === '') {
                setCart(prevCart => prevCart.map(item => item.id === id ? { ...item, cantidad: '' } : item));
            } else {
                removeFromCart(id);
            }
            return;
        }

        if (qty > stock) {
            Swal.fire('Atención', `Solo hay ${stock} unidades disponibles`, 'warning');
            setCart(prevCart => prevCart.map(item => item.id === id ? { ...item, cantidad: stock } : item));
            return;
        }

        // Buscar producto para ver si aplica mayoreo
        const productoOriginal = productos.find(p => p.id === id);
        
        setCart(prevCart => prevCart.map(item => {
            if (item.id === id) {
                let precioFinal = productoOriginal.precio_venta;
                
                // Aplicar mayoreo si cumple la condición
                if (productoOriginal.precio_mayoreo && qty >= productoOriginal.cantidad_mayoreo) {
                    precioFinal = productoOriginal.precio_mayoreo;
                }
                
                return { ...item, cantidad: qty, precio: precioFinal };
            }
            return item;
        }));
    };

    const submit = (e) => {
        e.preventDefault();
        if (cart.length === 0) {
            Swal.fire('Error', 'Agregue al menos un producto', 'error');
            return;
        }
        if (!data.cliente_id) {
            Swal.fire('Atención', 'Debe seleccionar un cliente', 'warning');
            return;
        }
        post(route('ventas.store'));
    };

    return (
        <AuthenticatedLayout
            user={auth?.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Simulador de Venta (POS)</h2>}
        >
            <Head title="Nueva Venta" />

            <div className="py-6">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-220px)]">
                        
                        {/* Panel Izquierdo: Buscador y Productos */}
                        <div className="lg:col-span-2 flex flex-col gap-4 overflow-hidden">
                            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
                                <div className="flex flex-col md:flex-row gap-4">
                                    <div className="flex-1 relative">
                                        <i className="fas fa-barcode absolute left-3 top-3 text-gray-400"></i>
                                        <input 
                                            type="text" 
                                            placeholder="Buscar o escanear código de barras..."
                                            autoFocus
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    const match = productos.find(p => p.codigo?.toLowerCase() === searchTerm.toLowerCase());
                                                    if (match) {
                                                        addToCart(match);
                                                        setSearchTerm('');
                                                    }
                                                }
                                            }}
                                            className="w-full pl-10 rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:ring-indigo-500"
                                        />
                                    </div>
                                    <select 
                                        value={selectedCategory}
                                        onChange={(e) => setSelectedCategory(e.target.value)}
                                        className="rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                    >
                                        <option value="all">Todas las Categorías</option>
                                        {categorias?.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin">
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                                    {filteredProductos.map((producto) => (
                                        <div 
                                            key={producto.id} 
                                            onClick={() => addToCart(producto)}
                                            className="bg-white dark:bg-gray-800 border dark:border-gray-700 p-4 rounded-lg cursor-pointer hover:border-indigo-500 transition-all shadow-sm group"
                                        >
                                            <div className="font-bold dark:text-white truncate">{producto.nombre}</div>
                                            <div className="flex justify-between items-center mt-2">
                                                <span className={`text-[10px] px-2 py-0.5 rounded-full ${producto.stock > 10 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                    Stock: {producto.stock}
                                                </span>
                                                <div className="text-lg font-bold text-indigo-600">Bs. {producto.precio_venta}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Panel Derecho: Carrito y Cliente */}
                        <div className="lg:col-span-1 flex flex-col h-full overflow-hidden">
                            <form onSubmit={submit} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm flex flex-col h-full border dark:border-gray-700">
                                <div className="p-4 border-b dark:border-gray-700">
                                    <h3 className="font-bold dark:text-white flex items-center gap-2"><i className="fas fa-shopping-cart"></i> Resumen de Venta</h3>
                                </div>
                                
                                {/* Buscador de Clientes */}
                                <div className="p-4 border-b dark:border-gray-700 relative" ref={clientRef}>
                                    <label className="text-xs font-bold text-gray-500 uppercase">Cliente</label>
                                    <div className="flex gap-2 mt-1">
                                        <div className="relative flex-1">
                                            <input 
                                                type="text"
                                                placeholder="Buscar por nombre o DNI..."
                                                value={clientSearch}
                                                onChange={(e) => {
                                                    setClientSearch(e.target.value);
                                                    setShowClientResults(true);
                                                    if (selectedClient) clearClient();
                                                }}
                                                onFocus={() => setShowClientResults(true)}
                                                className="w-full text-sm rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white pr-8"
                                            />
                                            {selectedClient && (
                                                <button onClick={clearClient} className="absolute right-2 top-2 text-gray-400 hover:text-red-500"><i className="fas fa-times"></i></button>
                                            )}
                                            
                                            {showClientResults && filteredClientes.length > 0 && (
                                                <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-md shadow-lg max-h-60 overflow-y-auto">
                                                    {filteredClientes.map(c => (
                                                        <div 
                                                            key={c.id} 
                                                            onClick={() => selectClient(c)}
                                                            className="p-3 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 cursor-pointer border-b dark:border-gray-700 last:border-0"
                                                        >
                                                            <div className="font-bold text-sm dark:text-white">{c.nombre}</div>
                                                            <div className="text-[10px] text-gray-500">Doc: {c.numero_documento || 'S/N'}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        <button 
                                            type="button"
                                            onClick={() => setShowClientModal(true)}
                                            className="bg-gray-100 dark:bg-gray-700 p-2 rounded-md text-gray-600 dark:text-gray-300 hover:bg-indigo-100 transition-colors"
                                            title="Nuevo Cliente"
                                        >
                                            <i className="fas fa-user-plus"></i>
                                        </button>
                                    </div>
                                    {errors.cliente_id && <div className="text-red-500 text-[10px] mt-1">{errors.cliente_id}</div>}
                                </div>

                                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                    {cart.map(item => (
                                        <div key={item.id} className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg border dark:border-gray-700">
                                            <div className="text-sm font-bold dark:text-white mb-2">{item.nombre}</div>
                                            <div className="flex justify-between items-center">
                                                <div className="flex items-center border dark:border-gray-600 rounded overflow-hidden h-8">
                                                    <button type="button" onClick={() => updateQuantity(item.id, item.cantidad - 1, item.stock)} className="px-2 bg-white dark:bg-gray-800 dark:text-white">-</button>
                                                    <input type="number" value={item.cantidad} onChange={(e) => updateQuantity(item.id, e.target.value, item.stock)} className="w-10 text-center text-xs border-none dark:bg-gray-900 dark:text-white focus:ring-0 p-0" />
                                                    <button type="button" onClick={() => updateQuantity(item.id, item.cantidad + 1, item.stock)} className="px-2 bg-white dark:bg-gray-800 dark:text-white">+</button>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-xs font-black text-indigo-600">Bs. {(item.cantidad * item.precio).toFixed(2)}</div>
                                                    <button type="button" onClick={() => removeFromCart(item.id)} className="text-red-400 text-[10px] uppercase font-bold">Quitar</button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="p-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase">Método de Pago</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            <button 
                                                type="button"
                                                onClick={() => {
                                                    setData(prev => ({ ...prev, metodo_pago: 'CONTADO', monto_pagado: total }));
                                                }}
                                                className={`py-2 px-3 rounded-md text-xs font-bold transition-all border ${data.metodo_pago === 'CONTADO' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-600'}`}
                                            >
                                                <i className="fas fa-money-bill-wave mr-2"></i> CONTADO
                                            </button>
                                            <button 
                                                type="button"
                                                onClick={() => {
                                                    setData(prev => ({ ...prev, metodo_pago: 'CREDITO', monto_pagado: 0 }));
                                                }}
                                                className={`py-2 px-3 rounded-md text-xs font-bold transition-all border ${data.metodo_pago === 'CREDITO' ? 'bg-orange-500 text-white border-orange-500' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-600'}`}
                                            >
                                                <i className="fas fa-clock mr-2"></i> CRÉDITO
                                            </button>
                                        </div>
                                    </div>

                                    {data.metodo_pago === 'CONTADO' && (
                                        <div className="animate-fade-in space-y-3 p-3 bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700">
                                            <div className="grid grid-cols-2 gap-2">
                                                <button 
                                                    type="button"
                                                    onClick={() => setData('sub_metodo_pago', 'EFECTIVO')}
                                                    className={`py-1.5 rounded-md text-[10px] font-bold uppercase border transition-all ${data.sub_metodo_pago === 'EFECTIVO' ? 'bg-green-100 text-green-700 border-green-300' : 'text-gray-500 border-gray-200'}`}
                                                >
                                                    Efectivo
                                                </button>
                                                <button 
                                                    type="button"
                                                    onClick={() => setData('sub_metodo_pago', 'QR')}
                                                    className={`py-1.5 rounded-md text-[10px] font-bold uppercase border transition-all ${data.sub_metodo_pago === 'QR' ? 'bg-blue-100 text-blue-700 border-blue-300' : 'text-gray-500 border-gray-200'}`}
                                                >
                                                    QR / Transfer.
                                                </button>
                                            </div>

                                            {data.sub_metodo_pago === 'EFECTIVO' && (
                                                <div className="space-y-2 pt-1 border-t dark:border-gray-700">
                                                    <div className="flex justify-between items-center">
                                                        <label className="text-[10px] font-bold text-gray-500 uppercase">Recibido</label>
                                                        <input 
                                                            type="number" 
                                                            step="0.01"
                                                            value={data.monto_recibido}
                                                            onChange={(e) => setData('monto_recibido', e.target.value)}
                                                            className="w-24 text-right text-sm font-bold rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white p-1"
                                                            placeholder="0.00"
                                                        />
                                                    </div>
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase">Cambio</span>
                                                        <span className="text-lg font-black text-green-600">Bs. {cambio.toFixed(2)}</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {data.metodo_pago === 'CREDITO' && (
                                        <div className="animate-fade-in p-3 bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700">
                                            <label className="text-[10px] font-bold text-gray-500 uppercase">Entrega Inicial (Bs.)</label>
                                            <input 
                                                type="number" 
                                                step="0.01"
                                                value={data.monto_pagado}
                                                onChange={(e) => setData('monto_pagado', e.target.value)}
                                                className="w-full mt-1 text-sm rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                                placeholder="Ej: 50.00"
                                            />
                                            <div className="flex justify-between mt-2 text-[10px] font-bold uppercase">
                                                <span className="text-gray-500">Saldo Pendiente:</span>
                                                <span className="text-orange-600">Bs. {(total - (parseFloat(data.monto_pagado) || 0)).toFixed(2)}</span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex justify-between font-bold text-xl dark:text-white pt-2">
                                        <span>Total:</span>
                                        <span className="text-indigo-600">Bs. {total.toFixed(2)}</span>
                                    </div>
                                    <button disabled={processing} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg shadow-lg">
                                        {processing ? 'Confirmando...' : 'Confirmar Venta'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Nuevo Cliente */}
            <Modal show={showClientModal} onClose={() => setShowClientModal(false)}>
                <form onSubmit={handleCreateClient} className="p-6">
                    <h2 className="text-lg font-bold dark:text-white">Registrar Nuevo Cliente</h2>
                    <div className="mt-4 grid grid-cols-1 gap-4">
                        <div>
                            <InputLabel value="Nombre Completo" />
                            <TextInput value={clientData.nombre} onChange={e => setClientData('nombre', e.target.value)} className="w-full" required />
                            <InputError message={clientErrors.nombre} />
                        </div>
                        <div>
                            <InputLabel value="DNI / RUC" />
                            <TextInput value={clientData.numero_documento} onChange={e => setClientData('numero_documento', e.target.value)} className="w-full" />
                            <InputError message={clientErrors.numero_documento} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <InputLabel value="Teléfono" />
                                <TextInput value={clientData.telefono} onChange={e => setClientData('telefono', e.target.value)} className="w-full" />
                            </div>
                            <div>
                                <InputLabel value="Email" />
                                <TextInput type="email" value={clientData.email} onChange={e => setClientData('email', e.target.value)} className="w-full" />
                            </div>
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={() => setShowClientModal(false)}>Cancelar</SecondaryButton>
                        <PrimaryButton disabled={clientProcessing}>Guardar Cliente</PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
