<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('validation_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->unique()->constrained()->cascadeOnDelete();
            $table->enum('traffic_light', ['green', 'yellow', 'red']);
            $table->string('final_report_file_path', 500)->nullable();
            $table->string('final_report_original_name', 255)->nullable();
            $table->smallInteger('final_report_page_count')->nullable();
            $table->text('summary')->nullable();
            $table->foreignId('submitted_by_user_id')->constrained('users')->restrictOnDelete();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();
        });

        Schema::create('validation_indicators', function (Blueprint $table) {
            $table->id();
            $table->foreignId('validation_report_id')->constrained()->cascadeOnDelete();
            $table->string('indicator_name', 200);
            $table->decimal('pre_value', 15, 4);
            $table->decimal('post_value', 15, 4);
            $table->string('unit', 50)->nullable();
            $table->smallInteger('sort_order')->default(0);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('validation_indicators');
        Schema::dropIfExists('validation_reports');
    }
};
