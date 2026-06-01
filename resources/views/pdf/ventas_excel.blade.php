<table>
    <thead>
    <tr>
        <th>Comprobante</th>
        <th>Fecha</th>
        <th>Cliente</th>
        <th>Vendedor</th>
        <th>Metodo Pago</th>
        <th>Total</th>
        <th>Estado</th>
    </tr>
    </thead>
    <tbody>
    @foreach($ventas as $venta)
        <tr>
            <td>{{ $venta->numero_comprobante }}</td>
            <td>{{ $venta->created_at }}</td>
            <td>{{ $venta->cliente->nombre ?? 'N/A' }}</td>
            <td>{{ $venta->user->name ?? 'N/A' }}</td>
            <td>{{ $venta->metodo_pago }}</td>
            <td>{{ number_format($venta->total, 2) }}</td>
            <td>{{ $venta->estado }}</td>
        </tr>
    @endforeach
    </tbody>
</table>
