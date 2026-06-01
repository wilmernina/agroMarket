# AgroMarket CMS

Sistema integral de gestión para el sector agrícola.

## Características
- **Gestión de Inventario:** Control de stock, Kardex y movimientos.
- **Ventas y Compras:** Registro de transacciones con soporte para crédito y abonos.
- **Finanzas:** Control de gastos y cuentas por cobrar/pagar.
- **Reportes:** Análisis de rentabilidad y exportación a Excel.
- **Seguridad:** Sistema de auditoría y control de acceso por roles.

## Requisitos
- PHP 8.2+
- MySQL
- Node.js & NPM

## Instalación
1. Clonar el repositorio.
2. Ejecutar `composer install`.
3. Ejecutar `npm install`.
4. Configurar el archivo `.env`.
5. Ejecutar `php artisan migrate --seed`.
6. Compilar assets con `npm run build`.
