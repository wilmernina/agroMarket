<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Cotización - {{ $cotizacion->numero_cotizacion }}</title>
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
        <div>PROFORMA / COTIZACIÓN</div>
    </div>

    <div class="separator"></div>

    <div class="info-section">
        <div class="info-row"><span class="bold">NRO:</span> {{ $cotizacion->numero_cotizacion }}</div>
        <div class="info-row"><span class="bold">FECHA:</span> {{ $cotizacion->created_at->format('d/m/Y H:i') }}</div>
        <div class="info-row"><span class="bold">VÁLIDO HASTA:</span> {{ \Carbon\Carbon::parse($cotizacion->fecha_vencimiento)->format('d/m/Y') }}</div>
        <div class="info-row"><span class="bold">ASESOR:</span> {{ $cotizacion->user->name }}</div>
    </div>

    <div class="separator"></div>

    <div class="info-section">
        <div class="bold">CLIENTE:</div>
        <div>{{ $cotizacion->cliente->nombre }}</div>
        <div>Doc: {{ $cotizacion->cliente->numero_documento ?? 'S/N' }}</div>
    </div>

    <table>
        <thead>
            <tr>
                <th>DESCRIPCIÓN</th>
                <th class="text-center">CANT</th>
                <th class="text-right">TOTAL</th>
            </tr>
        </thead>
        <tbody>
            @foreach($cotizacion->detalles as $detalle)
            <tr>
                <td colspan="3">{{ $detalle->producto->nombre }}</td>
            </tr>
            <tr>
                <td>@ Bs. {{ number_format($detalle->precio, 2) }}</td>
                <td class="text-center">{{ $detalle->cantidad }}</td>
                <td class="text-right">Bs. {{ number_format($detalle->cantidad * $detalle->precio, 2) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="separator"></div>

    <table class="totals-table">
        <tr class="bold" style="font-size: 13px;">
            <td>TOTAL ESTIMADO:</td>
            <td class="text-right">Bs. {{ number_format($cotizacion->total, 2) }}</td>
        </tr>
    </table>

    <div class="separator"></div>

    <div class="footer text-center">
        <p class="bold">DOCUMENTO NO VÁLIDO COMO FACTURA</p>
        <p>Los precios están sujetos a cambios según disponibilidad de stock al momento de concretar la venta.</p>
        @if($cotizacion->observaciones)
            <p style="margin-top: 5px;">Nota: {{ $cotizacion->observaciones }}</p>
        @endif
    </div>
</body>
</html>
