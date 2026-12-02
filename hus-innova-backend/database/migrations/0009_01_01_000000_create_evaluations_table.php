<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('evaluations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('evaluator_user_id')->constrained('users')->restrictOnDelete();
            $table->boolean('conflict_of_interest')->default(false);
            $table->text('conflict_reason')->nullable();
            $table->boolean('is_blocked')->default(false);
            $table->foreignId('delegated_to_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->decimal('final_score', 5, 2)->nullable();
            $table->enum('status', ['pending', 'in_progress', 'completed', 'blocked', 'delegated'])->default('pending');
            $table->timestamp('sla_deadline');
            $table->boolean('sla_breached')->default(false);
            $table->timestamp('assigned_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index('project_id', 'idx_evaluations_project_id');
            $table->index('evaluator_user_id', 'idx_evaluations_evaluator_user_id');
            $table->index('status', 'idx_evaluations_status');
            $table->index('sla_deadline', 'idx_evaluations_sla_deadline');
        });

        Schema::create('evaluation_scores', function (Blueprint $table) {
            $table->id();
            $table->foreignId('evaluation_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('rubric_criterion_id');
            $table->foreign('rubric_criterion_id', 'es_rubric_criterion_fk')
                  ->references('id')->on('evaluation_rubric_criteria')->cascadeOnDelete();
            $table->smallInteger('score');
            $table->text('comments')->nullable();

            $table->unique(['evaluation_id', 'rubric_criterion_id']);
        });

        Schema::create('evaluation_rankings', function (Blueprint $table) {
            $table->id();
            $table->smallInteger('year');
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->decimal('average_score', 5, 2);
            $table->smallInteger('rank_position');
            $table->timestamps();

            $table->unique(['year', 'project_id']);
            $table->index(['year', 'rank_position'], 'idx_evaluation_rankings_year_rank');
        });

        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('certificate_file_path', 500);
            $table->string('signed_by_director', 200);
            $table->string('signed_by_research_subdirector', 200);
            $table->timestamp('issued_at');
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('certificates');
        Schema::dropIfExists('evaluation_rankings');
        Schema::dropIfExists('evaluation_scores');
        Schema::dropIfExists('evaluations');
    }
};
