<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use App\Models\Producto;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $lowStockProducts = [];
        if ($request->user()) {
            // Obtener productos que alcanzaron o bajaron de su stock mínimo
            $lowStockProducts = Producto::whereColumn('stock', '<=', 'stock_minimo')
                ->where('estado', true)
                ->get(['id', 'nombre', 'stock', 'stock_minimo']);
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user(),
            ],
            'notificaciones' => [
                'low_stock' => $lowStockProducts,
            ],
            'flash' => [
                'message' => $request->session()->get('message'),
                'error' => $request->session()->get('error'),
                'last_venta_id' => $request->session()->get('last_venta_id'),
            ],
        ];
    }
}
