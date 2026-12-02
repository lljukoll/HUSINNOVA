<?php

namespace App\Enums;

enum ProjectProgressState: string
{
    case TeamFormed  = 'team_formed';
    case Prototyping = 'prototyping';
    case Validation  = 'validation';
    case Finished    = 'finished';

    public function label(): string
    {
        return match ($this) {
            self::TeamFormed  => 'Equipo Conformado',
            self::Prototyping => 'Prototipado',
            self::Validation  => 'Validación',
            self::Finished    => 'Finalizado',
        };
    }

    public function order(): int
    {
        return match ($this) {
            self::TeamFormed  => 1,
            self::Prototyping => 2,
            self::Validation  => 3,
            self::Finished    => 4,
        };
    }

    public function next(): ?self
    {
        return match ($this) {
            self::TeamFormed  => self::Prototyping,
            self::Prototyping => self::Validation,
            self::Validation  => self::Finished,
            self::Finished    => null,
        };
    }

    public function proposalStatus(): string
    {
        return match ($this) {
            self::TeamFormed  => 'in_progress',
            self::Prototyping => 'prototyping',
            self::Validation  => 'validation',
            self::Finished    => 'finished',
        };
    }
}
