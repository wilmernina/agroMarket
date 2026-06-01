<?php

namespace App\Http\Controllers;

use App\Models\Venta;
use App\Models\Compra;
use App\Models\Producto;
use App\Models\Cliente;
use App\Models\DetalleVenta;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        // 1. Métricas rápidas (Boxes)
        $totalVentas = Venta::where('estado', 'VALIDO')->sum('total');
        $totalCompras = Compra::where('estado', 'VALIDO')->sum('total');
        $productosBajoStock = Producto::whereColumn('stock', '<=', 'stock_minimo')->count();
        $totalClientes = Cliente::count();

        // 2. Gráfico Ventas vs Compras (Últimos 6 meses)
        $statsVentas = Venta::select(
                DB::raw('SUM(total) as total'),
                DB::raw("DATE_FORMAT(created_at, '%M') as mes"),
                DB::raw('MONTH(created_at) as mes_num')
            )
            ->where('estado', 'VALIDO')
            ->groupBy('mes', 'mes_num')
            ->orderBy('mes_num')
            ->take(6)
            ->get();

        $statsCompras = Compra::select(
                DB::raw('SUM(total) as total'),
                DB::raw("DATE_FORMAT(created_at, '%M') as mes"),
                DB::raw('MONTH(created_at) as mes_num')
            )
            ->where('estado', 'VALIDO')
            ->groupBy('mes', 'mes_num')
            ->orderBy('mes_num')
            ->take(6)
            ->get();

        // 3. Top 5 Productos más vendidos
        $topProductos = DetalleVenta::select('productos.nombre', DB::raw('SUM(detalle_ventas.cantidad) as total_vendido'))
            ->join('productos', 'productos.id', '=', 'detalle_ventas.producto_id')
            ->join('ventas', 'ventas.id', '=', 'detalle_ventas.venta_id')
            ->where('ventas.estado', 'VALIDO')
            ->groupBy('productos.nombre', 'detalle_ventas.producto_id')
            ->orderBy('total_vendido', 'DESC')
            ->take(5)
            ->get();

        // 4. Dashboard Predictivo: Sugerencias de Reabastecimiento
        // Basado en productos cuya demanda en los últimos 30 días supera o iguala su stock actual.
        $productosSugeridos = DB::table('productos')
            ->join('detalle_ventas', 'productos.id', '=', 'detalle_ventas.producto_id')
            ->join('ventas', 'ventas.id', '=', 'detalle_ventas.venta_id')
            ->where('ventas.estado', 'VALIDO')
            ->where('ventas.created_at', '>=', now()->subDays(30))
            ->where('productos.estado', true)
            ->select('productos.id', 'productos.nombre', 'productos.stock', DB::raw('SUM(detalle_ventas.cantidad) as demanda_30_dias'))
            ->groupBy('productos.id', 'productos.nombre', 'productos.stock')
            ->havingRaw('productos.stock <= SUM(detalle_ventas.cantidad)')
            ->orderBy('demanda_30_dias', 'desc')
            ->take(5)
            ->get();

        return Inertia::render('Dashboard', [
            'metrics' => [
                'totalVentas' => number_format($totalVentas, 2),
                'totalCompras' => number_format($totalCompras, 2),
                'productosBajoStock' => $productosBajoStock,
                'totalClientes' => $totalClientes,
            ],
            'chartData' => [
                'ventas' => $statsVentas->count() > 0 ? $statsVentas : [],
                'compras' => $statsCompras->count() > 0 ? $statsCompras : [],
            ],
            'topProductos' => $topProductos->count() > 0 ? $topProductos : [],
            'productosSugeridos' => $productosSugeridos->count() > 0 ? $productosSugeridos : []
        ]);
    }
}
