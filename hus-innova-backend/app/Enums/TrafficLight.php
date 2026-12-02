<?php

namespace App\Enums;

enum TrafficLight: string
{
    case Green = 'green';
    case Yellow = 'yellow';
    case Red = 'red';

    public function label(): string
    {
        return match ($this) {
            self::Green => 'Verde',
            self::Yellow => 'Amarillo',
            self::Red => 'Rojo',
        };
    }
}
