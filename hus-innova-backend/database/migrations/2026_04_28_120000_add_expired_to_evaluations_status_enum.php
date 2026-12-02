<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("
            ALTER TABLE evaluations
            MODIFY COLUMN status ENUM('pending', 'in_progress', 'completed', 'blocked', 'delegated', 'expired')
            NOT NULL DEFAULT 'pending'
        ");
    }

    public function down(): void
    {
        // Volver al ENUM previo. Cualquier evaluación que estuviera en 'expired' la mandamos a 'blocked'
        // para no perder el dato de que estaba inhabilitada.
        DB::statement("UPDATE evaluations SET status = 'blocked' WHERE status = 'expired'");

        DB::statement("
            ALTER TABLE evaluations
            MODIFY COLUMN status ENUM('pending', 'in_progress', 'completed', 'blocked', 'delegated')
            NOT NULL DEFAULT 'pending'
        ");
    }
};
