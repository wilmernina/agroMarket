<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('auditorias', function (Blueprint $blueprint) {
            $blueprint->id();
            $blueprint->foreignId('user_id')->constrained('users');
            $blueprint->string('evento'); // 'CREADO', 'EDITADO', 'ANULADO', etc.
            $blueprint->string('auditable_type');
            $blueprint->unsignedBigInteger('auditable_id');
            $blueprint->json('datos_anteriores')->nullable();
            $blueprint->json('datos_nuevos')->nullable();
            $blueprint->string('ip_address')->nullable();
            $blueprint->string('user_agent')->nullable();
            $blueprint->timestamps();

            $blueprint->index(['auditable_type', 'auditable_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('auditorias');
    }
};
