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
        Schema::create('project_self_evaluations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('evaluated_by_user_id')->constrained('users')->cascadeOnDelete();
            // { "criterion_key": { "score": 3, "justification": "..." }, ... }
            $table->json('scores');
            $table->timestamps();

            $table->unique('project_id'); // one self-evaluation per project
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_self_evaluations');
    }
};
