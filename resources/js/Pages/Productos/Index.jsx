import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import Modal from '@/Components/Modal';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import SecondaryButton from '@/Components/SecondaryButton';
import Swal from 'sweetalert2';
import JsBarcode from 'jsbarcode';

export default function Index({ auth, productos, categorias, unidades }) {
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        codigo: '',
        nombre: '',
        descripcion: '',
        precio_venta: '',
        precio_mayoreo: '',
        cantidad_mayoreo: '',
        precio_compra: '',
        stock: '',
        stock_minimo: '5',
        categoria_id: '',
        unidad_medida_id: ''
    });

    const openModal = (producto = null) => {
        setEditingProduct(producto);
        if (producto) {
            setData({
                codigo: producto.codigo || '',
                nombre: producto.nombre || '',
                descripcion: producto.descripcion || '',
                precio_venta: producto.precio_venta || '',
                precio_mayoreo: producto.precio_mayoreo || '',
                cantidad_mayoreo: producto.cantidad_mayoreo || '',
                precio_compra: producto.precio_compra || '',
                stock: producto.stock || '',
                stock_minimo: producto.stock_minimo || '5',
                categoria_id: producto.categoria_id || '',
                unidad_medida_id: producto.unidad_medida_id || ''
            });
        } else {
            reset();
        }
        clearErrors();
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        reset();
    };

    const submit = (e) => {
        e.preventDefault();
        if (editingProduct) {
            put(route('productos.update', editingProduct.id), {
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('productos.store'), {
                onSuccess: () => closeModal(),
            });
        }
    };

    const deleteProducto = (id) => {
        Swal.fire({
            title: '¿Estás seguro?',
            text: "¡No podrás revertir esto!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#4f46e5',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('productos.destroy', id));
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth?.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Gestión de Productos</h2>}
        >
            <Head title="Productos" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900 dark:text-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-medium">Lista de Productos</h3>
                                <PrimaryButton onClick={() => openModal()}>
                                    <i className="fas fa-plus mr-2"></i> Nuevo Producto
                                </PrimaryButton>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Código</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Nombre</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Categoría</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Precio Venta</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Stock</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {productos.data.map((producto) => (
                                            <tr key={producto.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{producto.codigo || 'S/N'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{producto.nombre}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{producto.categoria?.nombre}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">Bs. {producto.precio_venta}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${producto.stock > producto.stock_minimo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                        {producto.stock} {producto.unidad_medida?.abreviatura}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <button 
                                                        onClick={() => openModal(producto)}
                                                        className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 mr-3"
                                                    >
                                                        <i className="fas fa-edit"></i> Editar
                                                    </button>
                                                    <button 
                                                        onClick={() => deleteProducto(producto.id)}
                                                        className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                                                    >
                                                        <i className="fas fa-trash"></i> Eliminar
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            
                            <div className="mt-4 flex justify-center">
                                {productos.links.map((link, index) => (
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

            {/* Modal para Crear/Editar */}
            <Modal show={showModal} onClose={closeModal}>
                <form onSubmit={submit} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                        {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
                    </h2>

                    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="codigo" value="Código de Barras" />
                            <div className="flex gap-2">
                                <TextInput
                                    id="codigo"
                                    type="text"
                                    name="codigo"
                                    value={data.codigo}
                                    className="mt-1 block w-full"
                                    placeholder="Escanea o escribe..."
                                    onChange={(e) => setData('codigo', e.target.value)}
                                />
                                {data.codigo && (
                                    <button 
                                        type="button"
                                        onClick={() => setData('codigo', '')}
                                        className="mt-1 px-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-md hover:bg-red-200 transition-colors"
                                        title="Borrar Código"
                                    >
                                        <i className="fas fa-times"></i>
                                    </button>
                                )}
                                <button 
                                    type="button"
                                    onClick={() => setData('codigo', Math.floor(Math.random() * 9000000000) + 1000000000 + '')}
                                    className="mt-1 px-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-300 transition-colors"
                                    title="Generar Código Aleatorio"
                                >
                                    <i className="fas fa-random"></i>
                                </button>

                            </div>
                            <InputError message={errors.codigo} className="mt-2" />
                            
                            {/* Previsualización del Código de Barras */}
                            {data.codigo && (
                                <div className="mt-2 p-2 bg-white rounded-md flex justify-center border">
                                    <svg 
                                        ref={(node) => {
                                            if (node && data.codigo) {
                                                try {
                                                    JsBarcode(node, data.codigo, {
                                                        format: "CODE128",
                                                        width: 1.5,
                                                        height: 40,
                                                        displayValue: true,
                                                        fontSize: 12,
                                                        margin: 5
                                                    });
                                                } catch (e) {
                                                    // Ignore invalid barcode strings
                                                }
                                            }
                                        }}
                                    ></svg>
                                </div>
                            )}
                        </div>

                        <div>
                            <InputLabel htmlFor="nombre" value="Nombre" />
                            <TextInput
                                id="nombre"
                                type="text"
                                name="nombre"
                                value={data.nombre}
                                className="mt-1 block w-full"
                                required
                                onChange={(e) => setData('nombre', e.target.value)}
                            />
                            <InputError message={errors.nombre} className="mt-2" />
                        </div>

                        <div className="md:col-span-2">
                            <InputLabel htmlFor="descripcion" value="Descripción" />
                            <textarea
                                id="descripcion"
                                name="descripcion"
                                value={data.descripcion}
                                className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"
                                onChange={(e) => setData('descripcion', e.target.value)}
                            />
                            <InputError message={errors.descripcion} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="categoria_id" value="Categoría" />
                            <select
                                id="categoria_id"
                                name="categoria_id"
                                value={data.categoria_id}
                                className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"
                                required
                                onChange={(e) => setData('categoria_id', e.target.value)}
                            >
                                <option value="">Seleccione una categoría</option>
                                {categorias.map((cat) => (
                                    <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                                ))}
                            </select>
                            <InputError message={errors.categoria_id} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="unidad_medida_id" value="Unidad de Medida" />
                            <select
                                id="unidad_medida_id"
                                name="unidad_medida_id"
                                value={data.unidad_medida_id}
                                className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"
                                onChange={(e) => setData('unidad_medida_id', e.target.value)}
                            >
                                <option value="">Seleccione unidad</option>
                                {unidades.map((uni) => (
                                    <option key={uni.id} value={uni.id}>{uni.nombre} ({uni.abreviatura})</option>
                                ))}
                            </select>
                            <InputError message={errors.unidad_medida_id} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="precio_compra" value="Precio Compra" />
                            <TextInput
                                id="precio_compra"
                                type="number"
                                step="0.01"
                                name="precio_compra"
                                value={data.precio_compra}
                                className="mt-1 block w-full"
                                onChange={(e) => setData('precio_compra', e.target.value)}
                            />
                            <InputError message={errors.precio_compra} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="precio_venta" value="Precio Venta (Minorista)" />
                            <TextInput
                                id="precio_venta"
                                type="number"
                                step="0.01"
                                name="precio_venta"
                                value={data.precio_venta}
                                className="mt-1 block w-full border-green-300 focus:border-green-500"
                                required
                                onChange={(e) => setData('precio_venta', e.target.value)}
                            />
                            <InputError message={errors.precio_venta} className="mt-2" />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <InputLabel htmlFor="precio_mayoreo" value="Precio Mayoreo" />
                                <TextInput
                                    id="precio_mayoreo"
                                    type="number"
                                    step="0.01"
                                    name="precio_mayoreo"
                                    value={data.precio_mayoreo}
                                    className="mt-1 block w-full border-blue-300 focus:border-blue-500"
                                    onChange={(e) => setData('precio_mayoreo', e.target.value)}
                                />
                            </div>
                            <div>
                                <InputLabel htmlFor="cantidad_mayoreo" value="Desde Cantidad" />
                                <TextInput
                                    id="cantidad_mayoreo"
                                    type="number"
                                    name="cantidad_mayoreo"
                                    value={data.cantidad_mayoreo}
                                    className="mt-1 block w-full border-blue-300 focus:border-blue-500"
                                    placeholder="Ej: 12"
                                    onChange={(e) => setData('cantidad_mayoreo', e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="stock" value="Stock Actual" />
                            <TextInput
                                id="stock"
                                type="number"
                                name="stock"
                                value={data.stock}
                                className="mt-1 block w-full"
                                required
                                onChange={(e) => setData('stock', e.target.value)}
                            />
                            <InputError message={errors.stock} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="stock_minimo" value="Stock Mínimo" />
                            <TextInput
                                id="stock_minimo"
                                type="number"
                                name="stock_minimo"
                                value={data.stock_minimo}
                                className="mt-1 block w-full"
                                required
                                onChange={(e) => setData('stock_minimo', e.target.value)}
                            />
                            <InputError message={errors.stock_minimo} className="mt-2" />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={closeModal}>Cancelar</SecondaryButton>
                        <PrimaryButton className="ml-3" disabled={processing}>
                            {editingProduct ? 'Actualizar' : 'Crear'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
