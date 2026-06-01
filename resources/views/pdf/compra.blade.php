<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Ticket Compra - {{ $compra->numero_comprobante }}</title>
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
        <div>ORDEN DE ABASTECIMIENTO</div>
    </div>

    <div class="separator"></div>

    <div class="info-section">
        <div class="info-row"><span class="bold">ORDEN:</span> {{ $compra->numero_comprobante }}</div>
        <div class="info-row"><span class="bold">FECHA:</span> {{ $compra->created_at->format('d/m/Y H:i') }}</div>
        <div class="info-row"><span class="bold">RESP.:</span> {{ $compra->user->name }}</div>
    </div>

    <div class="separator"></div>

    <div class="info-section">
        <div class="bold">PROVEEDOR:</div>
        <div>{{ $compra->proveedor->nombre }}</div>
        <div>RUC: {{ $compra->proveedor->ruc ?? 'S/N' }}</div>
    </div>

    <table>
        <thead>
            <tr>
                <th>DESCRIPCIÓN</th>
                <th class="text-center">CANT</th>
                <th class="text-right">COSTO</th>
            </tr>
        </thead>
        <tbody>
            @foreach($compra->detalles as $detalle)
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
            <td>TOTAL COMPRA:</td>
            <td class="text-right">Bs. {{ number_format($compra->total, 2) }}</td>
        </tr>
    </table>

    <div class="separator"></div>

    <div class="footer text-center">
        <p class="bold">COMPROBANTE DE ALMACÉN</p>
        <p>Documento de control interno para el ingreso de mercadería.</p>
    </div>
</body>
</html>
