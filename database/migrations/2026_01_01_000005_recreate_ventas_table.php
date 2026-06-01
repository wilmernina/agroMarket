<?php

declare(strict_types=1);

// filepath: database/migrations/2026_01_01_000005_recreate_ventas_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Eliminamos la migración previa si existiera para unificar criterios
        Schema::dropIfExists('detalle_ventas');
        Schema::dropIfExists('ventas');

        Schema::create('ventas', function (Blueprint $table) {
            $table->id();
            $table->string('numero_comprobante')->unique();
            $table->foreignId('user_id')->constrained()->onDelete('cascade'); // Vendedor
            $table->foreignId('cliente_id')->constrained()->onDelete('cascade');
            $table->decimal('impuesto', 10, 2);
            $table->decimal('total', 10, 2);
            $table->enum('estado', ['VALIDO', 'ANULADO'])->default('VALIDO');
            $table->timestamps();
        });

        Schema::create('detalle_ventas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('venta_id')->constrained('ventas')->onDelete('cascade');
            $table->foreignId('producto_id')->constrained('productos')->onDelete('cascade');
            $table->integer('cantidad');
            $table->decimal('precio', 10, 2);
            $table->decimal('descuento', 10, 2)->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('detalle_ventas');
        Schema::dropIfExists('ventas');
    }
};
