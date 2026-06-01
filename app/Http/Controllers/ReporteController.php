<?php

namespace App\Http\Controllers;

use App\Models\Venta;
use App\Models\Compra;
use App\Models\Gasto;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Barryvdh\DomPDF\Facade\Pdf;

class ReporteController extends Controller
{
    public function cierreCajaPDF(Request $request)
    {
        $user = Auth::user();
        $fecha = Carbon::today();
        
        $query = Venta::with(['cliente'])
            ->whereDate('created_at', $fecha)
            ->where('estado', 'VALIDO');
            
        // Si no es admin, solo ve sus propias ventas
        if (strtoupper($user->role->nombre) !== 'ADMINISTRADOR') {
            $query->where('user_id', $user->id);
        }
        
        $ventas = $query->get();
        
        $resumen = [
            'total_efectivo' => $ventas->where('metodo_pago', 'CONTADO')->where('sub_metodo_pago', 'EFECTIVO')->sum('monto_pagado'),
            'total_qr' => $ventas->where('metodo_pago', 'CONTADO')->where('sub_metodo_pago', 'QR')->sum('total'), // qr paga exacto
            'total_creditos' => $ventas->where('metodo_pago', 'CREDITO')->sum('monto_pagado'), // Pagos iniciales de creditos
            'total_general' => $ventas->sum('total'),
            'cantidad_ventas' => $ventas->count(),
        ];
        
        // Sumar todo lo que debe haber en caja física
        $en_caja = $resumen['total_efectivo'] + $resumen['total_creditos'];
        
        $pdf = Pdf::loadView('pdf.cierre_caja', compact('user', 'fecha', 'ventas', 'resumen', 'en_caja'));
        
        // Ajustar altura dinámicamente: base 250 + (ventas * 15)
        $altura = 350 + ($ventas->count() * 20); 
        $pdf->setPaper([0, 0, 226.77, $altura]);
        
        return $pdf->stream('cierre-caja-' . $fecha->format('Y-m-d') . '.pdf');
    }

    public function index(Request $request)
    {
        $this->authorize('viewAny', \App\Models\Gasto::class); // Usamos Gasto como proxy o definimos una específica en AuthServiceProvider

        $fechaInicio = $request->fecha_inicio ? Carbon::parse($request->fecha_inicio)->startOfDay() : Carbon::now()->startOfMonth();
        $fechaFin = $request->fecha_fin ? Carbon::parse($request->fecha_fin)->endOfDay() : Carbon::now()->endOfDay();

        // Reporte de Ventas
        $ventas = Venta::with('cliente')
            ->whereBetween('created_at', [$fechaInicio, $fechaFin])
            ->where('estado', 'VALIDO')
            ->get();

        // Reporte de Compras
        $compras = Compra::with('proveedor')
            ->whereBetween('created_at', [$fechaInicio, $fechaFin])
            ->where('estado', 'VALIDO')
            ->get();

        // Reporte de Gastos
        $totalGastos = Gasto::whereBetween('fecha', [$fechaInicio->toDateString(), $fechaFin->toDateString()])
            ->sum('monto');

        // Resumen por Día para Gráfico en Reportes
        $ventasDiarias = Venta::select(
                DB::raw('DATE(created_at) as fecha'),
                DB::raw('SUM(total) as total')
            )
            ->whereBetween('created_at', [$fechaInicio, $fechaFin])
            ->where('estado', 'VALIDO')
            ->groupBy('fecha')
            ->orderBy('fecha')
            ->get();

        $gananciaBruta = $ventas->sum('total') - $compras->sum('total');

        return Inertia::render('Reportes/Index', [
            'ventas' => $ventas,
            'compras' => $compras,
            'ventasDiarias' => $ventasDiarias,
            'filtros' => [
                'fecha_inicio' => $fechaInicio->format('Y-m-d'),
                'fecha_fin' => $fechaFin->format('Y-m-d'),
            ],
            'resumen' => [
                'total_ventas' => $ventas->sum('total'),
                'total_compras' => $compras->sum('total'),
                'total_gastos' => $totalGastos,
                'ganancia_bruta' => $gananciaBruta,
                'ganancia_neta' => $gananciaBruta - $totalGastos,
                'cantidad_ventas' => $ventas->count(),
            ]
        ]);
    }

    public function exportarVentasCSV(Request $request)
    {
        $fechaInicio = $request->fecha_inicio ? Carbon::parse($request->fecha_inicio)->startOfDay() : Carbon::now()->startOfMonth();
        $fechaFin = $request->fecha_fin ? Carbon::parse($request->fecha_fin)->endOfDay() : Carbon::now()->endOfDay();

        $ventas = Venta::with(['cliente', 'user'])->whereBetween('created_at', [$fechaInicio, $fechaFin])->get();

        $filename = "reporte_ventas_" . date('Ymd_His') . ".csv";
        
        $headers = [
            "Content-type"        => "text/csv; charset=UTF-8",
            "Content-Disposition" => "attachment; filename=$filename",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        ];

        $columns = ['Comprobante', 'Fecha', 'Cliente', 'Doc. Cliente', 'Vendedor', 'Metodo Pago', 'Monto Pagado', 'Monto Pendiente', 'Total', 'Estado'];

        $callback = function() use($ventas, $columns) {
            $file = fopen('php://output', 'w');
            fputs($file, $bom =(chr(0xEF) . chr(0xBB) . chr(0xBF)));
            fputcsv($file, $columns, ';');

            foreach ($ventas as $venta) {
                $row = [
                    $venta->numero_comprobante,
                    $venta->created_at->format('Y-m-d H:i:s'),
                    $venta->cliente->nombre ?? 'Cliente General',
                    $venta->cliente->numero_documento ?? 'S/N',
                    $venta->user->name ?? 'N/A',
                    $venta->metodo_pago,
                    $venta->monto_pagado,
                    $venta->monto_pendiente,
                    $venta->total,
                    $venta->estado
                ];
                fputcsv($file, $row, ';');
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function exportarComprasCSV(Request $request)
    {
        $fechaInicio = $request->fecha_inicio ? Carbon::parse($request->fecha_inicio)->startOfDay() : Carbon::now()->startOfMonth();
        $fechaFin = $request->fecha_fin ? Carbon::parse($request->fecha_fin)->endOfDay() : Carbon::now()->endOfDay();

        $compras = Compra::with(['proveedor', 'user'])->whereBetween('created_at', [$fechaInicio, $fechaFin])->get();

        $filename = "reporte_compras_" . date('Ymd_His') . ".csv";
        
        $headers = [
            "Content-type"        => "text/csv; charset=UTF-8",
            "Content-Disposition" => "attachment; filename=$filename",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        ];

        $columns = ['Comprobante', 'Fecha', 'Proveedor', 'RUC', 'Usuario', 'Metodo Pago', 'Monto Pagado', 'Monto Pendiente', 'Total', 'Estado'];

        $callback = function() use($compras, $columns) {
            $file = fopen('php://output', 'w');
            fputs($file, $bom =(chr(0xEF) . chr(0xBB) . chr(0xBF)));
            fputcsv($file, $columns, ';');

            foreach ($compras as $compra) {
                $row = [
                    $compra->numero_comprobante,
                    $compra->created_at->format('Y-m-d H:i:s'),
                    $compra->proveedor->nombre ?? 'N/A',
                    $compra->proveedor->ruc ?? 'S/N',
                    $compra->user->name ?? 'N/A',
                    $compra->metodo_pago,
                    $compra->monto_pagado,
                    $compra->monto_pendiente,
                    $compra->total,
                    $compra->estado
                ];
                fputcsv($file, $row, ';');
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
