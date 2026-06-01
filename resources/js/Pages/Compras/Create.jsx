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

export default function Create({ auth, proveedores, productos, categorias }) {
    const [cart, setCart] = useState([]);
    const [total, setTotal] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    // Estados para búsqueda de proveedores
    const [providerSearch, setProviderSearch] = useState('');
    const [showProviderResults, setShowProviderResults] = useState(false);
    const [selectedProvider, setSelectedProvider] = useState(null);
    const providerRef = useRef(null);

    // Estado para modal de nuevo proveedor
    const [showProviderModal, setShowProviderModal] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        proveedor_id: '',
        detalles: [],
        total: 0,
        metodo_pago: 'CONTADO',
        monto_pagado: 0
    });

    const { data: providerData, setData: setProviderData, post: postProvider, processing: providerProcessing, errors: providerErrors, reset: resetProvider } = useForm({
        nombre: '',
        ruc: '',
        direccion: '',
        telefono: '',
        email: ''
    });

    // Filtrado de proveedores
    const filteredProveedores = useMemo(() => {
        if (providerSearch.length < 1 || selectedProvider) return [];
        return proveedores.filter(p => 
            p.nombre.toLowerCase().includes(providerSearch.toLowerCase()) || 
            p.ruc?.includes(providerSearch)
        ).slice(0, 5);
    }, [providerSearch, proveedores, selectedProvider]);

    const selectProvider = (proveedor) => {
        setSelectedProvider(proveedor);
        setData('proveedor_id', proveedor.id);
        setProviderSearch(proveedor.nombre);
        setShowProviderResults(false);
    };

    const clearProvider = () => {
        setSelectedProvider(null);
        setData('proveedor_id', '');
        setProviderSearch('');
    };

    const handleCreateProvider = (e) => {
        e.preventDefault();
        postProvider(route('proveedores.store'), {
            onSuccess: (page) => {
                const allProviders = page.props.proveedores;
                if (allProviders && allProviders.length > 0) {
                    const newProvider = allProviders.reduce((prev, current) => (prev.id > current.id) ? prev : current);
                    selectProvider(newProvider);
                }

                Swal.fire({
                    icon: 'success',
                    title: '¡Éxito!',
                    text: 'Proveedor registrado y seleccionado automáticamente',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 3000
                });
                setShowProviderModal(false);
                resetProvider();
            }
        });
    };

    // Cerrar resultados al hacer click fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (providerRef.current && !providerRef.current.contains(event.target)) {
                setShowProviderResults(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [providerRef]);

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
        setData(currentData => ({
            ...currentData,
            detalles: cart.map(item => ({
                producto_id: item.id,
                cantidad: item.cantidad,
                precio: item.precio
            })),
            total: newTotal
        }));
    }, [cart]);

    const handleScan = (e) => {
        e.preventDefault();
        if (!searchTerm.trim()) return;
        const match = productos.find(p => p.codigo?.toLowerCase() === searchTerm.trim().toLowerCase());
        if (match) {
            addToCart(match);
            setSearchTerm('');
        } else {
            Swal.fire({
                icon: 'warning',
                title: 'No encontrado',
                text: 'El código escaneado no existe',
                toast: true,
                position: 'top-end',
                timer: 2000,
                showConfirmButton: false
            });
            setSearchTerm('');
        }
    };

    const addToCart = (producto) => {
        setCart(prevCart => {
            const existingItem = prevCart.find(item => item.id === producto.id);
            if (existingItem) {
                return prevCart.map(item => 
                    item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
                );
            } else {
                return [...prevCart, { 
                    id: producto.id, 
                    nombre: producto.nombre, 
                    precio: producto.precio_compra || 0,
                    cantidad: 1 
                }];
            }
        });
    };

    const updatePrice = (id, newPrice) => {
        const price = parseFloat(newPrice);
        if (isNaN(price)) {
            if (newPrice === '') {
                setCart(prevCart => prevCart.map(item => item.id === id ? { ...item, precio: '' } : item));
            }
            return;
        }
        setCart(prevCart => prevCart.map(item => 
            item.id === id ? { ...item, precio: price } : item
        ));
    };

    const updateQuantity = (id, newQty) => {
        const qty = parseInt(newQty);
        
        if (isNaN(qty) || qty === 0) {
            if (newQty === '') {
                setCart(prevCart => prevCart.map(item => item.id === id ? { ...item, cantidad: '' } : item));
            } else {
                removeFromCart(id);
            }
            return;
        }

        setCart(prevCart => prevCart.map(item => 
            item.id === id ? { ...item, cantidad: qty } : item
        ));
    };

    const searchInputRef = useRef(null);

    const removeFromCart = (id) => {
        setCart(prevCart => prevCart.filter(item => item.id !== id));
        setTimeout(() => {
            if (searchInputRef.current) searchInputRef.current.focus();
        }, 100);
    };

    const submit = (e) => {
        e.preventDefault();
        if (cart.length === 0) {
            Swal.fire('Atención', 'Agregue al menos un producto para la compra', 'warning');
            return;
        }
        if (!data.proveedor_id) {
            Swal.fire('Atención', 'Debe seleccionar un proveedor', 'warning');
            return;
        }
        if (cart.some(item => !item.cantidad || item.cantidad < 1)) {
            Swal.fire('Error', 'Revise las cantidades de los productos', 'error');
            return;
        }
        post(route('compras.store'));
    };

    return (
        <AuthenticatedLayout
            user={auth?.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Registrar Compra (Abastecimiento)</h2>}
        >
            <Head title="Nueva Compra" />

            <div className="py-6">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-220px)]">
                        
                        {/* Panel Izquierdo: Buscador y Catálogo */}
                        <div className="lg:col-span-2 flex flex-col gap-4 overflow-hidden">
                            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border dark:border-gray-700">
                                <div className="flex flex-col md:flex-row gap-4">
                                    <div className="flex-1 relative">
                                        <i className="fas fa-barcode absolute left-3 top-3 text-gray-400"></i>
                                        <input 
                                            ref={searchInputRef}
                                            type="text" 
                                            placeholder="Buscar o escanear código de barras..."
                                            autoFocus
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    handleScan(e);
                                                }
                                            }}
                                            className="w-full pl-10 rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:ring-blue-500"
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

                            <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-400">
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                                    {filteredProductos.map((producto) => (
                                        <div 
                                            key={producto.id} 
                                            onClick={() => addToCart(producto)}
                                            className="bg-white dark:bg-gray-800 border dark:border-gray-700 p-4 rounded-lg cursor-pointer hover:border-blue-500 dark:hover:border-blue-400 transition-all shadow-sm group"
                                        >
                                            <div className="font-bold dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate">{producto.nombre}</div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Stock Actual: {producto.stock}</div>
                                            <div className="text-blue-600 dark:text-blue-400 font-bold mt-2 text-lg">Costo Sugerido: ${producto.precio_compra || '0.00'}</div>
                                        </div>
                                    ))}
                                    {filteredProductos.length === 0 && (
                                        <div className="col-span-full text-center py-10 text-gray-500">
                                            No se encontraron productos.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Panel Derecho: Carrito de Compra (Fijo) */}
                        <div className="lg:col-span-1 flex flex-col h-full overflow-hidden">
                            <form onSubmit={submit} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm flex flex-col h-full border dark:border-gray-700 overflow-hidden">
                                <div className="p-4 border-b dark:border-gray-700">
                                    <h3 className="text-lg font-bold dark:text-white flex items-center gap-2">
                                        <i className="fas fa-file-invoice-dollar text-blue-500"></i> Resumen de Compra
                                    </h3>
                                </div>
                                
                                {/* Buscador de Proveedores */}
                                <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border-b dark:border-gray-700 relative" ref={providerRef}>
                                    <label className="text-xs font-bold text-gray-500 uppercase">Proveedor</label>
                                    <div className="flex gap-2 mt-1">
                                        <div className="relative flex-1">
                                            <input 
                                                type="text"
                                                placeholder="Buscar por nombre o RUC..."
                                                value={providerSearch}
                                                onChange={(e) => {
                                                    setProviderSearch(e.target.value);
                                                    setShowProviderResults(true);
                                                    if (selectedProvider) clearProvider();
                                                }}
                                                onFocus={() => setShowProviderResults(true)}
                                                className="w-full text-sm rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white pr-8"
                                            />
                                            {selectedProvider && (
                                                <button type="button" onClick={clearProvider} className="absolute right-2 top-2 text-gray-400 hover:text-red-500"><i className="fas fa-times"></i></button>
                                            )}
                                            
                                            {showProviderResults && filteredProveedores.length > 0 && (
                                                <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-md shadow-lg max-h-60 overflow-y-auto">
                                                    {filteredProveedores.map(p => (
                                                        <div 
                                                            key={p.id} 
                                                            onClick={() => selectProvider(p)}
                                                            className="p-3 hover:bg-blue-50 dark:hover:bg-blue-900/30 cursor-pointer border-b dark:border-gray-700 last:border-0"
                                                        >
                                                            <div className="font-bold text-sm dark:text-white">{p.nombre}</div>
                                                            <div className="text-[10px] text-gray-500">RUC: {p.ruc || 'S/N'}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        <button 
                                            type="button"
                                            onClick={() => setShowProviderModal(true)}
                                            className="bg-white dark:bg-gray-700 p-2 rounded-md border dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-blue-50 transition-colors"
                                            title="Nuevo Proveedor"
                                        >
                                            <i className="fas fa-truck-pickup"></i>
                                        </button>
                                    </div>
                                    {errors.proveedor_id && <div className="text-red-500 text-[10px] mt-1">{errors.proveedor_id}</div>}
                                </div>

                                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                    {cart.length === 0 && (
                                        <div className="text-center py-10">
                                            <i className="fas fa-truck-loading text-4xl text-gray-300 mb-2"></i>
                                            <p className="text-gray-500 italic">Lista de ingreso vacía</p>
                                        </div>
                                    )}
                                    {cart.map(item => (
                                        <div key={item.id} className="p-4 border dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 shadow-sm transition-all border-l-4 border-l-blue-500">
                                            <div className="flex justify-between items-start mb-3">
                                                <span className="font-black text-sm dark:text-white leading-tight">{item.nombre}</span>
                                                <button type="button" onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600"><i className="fas fa-trash-alt text-xs"></i></button>
                                            </div>
                                            
                                            <div className="grid grid-cols-2 gap-3">
                                                <div>
                                                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Cantidad</label>
                                                    <div className="flex items-center border dark:border-gray-600 rounded-md overflow-hidden">
                                                        <button 
                                                            type="button"
                                                            onClick={() => updateQuantity(item.id, item.cantidad - 1)}
                                                            className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                                                        >-</button>
                                                        <input 
                                                            type="number"
                                                            value={item.cantidad}
                                                            onChange={(e) => updateQuantity(item.id, e.target.value)}
                                                            className="w-full text-center text-xs border-none p-1 focus:ring-0 dark:bg-gray-900 dark:text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                            min="1"
                                                        />
                                                        <button 
                                                            type="button"
                                                            onClick={() => updateQuantity(item.id, item.cantidad + 1)}
                                                            className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                                                        >+</button>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Costo Unit.</label>
                                                    <div className="relative">
                                                        <span className="absolute left-2 top-1 text-xs text-gray-400">Bs. </span>
                                                        <input 
                                                            type="number" 
                                                            step="0.01" 
                                                            value={item.precio} 
                                                            onChange={(e) => updatePrice(item.id, e.target.value)} 
                                                            className="w-full pl-5 text-xs p-1 rounded border dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:ring-blue-500" 
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="mt-3 text-right">
                                                <span className="text-[10px] text-gray-500 uppercase mr-2">Subtotal:</span>
                                                <span className="text-sm font-bold text-blue-600 dark:text-blue-400">Bs. {(item.cantidad * item.precio).toFixed(2)}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="p-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 space-y-4">
                                    <div className="grid grid-cols-2 gap-2">
                                        <button 
                                            type="button"
                                            onClick={() => {
                                                setData(prev => ({ ...prev, metodo_pago: 'CONTADO', monto_pagado: total }));
                                            }}
                                            className={`py-2 px-3 rounded-md text-xs font-bold transition-all border ${data.metodo_pago === 'CONTADO' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-600'}`}
                                        >
                                            <i className="fas fa-money-bill-wave mr-2"></i> CONTADO
                                        </button>
                                        <button 
                                            type="button"
                                            onClick={() => {
                                                setData(prev => ({ ...prev, metodo_pago: 'CREDITO', monto_pagado: 0 }));
                                            }}
                                            className={`py-2 px-3 rounded-md text-xs font-bold transition-all border ${data.metodo_pago === 'CREDITO' ? 'bg-red-500 text-white border-red-500' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-600'}`}
                                        >
                                            <i className="fas fa-credit-card mr-2"></i> CRÉDITO
                                        </button>
                                    </div>

                                    {data.metodo_pago === 'CREDITO' && (
                                        <div className="animate-fade-in">
                                            <label className="text-[10px] font-bold text-gray-500 uppercase">Pago Inicial al Proveedor (Bs.)</label>
                                            <input 
                                                type="number" 
                                                step="0.01"
                                                value={data.monto_pagado}
                                                onChange={(e) => setData('monto_pagado', e.target.value)}
                                                className="w-full mt-1 text-sm rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                                placeholder="Ej: 100.00"
                                            />
                                            <div className="flex justify-between mt-2 text-[10px] font-bold uppercase">
                                                <span className="text-gray-500">Deuda Restante:</span>
                                                <span className="text-red-600">Bs. {(total - (parseFloat(data.monto_pagado) || 0)).toFixed(2)}</span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex justify-between font-bold text-xl dark:text-white pt-2">
                                        <span>Total:</span>
                                        <span className="text-blue-600 dark:text-blue-400">Bs. {total.toFixed(2)}</span>
                                    </div>
                                    <button 
                                        disabled={processing || cart.length === 0}
                                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition duration-150 disabled:opacity-50 shadow-lg shadow-blue-500/20"
                                    >
                                        {processing ? 'Registrando...' : 'Confirmar Ingreso Stock'}
                                    </button>
                                </div>
                            </form>
                        </div>

                    </div>
                </div>
            </div>

            {/* Modal Nuevo Proveedor */}
            <Modal show={showProviderModal} onClose={() => setShowProviderModal(false)}>
                <form onSubmit={handleCreateProvider} className="p-6">
                    <h2 className="text-lg font-bold dark:text-white border-b dark:border-gray-700 pb-2 mb-4">Registrar Nuevo Proveedor</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <InputLabel value="Razón Social / Nombre" />
                            <TextInput value={providerData.nombre} onChange={e => setProviderData('nombre', e.target.value)} className="w-full" required />
                            <InputError message={providerErrors.nombre} />
                        </div>
                        <div>
                            <InputLabel value="RUC" />
                            <TextInput value={providerData.ruc} onChange={e => setProviderData('ruc', e.target.value)} className="w-full" />
                            <InputError message={providerErrors.ruc} />
                        </div>
                        <div>
                            <InputLabel value="Teléfono" />
                            <TextInput value={providerData.telefono} onChange={e => setProviderData('telefono', e.target.value)} className="w-full" />
                        </div>
                        <div className="md:col-span-2">
                            <InputLabel value="Email" />
                            <TextInput type="email" value={providerData.email} onChange={e => setProviderData('email', e.target.value)} className="w-full" />
                        </div>
                        <div className="md:col-span-2">
                            <InputLabel value="Dirección" />
                            <TextInput value={providerData.direccion} onChange={e => setProviderData('direccion', e.target.value)} className="w-full" />
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end gap-3 border-t dark:border-gray-700 pt-4">
                        <SecondaryButton onClick={() => setShowProviderModal(false)}>Cancelar</SecondaryButton>
                        <PrimaryButton disabled={providerProcessing}>Guardar y Seleccionar</PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
