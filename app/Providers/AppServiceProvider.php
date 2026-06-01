<?php

namespace App\Providers;

use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        \Illuminate\Database\Eloquent\Relations\Relation::morphMap([
            'venta' => \App\Models\Venta::class,
            'compra' => \App\Models\Compra::class,
            'producto' => \App\Models\Producto::class,
            'cliente' => \App\Models\Cliente::class,
            'proveedor' => \App\Models\Proveedor::class,
            'cotizacion' => \App\Models\Cotizacion::class,
        ]);
    }
}
