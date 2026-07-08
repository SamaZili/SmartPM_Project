<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->onDelete('cascade');
            $table->string('name', 100);
            $table->text('description')->nullable();
            $table->string('type', 50)->nullable();
            $table->string('complexity', 50)->nullable();
            $table->integer('size')->nullable();
            $table->enum('status', ['a_faire', 'en_cours', 'terminee'])->default('a_faire');
            
            // ⭐ VARIABLES DESHARNAIS (pour l'IA)
            $table->integer('transactions')->nullable();
            $table->integer('entities')->nullable();
            $table->integer('team_exp')->nullable();
            $table->integer('manager_exp')->nullable();
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};