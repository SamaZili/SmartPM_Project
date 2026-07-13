<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            $table->string('type')->nullable()->after('description');
            $table->string('complexity')->nullable()->after('type');
            $table->string('size')->nullable()->after('complexity');
            $table->integer('transactions')->default(0)->after('size');
            $table->integer('entities')->default(0)->after('transactions');
            $table->string('team_exp')->nullable()->after('entities');
            $table->string('manager_exp')->nullable()->after('team_exp');
        });
    }

    public function down(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            $table->dropColumn([
                'type', 'complexity', 'size',
                'transactions', 'entities',
                'team_exp', 'manager_exp',
            ]);
        });
    }
};