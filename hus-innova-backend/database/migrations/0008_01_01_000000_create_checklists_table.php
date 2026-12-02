<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('checklists', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('reviewer_user_id')->constrained('users')->restrictOnDelete();
            $table->enum('overall_status', ['pending', 'compliant', 'non_compliant', 'in_adjustments'])->default('pending');
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index('project_id', 'idx_checklists_project_id');
        });

        Schema::create('checklist_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('checklist_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('checklist_criterion_id');
            $table->foreign('checklist_criterion_id', 'ci_criterion_fk')
                  ->references('id')->on('checklist_criteria')->cascadeOnDelete();
            $table->boolean('is_compliant')->nullable();
            $table->text('observations')->nullable();

            $table->unique(['checklist_id', 'checklist_criterion_id']);
        });

        Schema::create('checklist_adjustment_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('checklist_id')->constrained()->cascadeOnDelete();
            $table->foreignId('returned_by_user_id')->constrained('users')->restrictOnDelete();
            $table->text('reason');
            $table->timestamp('returned_at');
            $table->timestamp('resubmitted_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('checklist_adjustment_logs');
        Schema::dropIfExists('checklist_items');
        Schema::dropIfExists('checklists');
    }
};
