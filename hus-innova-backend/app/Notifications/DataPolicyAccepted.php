<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Notifications\Notification;

class DataPolicyAccepted extends Notification
{
    public function __construct(private User $user) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type'      => 'data_policy_accepted',
            'title'     => 'Política de tratamiento de datos aceptada',
            'message'   => "{$this->user->full_name} ({$this->user->institutional_email}) aceptó la política de tratamiento de datos personales.",
            'user_id'   => $this->user->id,
            'user_name' => $this->user->full_name,
            'url'       => '/users',
        ];
    }
}
