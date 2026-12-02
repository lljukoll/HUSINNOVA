<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('proposals', function (Blueprint $table) {
            $table->dropColumn([
                'public_value_productivity',
                'public_value_user_experience',
                'public_value_democracy',
                'public_value_results',
            ]);

            $table->tinyInteger('public_matrix_efficiency')->nullable()->unsigned();
            $table->tinyInteger('public_matrix_user_experience')->nullable()->unsigned();
            $table->tinyInteger('public_matrix_cost_effectiveness')->nullable()->unsigned();
            $table->tinyInteger('public_matrix_social_appropriation')->nullable()->unsigned();
            $table->tinyInteger('public_matrix_scalability')->nullable()->unsigned();
        });
    }

    public function down(): void
    {
        Schema::table('proposals', function (Blueprint $table) {
            $table->dropColumn([
                'public_matrix_efficiency',
                'public_matrix_user_experience',
                'public_matrix_cost_effectiveness',
                'public_matrix_social_appropriation',
                'public_matrix_scalability',
            ]);

            $table->text('public_value_productivity')->nullable();
            $table->text('public_value_user_experience')->nullable();
            $table->text('public_value_democracy')->nullable();
            $table->text('public_value_results')->nullable();
        });
    }
};
