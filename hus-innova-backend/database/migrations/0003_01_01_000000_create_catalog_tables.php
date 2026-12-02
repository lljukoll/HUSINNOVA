<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('institutional_value_dimensions', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 100)->unique();
            $table->text('description')->nullable();
            $table->smallInteger('sort_order')->default(0);
        });

        Schema::create('innovation_types', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 100)->unique();
            $table->text('description')->nullable();
        });

        Schema::create('expected_impacts', function (Blueprint $table) {
            $table->id();
            $table->string('name', 200);
            $table->string('slug', 200)->unique();
        });

        Schema::create('obstacles', function (Blueprint $table) {
            $table->id();
            $table->string('name', 200);
            $table->string('slug', 200)->unique();
            $table->boolean('requires_justification')->default(true);
        });

        Schema::create('required_resource_types', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('slug', 150)->unique();
        });

        Schema::create('talent_profiles', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 100)->unique();
        });

        Schema::create('hospital_processes', function (Blueprint $table) {
            $table->id();
            $table->string('name', 200);
            $table->string('code', 100)->unique()->nullable();
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('activity_types', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 100)->unique();
            $table->boolean('requires_pilot_fields')->default(false);
        });

        Schema::create('stakeholder_groups', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 100)->unique();
        });

        Schema::create('checklist_criteria', function (Blueprint $table) {
            $table->id();
            $table->string('name', 200);
            $table->string('slug', 200)->unique();
            $table->text('description')->nullable();
            $table->smallInteger('sort_order')->default(0);
        });

        Schema::create('evaluation_rubric_criteria', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 100)->unique();
            $table->text('description')->nullable();
            $table->decimal('weight_percent', 5, 2);
            $table->smallInteger('sort_order')->default(0);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('evaluation_rubric_criteria');
        Schema::dropIfExists('checklist_criteria');
        Schema::dropIfExists('stakeholder_groups');
        Schema::dropIfExists('activity_types');
        Schema::dropIfExists('hospital_processes');
        Schema::dropIfExists('talent_profiles');
        Schema::dropIfExists('required_resource_types');
        Schema::dropIfExists('obstacles');
        Schema::dropIfExists('expected_impacts');
        Schema::dropIfExists('innovation_types');
        Schema::dropIfExists('institutional_value_dimensions');
    }
};
