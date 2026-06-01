import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import { Link, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

export default function AuthenticatedLayout({ header, children }) {
    const { auth, flash, errors: pageErrors, notificaciones } = usePage().props;
    const user = auth?.user || { name: 'Usuario' };
    
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [openMenus, setOpenMenus] = useState(['Principal']); // Por defecto abierto el principal
    const lowStockCount = notificaciones?.low_stock?.length || 0;

    const [darkMode, setDarkMode] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('theme') === 'dark';
        }
        return false;
    });

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [darkMode]);

    const toggleDarkMode = () => setDarkMode(!darkMode);
    
    const toggleMenu = (title) => {
        if (openMenus.includes(title)) {
            setOpenMenus(openMenus.filter(item => item !== title));
        } else {
            setOpenMenus([...openMenus, title]);
        }
    };

    useEffect(() => {
        if (flash?.message) {
            Swal.fire({
                icon: 'success',
                title: '¡Éxito!',
                text: flash.message,
                timer: 3000,
                showConfirmButton: false,
                toast: true,
                position: 'top-end',
                timerProgressBar: true,
            });
        }
        if (pageErrors?.error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: pageErrors.error,
            });
        }
    }, [flash, pageErrors]);

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

    const menuGroups = [
        {
            title: 'Principal',
            items: [
                { name: 'Dashboard', route: 'dashboard', icon: 'fas fa-tachometer-alt' },
                { name: 'Reportes', route: 'reportes.index', icon: 'fas fa-chart-line' },
            ]
        },
        {
            title: 'Ventas y Clientes',
            items: [
                { name: 'Nueva Venta (POS)', route: 'ventas.create', icon: 'fas fa-shopping-cart' },
                { name: 'Historial Ventas', route: 'ventas.index', icon: 'fas fa-history' },
                { name: 'Cotizaciones', route: 'cotizaciones.index', icon: 'fas fa-file-invoice' },
                { name: 'Clientes', route: 'clientes.index', icon: 'fas fa-users' },
            ]
        },
        {
            title: 'Compras y Proveedores',
            items: [
                { name: 'Nueva Compra', route: 'compras.create', icon: 'fas fa-cart-arrow-down' },
                { name: 'Historial Compras', route: 'compras.index', icon: 'fas fa-clipboard-list' },
                { name: 'Proveedores', route: 'proveedores.index', icon: 'fas fa-truck' },
            ]
        },
        {
            title: 'Inventario',
            items: [
                { name: 'Productos', route: 'productos.index', icon: 'fas fa-box' },
                { name: 'Categorías', route: 'categorias.index', icon: 'fas fa-tags' },
                { name: 'Unid. Medida', route: 'unidades-medida.index', icon: 'fas fa-balance-scale' },
                { name: 'Kardex', route: 'inventario.kardex', icon: 'fas fa-exchange-alt' },
            ]
        },
        {
            title: 'Finanzas',
            items: [
                { name: 'Cuentas por Cobrar', route: 'cobranzas.index', icon: 'fas fa-hand-holding-usd' },
                { name: 'Cuentas por Pagar', route: 'cuentas-pagar.index', icon: 'fas fa-file-invoice-dollar' },
                { name: 'Gastos Oper.', route: 'gastos.index', icon: 'fas fa-money-bill-wave' },
            ]
        },
        {
            title: 'Administración',
            items: [
                { name: 'Usuarios', route: 'users.index', icon: 'fas fa-users-cog' },
                { name: 'Roles', route: 'roles.index', icon: 'fas fa-user-tag' },
                { name: 'Respaldos', route: 'backups.index', icon: 'fas fa-cloud-download-alt' },
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex overflow-hidden text-gray-900 dark:text-gray-100 font-sans transition-colors duration-300">
            {/* Sidebar - Estilo AdminLTE */}
            <aside 
                className={`fixed inset-y-0 left-0 z-50 bg-[#343a40] text-white transition-all duration-300 ease-in-out shadow-lg transform lg:relative lg:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0 lg:w-20 overflow-hidden'
                }`}
            >
                {/* Brand Logo */}
                <div className="flex items-center justify-center h-16 border-b border-gray-700 px-4 shrink-0">
                    <Link href="/" className="flex items-center gap-2 overflow-hidden">
                        <ApplicationLogo className="block h-8 w-8 min-w-[32px] fill-current text-white" />
                        <span className={`text-xl font-bold tracking-wider transition-all duration-300 ${sidebarOpen ? 'opacity-100 inline' : 'lg:opacity-0 lg:hidden'}`}>
                            AGRO<span className="font-light">MARKET</span>
                        </span>
                    </Link>
                </div>

                {/* Sidebar Menu */}
                <nav className="mt-4 px-2 pb-20 overflow-y-auto h-[calc(100vh-64px)] scrollbar-thin">
                    {menuGroups.map((group, groupIdx) => {
                        const isOpen = openMenus.includes(group.title);
                        const isCurrentGroup = group.items.some(item => route().current(item.route));
                        
                        return (
                            <div key={groupIdx} className="mb-2">
                                <button
                                    onClick={() => toggleMenu(group.title)}
                                    className={`w-full flex items-center justify-between px-3 py-2 text-[10px] font-bold uppercase tracking-wider transition-all duration-300 rounded-md
                                        ${!sidebarOpen && 'lg:opacity-0 lg:h-0 lg:py-0 lg:overflow-hidden'}
                                        ${isCurrentGroup ? 'text-indigo-400' : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'}`}
                                >
                                    <span>{group.title}</span>
                                    <i className={`fas fa-chevron-Bs. {isOpen ? 'down' : 'right'} transition-transform duration-200`}></i>
                                </button>
                                
                                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen || !sidebarOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                                    {group.items.map((item) => (
                                        <Link
                                            key={item.name}
                                            href={route(item.route)}
                                            onClick={() => window.innerWidth < 1024 && setSidebarOpen(false)}
                                            className={`flex items-center gap-3 px-3 py-2.5 mt-1 rounded-md transition-all duration-200 group relative ${
                                                route().current(item.route) 
                                                ? 'bg-indigo-600 text-white shadow-md' 
                                                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                            }`}
                                        >
                                            <i className={`${item.icon} w-5 text-center text-lg`}></i>
                                            <span className={`font-medium text-sm transition-all duration-300 ${sidebarOpen ? 'opacity-100 inline' : 'lg:opacity-0 lg:hidden'}`}>
                                                {item.name}
                                            </span>
                                            {!sidebarOpen && (
                                                <div className="absolute left-full rounded-md px-2 py-1 ml-6 bg-indigo-600 text-white text-sm invisible opacity-20 -translate-x-3 transition-all group-hover:visible group-hover:opacity-100 group-hover:translate-x-0 z-50 whitespace-nowrap lg:block hidden shadow-xl border border-indigo-500/20">
                                                    {item.name}
                                                </div>
                                            )}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </nav>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                {/* Top Navbar */}
                <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 shadow-sm z-30 shrink-0">
                    <div className="flex items-center gap-2 md:gap-4">
                        <button 
                            onClick={toggleSidebar}
                            className="p-2 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none transition-colors"
                        >
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                        <h1 className="text-sm md:text-lg font-semibold text-gray-800 dark:text-white truncate max-w-[150px] sm:max-w-none">
                            AgroMarket CMS
                        </h1>
                    </div>

                    <div className="flex items-center gap-2 md:gap-4">
                        {/* Selector de Tema */}
                        <button 
                            onClick={toggleDarkMode}
                            className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none"
                            title={darkMode ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
                        >
                            <i className={`fas ${darkMode ? 'fa-sun text-yellow-400' : 'fa-moon text-indigo-600'} text-lg`}></i>
                        </button>

                        {/* Botón de Notificaciones */}
                        <div className="relative">
                            <button 
                                onClick={() => setShowNotifications(!showNotifications)}
                                className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none relative"
                                title="Notificaciones"
                            >
                                <i className="fas fa-bell text-lg"></i>
                                {lowStockCount > 0 && (
                                    <span className="absolute top-1 right-1 flex h-4 w-4">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[9px] font-bold text-white items-center justify-center">
                                            {lowStockCount}
                                        </span>
                                    </span>
                                )}
                            </button>

                            {/* Dropdown de Notificaciones */}
                            {showNotifications && (
                                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-50 border border-gray-200 dark:border-gray-700">
                                    <div className="px-4 py-2 border-b dark:border-gray-700">
                                        <h3 className="text-sm font-bold dark:text-white uppercase">Alertas de Stock</h3>
                                    </div>
                                    <div className="max-h-64 overflow-y-auto">
                                        {lowStockCount > 0 ? (
                                            notificaciones.low_stock.map((prod) => (
                                                <div key={prod.id} className="px-4 py-3 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                                    <p className="text-sm font-bold dark:text-white truncate">{prod.nombre}</p>
                                                    <div className="flex justify-between items-center mt-1">
                                                        <span className="text-xs text-red-500 font-bold">Stock: {prod.stock}</span>
                                                        <span className="text-xs text-gray-500">Mínimo: {prod.stock_minimo}</span>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="px-4 py-6 text-center text-sm text-gray-500">
                                                <i className="fas fa-check-circle text-green-500 text-3xl mb-2 block"></i>
                                                No hay alertas de stock bajo
                                            </div>
                                        )}
                                    </div>
                                    <div className="px-4 py-2 border-t dark:border-gray-700 text-center">
                                        <Link href={route('productos.index')} className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
                                            Ir a Productos
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>

                        <Dropdown>
                            <Dropdown.Trigger>
                                <button className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition p-1 rounded-md">
                                    <img 
                                        src={`https://ui-avatars.com/api/?name=${user.name}&background=4f46e5&color=fff`} 
                                        className="h-8 w-8 rounded-full border-2 border-indigo-100 dark:border-indigo-900/50 shadow-sm"
                                        alt="Avatar"
                                    />
                                    <span className="hidden md:inline">{user.name}</span>
                                    <i className="fas fa-chevron-down text-[10px] ml-1 opacity-50"></i>
                                </button>
                            </Dropdown.Trigger>
                            <Dropdown.Content>
                                <div className="px-4 py-2 border-b dark:border-gray-600 md:hidden">
                                    <p className="text-xs text-gray-500">Conectado como:</p>
                                    <p className="text-sm font-bold truncate dark:text-white">{user.name}</p>
                                </div>
                                <Dropdown.Link href={route('profile.edit')}>
                                    <i className="fas fa-user-circle mr-2"></i> Mi Perfil
                                </Dropdown.Link>
                                <Dropdown.Link href={route('logout')} method="post" as="button">
                                    <i className="fas fa-sign-out-alt mr-2 text-red-500"></i> Cerrar Sesión
                                </Dropdown.Link>
                            </Dropdown.Content>
                        </Dropdown>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto bg-gray-100 dark:bg-gray-900 p-3 md:p-6 transition-colors duration-300">
                    {header && (
                        <div className="mb-4 md:mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b dark:border-gray-700 pb-3">
                            <div>
                                <h2 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-white leading-tight uppercase tracking-tight">
                                    {typeof header === 'string' ? header : header.props.children}
                                </h2>
                                <div className="text-[10px] md:text-xs text-gray-500 uppercase tracking-widest mt-0.5">
                                    AgroMarket / <span className="text-indigo-600 dark:text-indigo-400 font-bold">{typeof header === 'string' ? header : header.props.children}</span>
                                </div>
                            </div>
                        </div>
                    )}
                    <div className="animate-fade-in pb-10">
                        {children}
                    </div>
                </main>

                {/* Footer */}
                <footer className="h-10 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between px-6 text-[10px] md:text-xs text-gray-600 dark:text-gray-400 transition-colors duration-300">
                    <div>© 2026 <span className="text-indigo-600 font-semibold">AgroMarket</span>.</div>
                    <div className="hidden sm:block italic opacity-75 uppercase tracking-tighter">Gestión Eficiente para el Campo</div>
                </footer>
            </div>
            
            {/* Overlay para móviles */}
            {sidebarOpen && (
                <div 
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 lg:hidden transition-all duration-300"
                ></div>
            )}
        </div>
    );
}
