import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

const appName = window.document.getElementsByTagName('title')[0]?.innerText || 'AgroMarket';

// Capturar errores críticos para diagnóstico
window.addEventListener('error', (event) => {
    document.body.innerHTML = `
        <div style="padding: 20px; color: red; font-family: sans-serif;">
            <h2>Error de Carga:</h2>
            <pre>Bs. {event.message}</pre>
            <p>Archivo: ${event.filename}</p>
        </div>
    `;
});

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => {
        const pages = import.meta.glob('./Pages/**/*.jsx', { eager: true });
        const page = pages[`./Pages/${name}.jsx`];
        if (!page) {
            throw new Error(`Página [${name}] no encontrada en el catálogo.`);
        }
        // Retornar el componente por defecto (importante para eager loading)
        return page.default;
    },
    setup({ el, App, props }) {
        const root = createRoot(el);
        root.render(<App {...props} />);
    },
    progress: {
        color: '#4f46e5',
    },
});
