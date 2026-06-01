<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Ticket - {{ $venta->numero_comprobante }}</title>
    <style>
        @page { margin: 0; }
        body { 
            font-family: 'Courier', 'monospace'; 
            font-size: 11px; 
            margin: 0; 
            padding: 10px;
            width: 72mm; /* Estándar para papel de 80mm quitando márgenes */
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
        <div>RUC: 20123456789</div>
        <div>Av. Agraria 456 - Local Central</div>
        <div>Tel: 987-654-321</div>
    </div>

    <div class="separator"></div>

    <div class="info-section">
        <div class="info-row"><span class="bold">TICKET:</span> {{ $venta->numero_comprobante }}</div>
        <div class="info-row"><span class="bold">FECHA:</span> {{ $venta->created_at->format('d/m/Y H:i') }}</div>
        <div class="info-row"><span class="bold">CAJERO:</span> {{ $venta->user->name }}</div>
    </div>

    <div class="separator"></div>

    <div class="info-section">
        <div class="bold">CLIENTE:</div>
        <div>{{ $venta->cliente->nombre }}</div>
        <div>Doc: {{ $venta->cliente->numero_documento ?? 'S/N' }}</div>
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
            @foreach($venta->detalles as $detalle)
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
            <td>TOTAL:</td>
            <td class="text-right">Bs. {{ number_format($venta->total, 2) }}</td>
        </tr>
    </table>

    <div class="separator"></div>
    
    <table class="totals-table">
        <tr>
            <td>FORMA DE PAGO:</td>
            <td class="text-right">{{ $venta->metodo_pago }} {{ $venta->sub_metodo_pago ? '- ' . $venta->sub_metodo_pago : '' }}</td>
        </tr>
        @if($venta->metodo_pago === 'CONTADO' && $venta->sub_metodo_pago === 'EFECTIVO' && $venta->monto_pagado > $venta->total)
        <tr>
            <td>RECIBIDO:</td>
            <td class="text-right">Bs. {{ number_format($venta->monto_pagado, 2) }}</td>
        </tr>
        <tr>
            <td>CAMBIO:</td>
            <td class="text-right">Bs. {{ number_format($venta->monto_pagado - $venta->total, 2) }}</td>
        </tr>
        @endif
        @if($venta->metodo_pago === 'CREDITO')
        <tr>
            <td>ENTREGA INICIAL:</td>
            <td class="text-right">Bs. {{ number_format($venta->monto_pagado, 2) }}</td>
        </tr>
        <tr>
            <td>SALDO PENDIENTE:</td>
            <td class="text-right">Bs. {{ number_format($venta->total - $venta->monto_pagado, 2) }}</td>
        </tr>
        @endif
    </table>

    <div class="separator"></div>

    <div class="footer text-center">
        <p class="bold">¡GRACIAS POR SU COMPRA!</p>
        <p>Representación impresa de la factura electrónica. Visite nuestra web para descargar su XML.</p>
    </div>
</body>
</html>
