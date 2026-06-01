<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Cierre de Caja - {{ $fecha->format('d/m/Y') }}</title>
    <style>
        @page { margin: 0; }
        body { 
            font-family: 'Courier', 'monospace'; 
            font-size: 11px; 
            margin: 0; 
            padding: 10px;
            width: 72mm;
            color: #000;
        }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .bold { font-weight: bold; }
        
        .header { margin-bottom: 10px; line-height: 1.2; }
        .logo { font-size: 16px; font-weight: bold; margin-bottom: 2px; }
        
        .separator { border-top: 1px dashed #000; margin: 8px 0; }
        
        .info-section { margin-bottom: 8px; }
        .info-row { display: block; margin-bottom: 2px; }

        table { width: 100%; border-collapse: collapse; margin-top: 5px; }
        th { text-align: left; border-bottom: 1px solid #000; padding-bottom: 2px; font-size: 10px; }
        td { padding: 3px 0; vertical-align: top; }
        
        .totals-table { margin-top: 10px; width: 100%; }
        .totals-table td { padding: 1px 0; }
        
        .footer { margin-top: 15px; font-size: 9px; line-height: 1.2; }
    </style>
</head>
<body>
    <div class="header text-center">
        <div class="logo">AGROMARKET</div>
        <div>CIERRE DE CAJA</div>
    </div>

    <div class="separator"></div>

    <div class="info-section">
        <div class="info-row"><span class="bold">FECHA:</span> {{ $fecha->format('d/m/Y') }}</div>
        <div class="info-row"><span class="bold">USUARIO:</span> {{ $user->name }}</div>
    </div>

    <div class="separator"></div>

    <div class="text-center bold" style="margin-bottom: 5px;">RESUMEN DE COBROS</div>
    <table class="totals-table">
        <tr>
            <td>EFECTIVO (Contado):</td>
            <td class="text-right">Bs. {{ number_format($resumen['total_efectivo'], 2) }}</td>
        </tr>
        <tr>
            <td>QR / TRANSFERENCIA:</td>
            <td class="text-right">Bs. {{ number_format($resumen['total_qr'], 2) }}</td>
        </tr>
        <tr>
            <td>PAGOS INICIALES (Crédito):</td>
            <td class="text-right">Bs. {{ number_format($resumen['total_creditos'], 2) }}</td>
        </tr>
    </table>

    <div class="separator"></div>

    <table class="totals-table">
        <tr class="bold" style="font-size: 13px;">
            <td>TOTAL FÍSICO EN CAJA:</td>
            <td class="text-right">Bs. {{ number_format($en_caja, 2) }}</td>
        </tr>
        <tr>
            <td colspan="2" class="text-right" style="font-size: 9px;">(Efectivo + Pagos de Créditos)</td>
        </tr>
    </table>

    <div class="separator"></div>

    <div class="text-center bold" style="margin-bottom: 5px; margin-top: 10px;">DETALLE DE VENTAS DEL DÍA</div>
    <table>
        <thead>
            <tr>
                <th>COMP.</th>
                <th>MÉTODO</th>
                <th class="text-right">TOTAL</th>
            </tr>
        </thead>
        <tbody>
            @forelse($ventas as $venta)
            <tr>
                <td>{{ substr($venta->numero_comprobante, -6) }}</td>
                <td style="font-size: 9px;">
                    {{ substr($venta->metodo_pago, 0, 4) }}
                    {{ $venta->sub_metodo_pago ? '-'.substr($venta->sub_metodo_pago, 0, 2) : '' }}
                </td>
                <td class="text-right">Bs. {{ number_format($venta->total, 2) }}</td>
            </tr>
            @empty
            <tr>
                <td colspan="3" class="text-center">No hay ventas registradas hoy.</td>
            </tr>
            @endforelse
        </tbody>
    </table>

    <div class="separator"></div>
    <table class="totals-table">
        <tr class="bold">
            <td>TOTAL VENDIDO HOY:</td>
            <td class="text-right">Bs. {{ number_format($resumen['total_general'], 2) }}</td>
        </tr>
        <tr>
            <td>CANTIDAD DE VENTAS:</td>
            <td class="text-right">{{ $resumen['cantidad_ventas'] }}</td>
        </tr>
    </table>

    <div style="margin-top: 40px; text-align: center;">
        <div>_________________________</div>
        <div style="margin-top: 5px;">Firma del Responsable</div>
    </div>
</body>
</html>
