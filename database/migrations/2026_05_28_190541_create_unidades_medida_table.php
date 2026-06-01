<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('unidades_medida', function (Blueprint $table) {
            $table->id();
            $table->string('nombre'); // Kilogramos, Unidades, Jabas, Litros
            $table->string('abreviatura', 10); // kg, und, jab, L
            $table->timestamps();
        });

        // Añadir la columna a productos
        Schema::table('productos', function (Blueprint $table) {
            $table->foreignId('unidad_medida_id')->nullable()->constrained('unidades_medida')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('productos', function (Blueprint $table) {
            $table->dropForeign(['unidad_medida_id']);
            $table->dropColumn('unidad_medida_id');
        });
        Schema::dropIfExists('unidades_medida');
    }
};
