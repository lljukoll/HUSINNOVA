<?php

namespace App\Notifications;

use App\Models\ValidationReport;
use Illuminate\Notifications\Notification;

class ValidationReportSubmitted extends Notification
{
    public function __construct(private ValidationReport $report) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $project = $this->report->project;
        $author  = $this->report->submittedBy;

        return [
            'type'                 => 'validation_report_submitted',
            'title'                => 'Nuevo reporte de validación',
            'message'              => ($author?->full_name ?? 'Un usuario')
                . " subió el reporte de validación del proyecto \"{$project?->name}\".",
            'project_id'           => $this->report->project_id,
            'validation_report_id' => $this->report->id,
            'url'                  => "/projects/{$this->report->project_id}/validation-report",
        ];
    }
}
