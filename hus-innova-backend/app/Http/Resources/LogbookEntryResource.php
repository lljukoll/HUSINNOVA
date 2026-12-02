<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LogbookEntryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'         => $this->id,
            'uuid'       => $this->uuid,
            'content'    => $this->content,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),

            'author' => $this->whenLoaded('author', fn () => [
                'id'         => $this->author->id,
                'full_name'  => $this->author->full_name,
                'avatar_url' => $this->author->avatar_url,
            ]),
            'activity_type' => $this->whenLoaded('activityType', fn () => [
                'id'   => $this->activityType->id,
                'name' => $this->activityType->name,
            ]),

            // Pilot fields (only when present)
            'pilot_objective'            => $this->pilot_objective,
            'pilot_variables'            => $this->pilot_variables,
            'pilot_execution_period'     => $this->pilot_execution_period,
            'pilot_preliminary_result'   => $this->pilot_preliminary_result,
            'pilot_evidence_description' => $this->pilot_evidence_description,

            'stakeholder_groups' => $this->whenLoaded('stakeholderGroups', fn () =>
                $this->stakeholderGroups->map(fn ($sg) => [
                    'id'          => $sg->id,
                    'name'        => $sg->name,
                    'description' => $sg->pivot->description,
                ])
            ),
            'files' => $this->whenLoaded('files', fn () =>
                $this->files->map(fn ($f) => [
                    'id'            => $f->id,
                    'original_name' => $f->original_name,
                    'mime_type'     => $f->mime_type,
                    'size_bytes'    => $f->size_bytes,
                    'url'           => asset('storage/' . $f->file_path),
                    'created_at'    => $f->created_at?->toISOString(),
                ])
            ),
        ];
    }
}
