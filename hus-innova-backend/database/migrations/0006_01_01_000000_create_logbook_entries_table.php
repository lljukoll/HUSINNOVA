<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('logbook_entries', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('author_user_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('activity_type_id')->constrained('activity_types')->restrictOnDelete();
            $table->text('content');
            // Pilot test fields (required when activity_type = pilot_test)
            $table->text('pilot_objective')->nullable();
            $table->text('pilot_variables')->nullable();
            $table->string('pilot_execution_period', 200)->nullable();
            $table->text('pilot_preliminary_result')->nullable();
            $table->text('pilot_evidence_description')->nullable();
            $table->timestamps();

            $table->index('project_id', 'idx_logbook_entries_project_id');
            $table->index('activity_type_id', 'idx_logbook_entries_activity_type_id');
        });

        Schema::create('logbook_entry_stakeholder_group', function (Blueprint $table) {
            $table->id();
            $table->foreignId('logbook_entry_id')->constrained()->cascadeOnDelete();
            $table->foreignId('stakeholder_group_id')->constrained()->cascadeOnDelete();
            $table->text('description')->nullable();

            $table->unique(['logbook_entry_id', 'stakeholder_group_id'], 'lesg_entry_group_unique');
        });

        Schema::create('logbook_entry_files', function (Blueprint $table) {
            $table->id();
            $table->foreignId('logbook_entry_id')->constrained()->cascadeOnDelete();
            $table->string('file_path', 500);
            $table->string('original_name', 255);
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('size_bytes');
            $table->string('disk', 30)->default('local');
            $table->timestamp('created_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('logbook_entry_files');
        Schema::dropIfExists('logbook_entry_stakeholder_group');
        Schema::dropIfExists('logbook_entries');
    }
};
