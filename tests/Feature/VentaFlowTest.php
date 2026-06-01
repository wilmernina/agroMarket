<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Producto;
use App\Models\User;
use App\Models\Role;
use App\Models\Categoria;
use App\Models\Venta;
use App\Models\MovimientoInventario;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VentaFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_venta_reduces_stock_and_records_kardex()
    {
        // 1. Preparación del entorno
        $adminRole = Role::create(['nombre' => 'ADMINISTRADOR', 'descripcion' => 'Admin']);
        $user = User::factory()->create(['role_id' => $adminRole->id]);
        $cliente = Cliente::create(['nombre' => 'Test Cliente', 'numero_documento' => '12345678']);
        $categoria = Categoria::create(['nombre' => 'General']);
        
        $producto = Producto::create([
            'codigo' => 'PROD-01',
            'nombre' => 'Producto de Prueba',
            'precio_venta' => 100.00,
            'stock' => 50,
            'stock_minimo' => 5,
            'categoria_id' => $categoria->id,
            'estado' => true
        ]);

        $datosVenta = [
            'cliente_id' => $cliente->id,
            'metodo_pago' => 'CONTADO',
            'monto_pagado' => 200.00,
            'total' => 200.00,
            'detalles' => [
                [
                    'producto_id' => $producto->id,
                    'cantidad' => 2,
                    'precio' => 100.00
                ]
            ]
        ];

        // 2. Ejecución
        $response = $this->actingAs($user)
                         ->post(route('ventas.store'), $datosVenta);

        // 3. Verificaciones
        $response->assertRedirect(route('ventas.index'));
        
        // Verificar que el stock bajó (50 - 2 = 48)
        $this->assertEquals(48, $producto->fresh()->stock);

        // Verificar que se creó la venta
        $this->assertDatabaseHas('ventas', [
            'cliente_id' => $cliente->id,
            'total' => 200.00
        ]);

        // Verificar el movimiento en el Kardex
        $this->assertDatabaseHas('movimientos_inventario', [
            'producto_id' => $producto->id,
            'tipo' => 'SALIDA',
            'motivo' => 'VENTA',
            'cantidad' => 2,
            'stock_actual' => 48
        ]);
    }

    public function test_venta_fails_if_insufficient_stock()
    {
        $adminRole = Role::create(['nombre' => 'ADMINISTRADOR', 'descripcion' => 'Admin']);
        $user = User::factory()->create(['role_id' => $adminRole->id]);
        $cliente = Cliente::create(['nombre' => 'Test Cliente', 'numero_documento' => '12345678']);
        $categoria = Categoria::create(['nombre' => 'General']);
        
        $producto = Producto::create([
            'codigo' => 'PROD-02',
            'nombre' => 'Poco Stock',
            'precio_venta' => 100.00,
            'stock' => 1, // Solo 1 en stock
            'stock_minimo' => 0,
            'categoria_id' => $categoria->id,
            'estado' => true
        ]);

        $datosVenta = [
            'cliente_id' => $cliente->id,
            'metodo_pago' => 'CONTADO',
            'monto_pagado' => 200.00,
            'total' => 200.00,
            'detalles' => [
                [
                    'producto_id' => $producto->id,
                    'cantidad' => 5, // Pidiendo 5
                    'precio' => 100.00
                ]
            ]
        ];

        // Ejecución y verificación de redirección con error
        $response = $this->actingAs($user)
                         ->post(route('ventas.store'), $datosVenta);

        $response->assertSessionHasErrors(['error']);
        $this->assertEquals(1, $producto->fresh()->stock); // El stock no debe cambiar
    }
}
