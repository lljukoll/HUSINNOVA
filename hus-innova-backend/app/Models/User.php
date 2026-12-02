<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'first_name',
        'last_name',
        'institutional_email',
        'password',
        'phone',
        'department_id',
        'hospital_process_id',
        'position',
        'avatar_path',
        'is_active',
        'data_policy_accepted_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $appends = ['full_name', 'avatar_url'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'data_policy_accepted_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }

    public function getFullNameAttribute(): string
    {
        return "{$this->first_name} {$this->last_name}";
    }

    public function getAvatarUrlAttribute(): ?string
    {
        return $this->avatar_path ? asset('storage/' . $this->avatar_path) : null;
    }

    // Relationships
    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function hospitalProcess(): BelongsTo
    {
        return $this->belongsTo(HospitalProcess::class);
    }

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class);
    }

    public function proposals(): HasMany
    {
        return $this->hasMany(Proposal::class, 'leader_user_id');
    }

    public function projectMemberships(): HasMany
    {
        return $this->hasMany(ProjectMember::class);
    }

    // Role helpers
    public function hasRole(string $slug): bool
    {
        return $this->roles()->where('slug', $slug)->exists();
    }

    public function hasAnyRole(array $slugs): bool
    {
        return $this->roles()->whereIn('slug', $slugs)->exists();
    }

    public function isAdmin(): bool
    {
        return $this->hasRole('admin');
    }

    public function isInnovationProfessional(): bool
    {
        return $this->hasRole('innovation_professional');
    }

    public function isEvaluator(): bool
    {
        return $this->hasRole('committee_evaluator');
    }

    public function isInternalControlChief(): bool
    {
        return $this->hasRole('internal_control_chief');
    }

    public function isLeaderOf(Project $project): bool
    {
        return $project->members()
            ->where('user_id', $this->id)
            ->where('role', 'leader')
            ->exists();
    }

    public function isMemberOf(Project $project): bool
    {
        return $project->members()
            ->where('user_id', $this->id)
            ->where('is_active', true)
            ->exists();
    }
}
