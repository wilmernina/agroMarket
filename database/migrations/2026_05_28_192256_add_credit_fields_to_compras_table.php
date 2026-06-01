<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('compras', function (Blueprint $table) {
            $table->enum('metodo_pago', ['CONTADO', 'CREDITO'])->default('CONTADO')->after('total');
            $table->decimal('monto_pagado', 10, 2)->default(0)->after('metodo_pago');
            $table->decimal('monto_pendiente', 10, 2)->default(0)->after('monto_pagado');
        });

        Schema::create('abonos_compras', function (Blueprint $table) {
            $table->id();
            $table->foreignId('compra_id')->constrained('compras')->onDelete('cascade');
            $table->decimal('monto', 10, 2);
            $table->date('fecha');
            $table->string('metodo')->default('EFECTIVO');
            $table->foreignId('user_id')->constrained('users');
            $table->text('notas')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('abonos_compras');
        Schema::table('compras', function (Blueprint $table) {
            $table->dropColumn(['metodo_pago', 'monto_pagado', 'monto_pendiente']);
        });
    }
};
