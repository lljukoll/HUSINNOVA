<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hospital_subprocesses', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::table('proposals', function (Blueprint $table) {
            $table->foreignId('hospital_subprocess_id')
                  ->nullable()
                  ->after('hospital_process_id')
                  ->constrained('hospital_subprocesses')
                  ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('proposals', function (Blueprint $table) {
            $table->dropForeign(['hospital_subprocess_id']);
            $table->dropColumn('hospital_subprocess_id');
        });

        Schema::dropIfExists('hospital_subprocesses');
    }
};
