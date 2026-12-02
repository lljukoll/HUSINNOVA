<?php

namespace App\Enums;

enum MemberRole: string
{
    case Leader = 'leader';
    case CoCreator = 'co_creator';

    public function label(): string
    {
        return match ($this) {
            self::Leader => 'Líder',
            self::CoCreator => 'Co-creador',
        };
    }
}
