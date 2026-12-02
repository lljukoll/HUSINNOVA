<?php

namespace App\Enums;

enum ProposalStatus: string
{
    case Draft = 'draft';
    case Submitted = 'submitted';
    case UnderReview = 'under_review';
    case Accepted = 'accepted';
    case Rejected = 'rejected';
    case InProgress = 'in_progress';
    case Prototyping = 'prototyping';
    case Validation = 'validation';
    case Finished = 'finished';
    case InChecklist = 'in_checklist';
    case InAdjustments = 'in_adjustments';
    case InEvaluation = 'in_evaluation';
    case Evaluated = 'evaluated';
    case Recognized = 'recognized';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Borrador',
            self::Submitted => 'Enviada',
            self::UnderReview => 'En Revisión',
            self::Accepted => 'Aceptada',
            self::Rejected => 'Rechazada',
            self::InProgress => 'En Progreso',
            self::Prototyping => 'Prototipado',
            self::Validation => 'Validación',
            self::Finished => 'Finalizado',
            self::InChecklist => 'En Checklist',
            self::InAdjustments => 'En Ajustes',
            self::InEvaluation => 'En Evaluación',
            self::Evaluated => 'Evaluada',
            self::Recognized => 'Reconocida',
        };
    }
}
