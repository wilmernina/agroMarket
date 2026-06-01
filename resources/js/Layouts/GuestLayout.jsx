import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col items-center bg-gradient-to-br from-green-50 to-green-100 pt-6 sm:justify-center sm:pt-0 dark:from-gray-900 dark:to-gray-800 font-sans">
            <div className="mb-6 flex flex-col items-center">
                <Link href="/">
                    <ApplicationLogo className="h-24 w-24 text-green-600 drop-shadow-lg" />
                </Link>
                <h2 className="mt-4 text-3xl font-black text-green-800 dark:text-green-500 tracking-tighter uppercase">
                    AGRO<span className="font-light">MARKET</span>
                </h2>
                <p className="text-xs font-bold text-green-600 dark:text-green-400 uppercase tracking-widest mt-1">
                    Gestión Eficiente para el Campo
                </p>
            </div>

            <div className="w-full overflow-hidden bg-white/80 backdrop-blur-sm px-8 py-10 shadow-2xl sm:max-w-md sm:rounded-2xl dark:bg-gray-800/90 border border-green-100 dark:border-gray-700">
                {children}
            </div>
            
            <div className="mt-8 text-center text-xs text-green-700/60 dark:text-gray-500 font-medium">
                © 2026 AgroMarket CMS. Todos los derechos reservados.
            </div>
        </div>
    );
}
