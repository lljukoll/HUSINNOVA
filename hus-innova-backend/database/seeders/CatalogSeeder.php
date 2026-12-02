<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedValueDimensions();
        $this->seedInnovationTypes();
        $this->seedExpectedImpacts();
        $this->seedObstacles();
        $this->seedRequiredResources();
        $this->seedTalentProfiles();
        $this->seedActivityTypes();
        $this->seedStakeholderGroups();
        $this->seedChecklistCriteria();
        $this->seedEvaluationRubricCriteria();
        $this->seedHospitalProcesses();
        $this->seedHospitalSubprocesses();
    }

    private function seedValueDimensions(): void
    {
        $items = [
            ['name' => 'Innovaciones en atención al usuario', 'description' => 'Propuestas orientadas a mejorar la experiencia del paciente y su familia, el acceso oportuno a los servicios, la continuidad del cuidado y la percepción de calidad en la atención.'],
            ['name' => 'Propuestas tecnológicas o digitales', 'description' => 'Iniciativas que incorporen herramientas tecnológicas, automatización, analítica de datos o soluciones digitales para transformar procesos asistenciales, administrativos o académicos.'],
            ['name' => 'Mejoras en gestión asistencial o administrativa', 'description' => 'Propuestas que optimicen procesos, reduzcan tiempos, reprocesos o costos, y fortalezcan la eficiencia operativa del hospital.'],
            ['name' => 'Ideas para el bienestar laboral o de la formación', 'description' => 'Iniciativas enfocadas en el mejoramiento del clima organizacional, la salud mental y física de los colaboradores, el trabajo en equipo, la formación continua y el aprendizaje interprofesional.'],
            ['name' => 'Soluciones ambientales o de sostenibilidad', 'description' => 'Propuestas orientadas a la reducción del impacto ambiental, uso eficiente de recursos, gestión de residuos y prácticas sostenibles en el entorno hospitalario.'],
            ['name' => 'Humanización y cultura organizacional', 'description' => 'Iniciativas que fortalezcan la empatía, el trato digno, el respeto por el paciente y el colaborador, así como el sentido de pertenencia y los valores institucionales.'],
            ['name' => 'Seguridad del Paciente y Calidad Asistencial', 'description' => 'Propuestas dirigidas a la prevención de riesgos, reducción de eventos adversos, fortalecimiento de buenas prácticas clínicas y mejora continua de la calidad de los servicios.'],
        ];

        foreach ($items as $i => $item) {
            DB::table('institutional_value_dimensions')->updateOrInsert(
                ['slug' => Str::slug($item['name'])],
                array_merge($item, ['slug' => Str::slug($item['name']), 'sort_order' => $i + 1])
            );
        }
    }

    private function seedInnovationTypes(): void
    {
        $items = [
            ['name' => 'Innovación de producto', 'description' => 'Cambios o ideas que generan un bien o servicio significativamente mejorado respecto a su funcionalidad, diseño, utilidad o calidad.'],
            ['name' => 'Innovación de proceso', 'description' => 'Cambios o ideas en técnicas, herramientas, soporte tecnológico o actividades que mejoran significativamente un proceso institucional asistencial, administrativo, docencia o investigación.'],
            ['name' => 'Innovación en organización', 'description' => 'Cambios o ideas que implican nuevos métodos para rediseño institucional, desarrollo del talento humano o cambios organizacionales.'],
            ['name' => 'Innovación pública', 'description' => 'Cambios o ideas de nuevos procesos o actividades que generan valor público, es decir, la calidad de los servicios que presta a la ciudadanía.'],
        ];

        foreach ($items as $item) {
            DB::table('innovation_types')->updateOrInsert(
                ['slug' => Str::slug($item['name'])],
                array_merge($item, ['slug' => Str::slug($item['name'])])
            );
        }
    }

    private function seedExpectedImpacts(): void
    {
        $items = [
            'Optimización de recursos financieros o generación de eficiencias económicas institucionales',
            'Aumento en el número de personas que acceden o utilizan un producto o servicio',
            'Mejora en la productividad, ya sea por reducción de tiempos, costos o uso más eficiente de recursos',
            'Mejora de las condiciones laborales',
            'Mejora en calidad de prestación de un bien o servicio',
            'Aumento en la satisfacción del usuario',
            'Reconocimiento institucional por la implementación de procesos innovadores',
            'Otro',
        ];

        foreach ($items as $item) {
            DB::table('expected_impacts')->updateOrInsert(
                ['slug' => Str::slug($item)],
                ['name' => $item, 'slug' => Str::slug($item)]
            );
        }
    }

    private function seedObstacles(): void
    {
        $items = [
            'Altos costos de implementación',
            'Complejidad técnica o de ejecución',
            'Barreras administrativas o normativas',
            'Falta de personal con el perfil o capacidades requeridas',
            'Limitaciones de tiempo para su desarrollo',
            'Insuficiencia o inadecuación de la infraestructura disponible',
            'Incertidumbre sobre las probabilidades de éxito de la propuesta',
            'Dificultades para la protección y apropiación de los resultados',
            'Periodo de retorno de la inversión excesivamente largo',
            'Otro',
        ];

        foreach ($items as $item) {
            DB::table('obstacles')->updateOrInsert(
                ['slug' => Str::slug($item)],
                ['name' => $item, 'slug' => Str::slug($item), 'requires_justification' => true]
            );
        }
    }

    private function seedRequiredResources(): void
    {
        $items = [
            'Recursos propios',
            'Recursos de la institución',
            'Recursos de otra procedencia',
            'Conocimiento tácito del personal',
            'Todos los anteriores',
        ];

        foreach ($items as $item) {
            DB::table('required_resource_types')->updateOrInsert(
                ['slug' => Str::slug($item)],
                ['name' => $item, 'slug' => Str::slug($item)]
            );
        }
    }

    private function seedTalentProfiles(): void
    {
        $items = ['Enfermería', 'Ingeniería', 'Jurídica', 'Financiera', 'Medicina', 'Administrativa', 'Tecnología', 'Docencia', 'Investigación', 'Otro'];

        foreach ($items as $item) {
            DB::table('talent_profiles')->updateOrInsert(
                ['slug' => Str::slug($item)],
                ['name' => $item, 'slug' => Str::slug($item)]
            );
        }
    }

    private function seedActivityTypes(): void
    {
        $items = [
            ['name' => 'Reunión de ideación / co-creación', 'requires_pilot_fields' => false],
            ['name' => 'Reunión de prototipado', 'requires_pilot_fields' => false],
            ['name' => 'Desarrollo o ajuste del prototipo', 'requires_pilot_fields' => false],
            ['name' => 'Prueba piloto / experimentación', 'requires_pilot_fields' => true],
            ['name' => 'Seguimiento de resultados', 'requires_pilot_fields' => false],
            ['name' => 'Otro', 'requires_pilot_fields' => false],
        ];

        foreach ($items as $item) {
            DB::table('activity_types')->updateOrInsert(
                ['slug' => Str::slug($item['name'])],
                array_merge($item, ['slug' => Str::slug($item['name'])])
            );
        }
    }

    private function seedStakeholderGroups(): void
    {
        $items = [
            'Usuarios (pacientes/familiares)',
            'Profesionales de salud',
            'Personal administrativo',
            'Estudiante',
            'Profesores',
            'Otro',
        ];

        foreach ($items as $item) {
            DB::table('stakeholder_groups')->updateOrInsert(
                ['slug' => Str::slug($item)],
                ['name' => $item, 'slug' => Str::slug($item)]
            );
        }
    }

    private function seedChecklistCriteria(): void
    {
        $items = [
            ['name' => 'Trabajo colaborativo', 'description' => 'La propuesta debe contar con mínimo dos integrantes.'],
            ['name' => 'Enfoque innovador', 'description' => 'Descripción clara del elemento diferencial a prácticas existentes.'],
            ['name' => 'Originalidad', 'description' => 'Justificación de por qué no es una iniciativa previamente implementada en el HUS.'],
            ['name' => 'Generación de valor', 'description' => 'Beneficios concretos para usuarios, colaboradores, procesos o la institución.'],
            ['name' => 'Relevancia', 'description' => 'Importancia institucional del problema abordado y consecuencias de no intervenir.'],
            ['name' => 'Viabilidad técnica', 'description' => 'Posibilidad de implementación con recursos actuales o requerimientos adicionales.'],
            ['name' => 'Sostenibilidad en el tiempo', 'description' => 'Condiciones necesarias para su permanencia en el tiempo.'],
        ];

        foreach ($items as $i => $item) {
            DB::table('checklist_criteria')->updateOrInsert(
                ['slug' => Str::slug($item['name'])],
                array_merge($item, ['slug' => Str::slug($item['name']), 'sort_order' => $i + 1])
            );
        }
    }

    private function seedEvaluationRubricCriteria(): void
    {
        // Official rubric GID-INV-FO-30. Upsert by slug so existing evaluation_scores keep their FK.
        $items = [
            [
                'name'             => 'Originalidad',
                'slug'             => 'originalidad',
                'description'      => '¿La propuesta representa una innovación genuina? Evalúa el grado en que la solución propuesta es novedosa y transforma la forma de abordar el problema u oportunidad.',
                'proposal_field'   => null,
                'weight_percent'   => 25.00,
                'sort_order'       => 1,
                'score_descriptors' => json_encode([
                    1 => 'La propuesta no es innovadora en absoluto.',
                    2 => 'La propuesta es una mejora incremental de una idea existente.',
                    3 => 'La propuesta es una idea nueva, pero no revolucionaria.',
                    4 => 'La propuesta es innovadora y cambia moderadamente la forma en que se aborda el problema u oportunidad.',
                    5 => 'La propuesta es revolucionaria y cambia completamente la forma en que se aborda el problema u oportunidad.',
                ]),
            ],
            [
                'name'             => 'Impacto',
                'slug'             => 'impacto',
                'description'      => '¿Qué tan significativo es el impacto de la propuesta en la institución? Considera el alcance y la profundidad del cambio que genera.',
                'proposal_field'   => null,
                'weight_percent'   => 25.00,
                'sort_order'       => 2,
                'score_descriptors' => json_encode([
                    1 => 'La propuesta tiene un impacto mínimo en la institución.',
                    2 => 'La propuesta tiene un impacto moderado, pero no significativo.',
                    3 => 'La propuesta tiene un impacto notable, pero no transformador.',
                    4 => 'La propuesta tiene un impacto significativo y puede cambiar la forma en que se aborda el problema u oportunidad.',
                    5 => 'La propuesta tiene un impacto revolucionario y cambia los procesos en la institución.',
                ]),
            ],
            [
                'name'             => 'Viabilidad',
                'slug'             => 'viabilidad',
                'description'      => '¿Es factible implementar la propuesta en el contexto institucional del HUS? Evalúa la posibilidad real de ejecución con los recursos y condiciones disponibles.',
                'proposal_field'   => null,
                'weight_percent'   => 25.00,
                'sort_order'       => 3,
                'score_descriptors' => json_encode([
                    1 => 'La propuesta no es viable, no se puede implementar.',
                    2 => 'La propuesta es viable, pero con dificultades significativas.',
                    3 => 'La propuesta es viable, pero requiere ajustes significativos.',
                    4 => 'La propuesta es viable y se puede implementar con facilidad.',
                    5 => 'La propuesta es muy viable y se puede implementar de inmediato.',
                ]),
            ],
            [
                'name'             => 'Sostenibilidad',
                'slug'             => 'sostenibilidad',
                'description'      => '¿Puede la solución mantenerse en el tiempo dentro de la institución? Considera la durabilidad y continuidad de los resultados a largo plazo.',
                'proposal_field'   => null,
                'weight_percent'   => 25.00,
                'sort_order'       => 4,
                'score_descriptors' => json_encode([
                    1 => 'La propuesta no es sostenible, no se puede mantener a largo plazo.',
                    2 => 'La propuesta es sostenible, pero con dificultades significativas.',
                    3 => 'La propuesta es sostenible, pero requiere ajustes significativos.',
                    4 => 'La propuesta es sostenible y se puede mantener a largo plazo.',
                    5 => 'La propuesta es muy sostenible y se puede mantener indefinidamente.',
                ]),
            ],
        ];

        $slugs = array_column($items, 'slug');

        foreach ($items as $item) {
            DB::table('evaluation_rubric_criteria')->updateOrInsert(
                ['slug' => $item['slug']],
                $item
            );
        }

        // Remove stale criteria no longer in the official rubric (cascades evaluation_scores).
        DB::table('evaluation_rubric_criteria')->whereNotIn('slug', $slugs)->delete();
    }

    private function seedHospitalProcesses(): void
    {
        $items = [
            'Gestión Directiva',
            'Gestión Financiera',
            'Gestión del Talento Humano',
            'Planeación y Desarrollo Institucional',
            'Mejoramiento Continuo',
            'Experiencia del Usuario',
            'Investigación',
            'Docencia',
            'Innovación',
            'Gestión Clínica',
            'Gestión de Urgencias',
            'Gestión de Internación',
            'Gestión de Cuidados Intensivos',
            'Gestión Quirúrgica',
            'Gestión Ambulatoria',
            'Gestión de Servicios de Apoyo Diagnóstico',
            'Gestión de Servicios de Apoyo Terapéutico',
            'Gestión de Recursos Físicos y Servicios Básicos',
            'Gestión Integral de la Información',
            'Gestión de la Tecnología',
            'Gestión Jurídica',
            'Gestión Control',
            'Control Interno Disciplinario',
        ];

        foreach ($items as $item) {
            DB::table('hospital_processes')->updateOrInsert(
                ['name' => $item],
                ['name' => $item, 'code' => strtoupper(Str::slug($item, '_')), 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]
            );
        }
    }

    private function seedHospitalSubprocesses(): void
    {
        $items = [
            'Gerencia',
            'Mercadeo',
            'Presupuesto-Contabilidad',
            'Costos',
            'Facturación',
            'Cartera',
            'Tesorería',
            'Gestión del Riesgo',
            'Responsabilidad Social',
            'Proyectos',
            'Planeación',
            'Comunicación',
            'Sistema de Información del Usuario',
            'Igualdad de Género e Integración Social',
            'Centro de Ensayos Clínicos',
            'Comité de Ética en Investigación',
            'Investigación básica y aplicada',
            'Gestión del cuidado',
            'Gestión Clínica Excelente y Segura',
            'Epidemiología',
            'Prevención y Control de Infecciones',
            'Urgencias Adultos',
            'Urgencias Pediátricas',
            'Urgencias Ginecoobstétricas',
            'Referencia y Contrareferencia',
            'Hospitalización Pediátrica',
            'Hospitalización Adulto',
            'Hospitalización por Cirugía General y Especializada',
            'Unidad de Cuidado Intensivo e Intermedio Pediátrico',
            'Unidad de Cuidado Intensivo e Intermedio Adulto',
            'Unidad de Cuidado Intensivo, Intermedio y Básico Neonatal',
            'Unidad de Quemados',
            'Quirófanos',
            'Esterilización',
            'Consulta Externa',
            'Oncología',
            'Imagenología',
            'Patología',
            'Laboratorio Clínico',
            'Apoyo Diagnóstico Especializado',
            'Banco de Sangre',
            'Gestión Pretransfusional',
            'Rehabilitación',
            'Farmacia',
            'Nutrición',
            'Servicios Básicos',
            'Infraestructura',
            'Gestión Ambiental',
            'Emergencias y Desastres',
            'Dotación e Insumos',
            'Gestión Documental',
            'Tecnologías de la Información y la Comunicación',
            'Adquisición de Bienes, Servicios y Obras',
            'Defensa Judicial y Extrajudicial',
        ];

        foreach ($items as $item) {
            DB::table('hospital_subprocesses')->updateOrInsert(
                ['name' => $item],
                ['name' => $item, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]
            );
        }
    }
}
