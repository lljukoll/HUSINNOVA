<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class ExtraEvaluatorsSeeder extends Seeder
{
    public function run(): void
    {
        $evaluators = [
            ['first_name' => 'Marisela',     'last_name' => 'Marquez Herrera', 'institutional_email' => 'subdocenciainvestigacion@hus.gov.co', 'position' => 'Subgerente Gestión para la Docencia e Investigación'],
            ['first_name' => 'Mayerly',      'last_name' => 'Ramos Niño',      'institutional_email' => 'lramos@hus.gov.co',                   'position' => 'Jefe Oficina Asesora de Planeación'],
            ['first_name' => 'Leidy Andrea', 'last_name' => 'Rondon Prada',    'institutional_email' => 'calidad@hus.gov.co',                  'position' => 'Jefe Oficina Asesora de Calidad'],
            ['first_name' => 'Hector Enrique', 'last_name' => 'Ariza',         'institutional_email' => 'hariza@hus.gov.co',                   'position' => 'Profesional Especializado Unidad Funcional de Talento Humano'],
        ];

        $role = DB::table('roles')->where('slug', 'committee_evaluator')->first();

        foreach ($evaluators as $data) {
            // Skip if already exists
            if (User::where('institutional_email', $data['institutional_email'])->exists()) {
                $this->command->info("Skipping {$data['institutional_email']} — already exists.");
                continue;
            }

            $user = User::create([
                'first_name'          => $data['first_name'],
                'last_name'           => $data['last_name'],
                'institutional_email' => $data['institutional_email'],
                'position'            => $data['position'],
                'password'            => Hash::make('password'),
                'is_active'           => true,
            ]);

            DB::table('role_user')->insert([
                'user_id'    => $user->id,
                'role_id'    => $role->id,
                'created_at' => now(),
            ]);

            $this->command->info("Created evaluator: {$data['first_name']} {$data['last_name']} ({$data['institutional_email']})");
        }
    }
}
