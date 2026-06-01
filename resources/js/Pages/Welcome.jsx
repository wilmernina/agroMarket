import { Head, Link } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';

export default function Welcome({ auth }) {
    return (
        <>
            <Head title="Bienvenido a AgroMarket" />
            <div className="relative min-h-screen bg-gray-50 dark:bg-gray-950 font-sans selection:bg-green-500 selection:text-white">
                {/* Background Decor */}
                <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-green-200/20 rounded-full blur-3xl dark:bg-green-900/10"></div>
                <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl dark:bg-indigo-900/10"></div>

                <div className="relative flex flex-col items-center justify-center min-h-screen px-6 py-12">
                    <div className="w-full max-w-4xl">
                        <header className="flex flex-col items-center mb-16">
                            <ApplicationLogo className="h-28 w-28 text-green-600 mb-6 drop-shadow-xl" />
                            <h1 className="text-5xl md:text-7xl font-black text-green-900 dark:text-green-500 tracking-tighter uppercase text-center">
                                AGRO<span className="font-light">MARKET</span>
                            </h1>
                            <p className="mt-4 text-sm md:text-base font-bold text-green-700 dark:text-green-400 uppercase tracking-[0.3em] text-center">
                                Sistema de Gestión para el Sector Agrícola
                            </p>
                        </header>

                        <main className="flex flex-col items-center">
                            <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-8 md:p-12 border border-green-50 dark:border-gray-800 w-full max-w-2xl backdrop-blur-sm">
                                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 text-center">
                                    Control total de tu negocio agrícola
                                </h2>
                                <p className="text-gray-600 dark:text-gray-400 mb-10 text-center leading-relaxed">
                                    Gestiona ventas, compras, inventario y finanzas en un solo lugar. 
                                    Diseñado para optimizar la eficiencia y el crecimiento de tu mercado.
                                </p>

                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    {auth?.user ? (
                                        <Link
                                            href={route('dashboard')}
                                            className="inline-flex items-center justify-center px-8 py-4 bg-green-600 text-white rounded-xl font-bold uppercase tracking-wider hover:bg-green-700 transition-all shadow-lg shadow-green-200 dark:shadow-none"
                                        >
                                            Ir al Panel de Control
                                        </Link>
                                    ) : (
                                        <>
                                            <Link
                                                href={route('login')}
                                                className="inline-flex items-center justify-center px-8 py-4 bg-green-600 text-white rounded-xl font-bold uppercase tracking-wider hover:bg-green-700 transition-all shadow-lg shadow-green-200 dark:shadow-none"
                                            >
                                                Iniciar Sesión
                                            </Link>
                                            <Link
                                                href={route('register')}
                                                className="inline-flex items-center justify-center px-8 py-4 bg-white dark:bg-gray-800 text-green-700 dark:text-green-400 border-2 border-green-600 dark:border-green-800 rounded-xl font-bold uppercase tracking-wider hover:bg-green-50 dark:hover:bg-gray-700 transition-all"
                                            >
                                                Registrarse
                                            </Link>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
                                {[
                                    { icon: 'fa-box', title: 'Inventario', desc: 'Control preciso de stock y movimientos.' },
                                    { icon: 'fa-shopping-cart', title: 'Ventas', desc: 'Punto de venta rápido y eficiente.' },
                                    { icon: 'fa-chart-line', title: 'Reportes', desc: 'Análisis detallado de tu rentabilidad.' }
                                ].map((feature, idx) => (
                                    <div key={idx} className="flex flex-col items-center p-6 bg-white/50 dark:bg-gray-900/50 rounded-2xl border border-white dark:border-gray-800 text-center">
                                        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
                                            <i className={`fas ${feature.icon} text-green-600 dark:text-green-500`}></i>
                                        </div>
                                        <h3 className="font-bold text-gray-800 dark:text-white uppercase text-sm tracking-widest">{feature.title}</h3>
                                        <p className="text-xs text-gray-500 mt-2">{feature.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </main>

                        <footer className="mt-20 text-center text-xs text-gray-400 dark:text-gray-600 uppercase tracking-widest">
                            © 2026 AgroMarket CMS • Gestión Eficiente para el Campo
                        </footer>
                    </div>
                </div>
            </div>
        </>
    );
}
