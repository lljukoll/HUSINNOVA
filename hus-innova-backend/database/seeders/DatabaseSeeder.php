<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            CatalogSeeder::class,
        ]);

        // Usuarios institucionales (sin usuarios comunes / general_user)
        $users = [
            ['first_name' => 'Admin',           'last_name' => 'HUS INNOVA',      'institutional_email' => 'admin@hus.gov.co',                     'position' => 'Administrador del Sistema',                                  'role' => 'admin'],
            ['first_name' => 'Maria',           'last_name' => 'Lopez Diaz',      'institutional_email' => 'profesional@hus.gov.co',               'position' => 'Profesional de Innovación',                                  'role' => 'innovation_professional'],
            ['first_name' => 'Ricardo Arturo',  'last_name' => 'Hoyos Lanziano',  'institutional_email' => 'rhoyos@hus.gov.co',                    'position' => 'Gerente Hospital Universitario de Santander',                'role' => 'committee_evaluator'],
            ['first_name' => 'Elisa Isenia',    'last_name' => 'Santos Morales',  'institutional_email' => 'controlinterno@hus.gov.co',            'position' => 'Jefe Oficina Asesora Control Interno',                       'role' => 'internal_control_chief'],
        ];

        foreach ($users as $userData) {
            $rolSlug = $userData['role'];
            unset($userData['role']);

            $user = User::create([
                ...$userData,
                'password' => Hash::make('password'),
                'is_active' => true,
            ]);

            $role = DB::table('roles')->where('slug', $rolSlug)->first();
            DB::table('role_user')->insert([
                'user_id' => $user->id,
                'role_id' => $role->id,
                'created_at' => now(),
            ]);
        }

        $this->call([
            ExtraEvaluatorsSeeder::class,
        ]);
    }
}
