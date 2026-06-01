<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Role;
use App\Models\Categoria;
use App\Models\Producto;
use App\Models\Cliente;
use App\Models\Proveedor;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Roles
        $admin = Role::create(['nombre' => 'Administrador', 'descripcion' => 'Acceso total']);
        $vendedor = Role::create(['nombre' => 'Vendedor', 'descripcion' => 'Acceso a POS ventas']);

        // 2. Usuario Inicial
        User::create([
            'name' => 'Admin Agromarket',
            'email' => 'admin@agromarket.com',
            'password' => Hash::make('password'),
            'role_id' => $admin->id,
        ]);

        // 3. Categorías
        $catFertilizantes = Categoria::create(['nombre' => 'Fertilizantes', 'descripcion' => 'Abonos y nutrición vegetal']);
        $catSemillas = Categoria::create(['nombre' => 'Semillas', 'descripcion' => 'Semillas certificadas']);
        $catHerramientas = Categoria::create(['nombre' => 'Herramientas', 'descripcion' => 'Maquinaria y herramientas manuales']);
        $catPesticidas = Categoria::create(['nombre' => 'Pesticidas', 'descripcion' => 'Control de plagas y malezas']);

        // 4. Productos
        $productos = [
            [
                'codigo' => 'PROD001',
                'nombre' => 'Urea 50kg',
                'precio_venta' => 120.00,
                'precio_compra' => 90.00,
                'stock' => 50,
                'categoria_id' => $catFertilizantes->id
            ],
            [
                'codigo' => 'PROD002',
                'nombre' => 'Semilla Maíz Híbrido 20kg',
                'precio_venta' => 450.00,
                'precio_compra' => 380.00,
                'stock' => 30,
                'categoria_id' => $catSemillas->id
            ],
            [
                'codigo' => 'PROD003',
                'nombre' => 'Mochila Pulverizadora 20L',
                'precio_venta' => 280.00,
                'precio_compra' => 210.00,
                'stock' => 15,
                'categoria_id' => $catHerramientas->id
            ],
            [
                'codigo' => 'PROD004',
                'nombre' => 'Glifosato 1L',
                'precio_venta' => 45.00,
                'precio_compra' => 32.00,
                'stock' => 100,
                'categoria_id' => $catPesticidas->id
            ],
            [
                'codigo' => 'PROD005',
                'nombre' => 'Pala de Acero Reforzada',
                'precio_venta' => 85.00,
                'precio_compra' => 60.00,
                'stock' => 25,
                'categoria_id' => $catHerramientas->id
            ],
            [
                'codigo' => 'PROD006',
                'nombre' => 'Nitrato de Amonio 50kg',
                'precio_venta' => 135.00,
                'precio_compra' => 105.00,
                'stock' => 40,
                'categoria_id' => $catFertilizantes->id
            ],
            [
                'codigo' => 'PROD007',
                'nombre' => 'Semilla Alfalfa 1kg',
                'precio_venta' => 75.00,
                'precio_compra' => 55.00,
                'stock' => 60,
                'categoria_id' => $catSemillas->id
            ],
            [
                'codigo' => 'PROD008',
                'nombre' => 'Tijera de Podar Profesional',
                'precio_venta' => 120.00,
                'precio_compra' => 85.00,
                'stock' => 20,
                'categoria_id' => $catHerramientas->id
            ],
            [
                'codigo' => 'PROD009',
                'nombre' => 'Insecticida Sistémico 500ml',
                'precio_venta' => 65.00,
                'precio_compra' => 48.00,
                'stock' => 45,
                'categoria_id' => $catPesticidas->id
            ],
            [
                'codigo' => 'PROD010',
                'nombre' => 'Rastrillo Metálico 14 Dientes',
                'precio_venta' => 55.00,
                'precio_compra' => 38.00,
                'stock' => 18,
                'categoria_id' => $catHerramientas->id
            ],
        ];

        foreach ($productos as $producto) {
            Producto::create($producto);
        }

        // 5. Clientes
        Cliente::create(['nombre' => 'Cliente General', 'numero_documento' => '00000000']);
        Cliente::create(['nombre' => 'Juan Pérez', 'numero_documento' => '12345678', 'telefono' => '987654321']);
        Cliente::create(['nombre' => 'Agropecuaria El Sol', 'numero_documento' => '20456789123', 'direccion' => 'Av. Agraria 123']);

        // 6. Proveedores
        Proveedor::create(['nombre' => 'Distribuidora Global', 'ruc' => '20123456789']);
        Proveedor::create(['nombre' => 'TecnoAgro S.A.', 'ruc' => '20987654321', 'telefono' => '01-4445556']);
    }
}
