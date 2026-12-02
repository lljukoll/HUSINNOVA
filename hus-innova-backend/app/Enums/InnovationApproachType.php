<?php

namespace App\Enums;

enum InnovationApproachType: string
{
    case NewNeed = 'new_need';
    case ExistingNeed = 'existing_need';
    case Improvement = 'improvement';

    public function label(): string
    {
        return match ($this) {
            self::NewNeed => 'Necesidad nueva',
            self::ExistingNeed => 'Necesidad ya existente',
            self::Improvement => 'Mejora una solución existente',
        };
    }
}
