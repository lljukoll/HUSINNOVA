<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['name' => 'Administrador', 'slug' => 'admin', 'description' => 'Acceso total al sistema'],
            ['name' => 'Profesional de Innovación', 'slug' => 'innovation_professional', 'description' => 'Gestiona propuestas, checklists y evaluaciones'],
            ['name' => 'Evaluador del Comité', 'slug' => 'committee_evaluator', 'description' => 'Evalúa propuestas mediante rúbrica'],
            ['name' => 'Jefe de Control Interno', 'slug' => 'internal_control_chief', 'description' => 'Asume evaluaciones por conflicto de interés'],
            ['name' => 'Usuario General', 'slug' => 'general_user', 'description' => 'Crea propuestas y participa en equipos'],
        ];

        foreach ($roles as $role) {
            DB::table('roles')->updateOrInsert(['slug' => $role['slug']], array_merge($role, [
                'created_at' => now(),
                'updated_at' => now(),
            ]));
        }
    }
}
