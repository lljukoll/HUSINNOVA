<?php

namespace App\Enums;

enum ChecklistStatus: string
{
    case Pending = 'pending';
    case Compliant = 'compliant';
    case NonCompliant = 'non_compliant';
    case InAdjustments = 'in_adjustments';
}
