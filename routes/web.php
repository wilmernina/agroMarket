<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProductoController;
use App\Http\Controllers\CategoriaController;
use App\Http\Controllers\ClienteController;
use App\Http\Controllers\ProveedorController;
use App\Http\Controllers\VentaController;
use App\Http\Controllers\CompraController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ReporteController;
use App\Http\Controllers\InventarioController;
use App\Http\Controllers\UnidadMedidaController;
use App\Http\Controllers\GastoController;
use App\Http\Controllers\CobranzaController;
use App\Http\Controllers\CuentasPagarController;
use App\Http\Controllers\CotizacionController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Módulo de Usuarios y Roles
    Route::resource('users', UserController::class)->except(['create', 'edit', 'show']);
    Route::resource('roles', RoleController::class)->except(['create', 'edit', 'show']);

    // Módulo de Productos
    Route::get('/productos', [ProductoController::class, 'index'])->name('productos.index');
    Route::post('/productos', [ProductoController::class, 'store'])->name('productos.store');
    Route::put('/productos/{producto}', [ProductoController::class, 'update'])->name('productos.update');
    Route::delete('/productos/{producto}', [ProductoController::class, 'destroy'])->name('productos.destroy');

    // Módulo de Categorías
    Route::get('/categorias', [CategoriaController::class, 'index'])->name('categorias.index');
    Route::post('/categorias', [CategoriaController::class, 'store'])->name('categorias.store');
    Route::put('/categorias/{categoria}', [CategoriaController::class, 'update'])->name('categorias.update');
    Route::delete('/categorias/{categoria}', [CategoriaController::class, 'destroy'])->name('categorias.destroy');

    // Módulo de Clientes
    Route::get('/clientes', [ClienteController::class, 'index'])->name('clientes.index');
    Route::post('/clientes', [ClienteController::class, 'store'])->name('clientes.store');
    Route::put('/clientes/{cliente}', [ClienteController::class, 'update'])->name('clientes.update');
    Route::delete('/clientes/{cliente}', [ClienteController::class, 'destroy'])->name('clientes.destroy');

    // Módulo de Proveedores
    Route::get('/proveedores', [ProveedorController::class, 'index'])->name('proveedores.index');
    Route::post('/proveedores', [ProveedorController::class, 'store'])->name('proveedores.store');
    Route::put('/proveedores/{proveedore}', [ProveedorController::class, 'update'])->name('proveedores.update');
    Route::delete('/proveedores/{proveedore}', [ProveedorController::class, 'destroy'])->name('proveedores.destroy');

    // Módulo de Ventas
    Route::get('/ventas', [VentaController::class, 'index'])->name('ventas.index');
    Route::get('/ventas/crear', [VentaController::class, 'create'])->name('ventas.create');
    Route::post('/ventas', [VentaController::class, 'store'])->name('ventas.store');
    Route::get('/ventas/{venta}', [VentaController::class, 'show'])->name('ventas.show');
    Route::get('/ventas/{venta}/pdf', [VentaController::class, 'downloadPDF'])->name('ventas.pdf');
    Route::delete('/ventas/{venta}', [VentaController::class, 'destroy'])->name('ventas.destroy');

    // Módulo de Cotizaciones
    Route::resource('cotizaciones', CotizacionController::class)->except(['edit', 'update']);
    Route::get('/cotizaciones/{cotizacion}/pdf', [CotizacionController::class, 'downloadPDF'])->name('cotizaciones.pdf');
    Route::post('/cotizaciones/{cotizacion}/convert', [CotizacionController::class, 'convertToSale'])->name('cotizaciones.convert');

    // Módulo de Compras
    Route::get('/compras', [CompraController::class, 'index'])->name('compras.index');
    Route::get('/compras/crear', [CompraController::class, 'create'])->name('compras.create');
    Route::post('/compras', [CompraController::class, 'store'])->name('compras.store');
    Route::get('/compras/{compra}', [CompraController::class, 'show'])->name('compras.show');
    Route::get('/compras/{compra}/pdf', [CompraController::class, 'downloadPDF'])->name('compras.pdf');
    Route::delete('/compras/{compra}', [CompraController::class, 'destroy'])->name('compras.destroy');

    // Módulo de Reportes
    Route::get('/reportes', [ReporteController::class, 'index'])->name('reportes.index');
    Route::get('/reportes/ventas/excel', [ReporteController::class, 'exportarVentasCSV'])->name('reportes.ventas.excel');
    Route::get('/reportes/compras/excel', [ReporteController::class, 'exportarComprasCSV'])->name('reportes.compras.excel');
    Route::get('/reportes/cierre-caja', [ReporteController::class, 'cierreCajaPDF'])->name('reportes.cierre-caja');

    // Módulo de Inventario (Kardex)
    Route::get('/inventario/kardex', [InventarioController::class, 'index'])->name('inventario.kardex');
    Route::post('/inventario/movimiento', [InventarioController::class, 'store'])->name('inventario.movimiento');

    // Módulo de Unidades de Medida
    Route::resource('unidades-medida', UnidadMedidaController::class)->except(['create', 'edit', 'show']);

    // Módulo de Finanzas (Gastos y Cobranzas)
    Route::resource('gastos', GastoController::class)->except(['create', 'edit', 'show']);
    Route::get('/cobranzas', [CobranzaController::class, 'index'])->name('cobranzas.index');
    Route::post('/cobranzas/{venta}/abono', [CobranzaController::class, 'registrarAbono'])->name('cobranzas.abono');
    Route::get('/cobranzas/{venta}/historial', [CobranzaController::class, 'historial'])->name('cobranzas.historial');

    Route::get('/cuentas-pagar', [CuentasPagarController::class, 'index'])->name('cuentas-pagar.index');
    Route::post('/cuentas-pagar/{compra}/abono', [CuentasPagarController::class, 'registrarAbono'])->name('cuentas-pagar.abono');
    // Backups
    Route::get('/backups', [\App\Http\Controllers\BackupController::class, 'index'])->name('backups.index');
    Route::post('/backups/settings', [\App\Http\Controllers\BackupController::class, 'updateSettings'])->name('backups.settings.update');
    Route::post('/backups/run', [\App\Http\Controllers\BackupController::class, 'createBackup'])->name('backups.run');
    Route::get('/backups/download/{filename}', [\App\Http\Controllers\BackupController::class, 'download'])->name('backups.download');
    Route::delete('/backups/{filename}', [\App\Http\Controllers\BackupController::class, 'destroy'])->name('backups.destroy');
});

require __DIR__.'/auth.php';
