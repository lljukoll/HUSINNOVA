<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('proposals', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->string('title', 140);
            $table->text('description');
            $table->string('institutional_email', 255);
            $table->text('proposed_solution');
            $table->text('expected_benefit');
            $table->enum('innovation_approach_type', ['new_need', 'existing_need', 'improvement']);
            $table->text('innovation_approach_explanation')->nullable();
            $table->date('execution_timeline');
            $table->text('public_value_productivity')->nullable();
            $table->text('public_value_user_experience')->nullable();
            $table->text('public_value_democracy')->nullable();
            $table->text('public_value_results')->nullable();
            $table->foreignId('hospital_process_id')->constrained()->restrictOnDelete();
            $table->foreignId('leader_user_id')->constrained('users')->restrictOnDelete();
            $table->string('status', 30)->default('draft');
            $table->boolean('minimum_requirements_met')->default(false);
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('rejected_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index('status', 'idx_proposals_status');
            $table->index('leader_user_id', 'idx_proposals_leader_user_id');
            $table->index('hospital_process_id', 'idx_proposals_hospital_process_id');
        });

        // Pivot tables
        Schema::create('proposal_value_dimension', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proposal_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('institutional_value_dimension_id');
            $table->foreign('institutional_value_dimension_id', 'pvd_dimension_fk')
                  ->references('id')->on('institutional_value_dimensions')->cascadeOnDelete();
            $table->unique(['proposal_id', 'institutional_value_dimension_id'], 'pvd_proposal_dimension_unique');
        });

        Schema::create('proposal_innovation_type', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proposal_id')->constrained()->cascadeOnDelete();
            $table->foreignId('innovation_type_id')->constrained()->cascadeOnDelete();
            $table->unique(['proposal_id', 'innovation_type_id']);
        });

        Schema::create('proposal_expected_impact', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proposal_id')->constrained()->cascadeOnDelete();
            $table->foreignId('expected_impact_id')->constrained()->cascadeOnDelete();
            $table->unique(['proposal_id', 'expected_impact_id']);
        });

        Schema::create('proposal_obstacle', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proposal_id')->constrained()->cascadeOnDelete();
            $table->foreignId('obstacle_id')->constrained()->cascadeOnDelete();
            $table->text('justification')->nullable();
            $table->unique(['proposal_id', 'obstacle_id']);
        });

        Schema::create('proposal_required_resource', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proposal_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('required_resource_type_id');
            $table->foreign('required_resource_type_id', 'prr_resource_type_fk')
                  ->references('id')->on('required_resource_types')->cascadeOnDelete();
            $table->unique(['proposal_id', 'required_resource_type_id'], 'prr_proposal_resource_unique');
        });

        Schema::create('proposal_talent_profile', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proposal_id')->constrained()->cascadeOnDelete();
            $table->foreignId('talent_profile_id')->constrained()->cascadeOnDelete();
            $table->unique(['proposal_id', 'talent_profile_id']);
        });

        Schema::create('minimum_requirement_checks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proposal_id')->constrained()->cascadeOnDelete();
            $table->string('criterion_key', 50);
            $table->boolean('is_met')->default(false);
            $table->timestamp('checked_at')->nullable();
            $table->foreignId('checked_by_user_id')->nullable()->constrained('users')->nullOnDelete();

            $table->unique(['proposal_id', 'criterion_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('minimum_requirement_checks');
        Schema::dropIfExists('proposal_talent_profile');
        Schema::dropIfExists('proposal_required_resource');
        Schema::dropIfExists('proposal_obstacle');
        Schema::dropIfExists('proposal_expected_impact');
        Schema::dropIfExists('proposal_innovation_type');
        Schema::dropIfExists('proposal_value_dimension');
        Schema::dropIfExists('proposals');
    }
};
