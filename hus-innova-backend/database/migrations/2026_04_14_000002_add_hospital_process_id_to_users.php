<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('hospital_process_id')
                  ->nullable()
                  ->after('department_id')
                  ->constrained('hospital_processes')
                  ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeignIdFor(\App\Models\HospitalProcess::class ?? 'hospital_processes', 'hospital_process_id');
            $table->dropColumn('hospital_process_id');
        });
    }
};
