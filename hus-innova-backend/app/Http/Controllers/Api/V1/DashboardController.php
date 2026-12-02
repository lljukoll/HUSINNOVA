<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Proposal;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\Evaluation;
use App\Models\User;
use App\Models\ProjectInvitation;
use App\Models\ProposalInvitation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        $user = $request->user();
        $isAdmin = $user->isAdmin() || $user->isInnovationProfessional();
        $isEvaluatorOnly = !$isAdmin && ($user->isEvaluator() || $user->isInternalControlChief());

        if ($isEvaluatorOnly) {
            $evaluatedProjectIds = Evaluation::where(function ($q) use ($user) {
                $q->where('evaluator_user_id', $user->id)
                  ->orWhere('delegated_to_user_id', $user->id);
            })->pluck('project_id')->unique();

            $evaluationsCount = Evaluation::where(function ($q) use ($user) {
                $q->where('evaluator_user_id', $user->id)
                  ->orWhere('delegated_to_user_id', $user->id);
            })->count();

            $projectsByProgress = Project::whereIn('id', $evaluatedProjectIds)
                ->selectRaw('progress_state, COUNT(*) as count')
                ->groupBy('progress_state')
                ->pluck('count', 'progress_state');

            $evaluationsByStatus = Evaluation::where(function ($q) use ($user) {
                    $q->where('evaluator_user_id', $user->id)
                      ->orWhere('delegated_to_user_id', $user->id);
                })
                ->selectRaw('status, COUNT(*) as count')
                ->groupBy('status')
                ->pluck('count', 'status');

            $completedCount = Evaluation::where('status', 'completed')
                ->where(function ($q) use ($user) {
                    $q->where('evaluator_user_id', $user->id)
                      ->orWhere('delegated_to_user_id', $user->id);
                })
                ->count();

            $conflictCount = Evaluation::where('evaluator_user_id', $user->id)
                ->where('conflict_of_interest', true)
                ->count();

            $pendingCount = Evaluation::where('evaluator_user_id', $user->id)
                ->where('conflict_of_interest', false)
                ->whereNotIn('status', ['completed'])
                ->count();

            return response()->json([
                'is_evaluator_only'     => true,
                'evaluations_count'     => $evaluationsCount,
                'projects_by_progress'  => $projectsByProgress,
                'evaluations_by_status' => $evaluationsByStatus,
                'completed_count'       => $completedCount,
                'conflict_count'        => $conflictCount,
                'pending_count'         => $pendingCount,
            ]);
        }

        $proposalsQuery = Proposal::query();
        if (!$isAdmin) {
            $proposalsQuery->where('leader_user_id', $user->id);
        }
        $proposalsCount = $proposalsQuery->count();

        // "Proyectos Activos" includes finished projects pending certification
        $projectsQuery = Project::query();
        if (!$isAdmin) {
            $projectsQuery->whereHas('members', fn ($q) => $q->where('user_id', $user->id));
        }
        $activeProjectsCount = $projectsQuery->count();

        if ($isAdmin) {
            $teamMembersCount = ProjectMember::where('is_active', true)->distinct('user_id')->count('user_id');
        } else {
            $userProjectIds = ProjectMember::where('user_id', $user->id)->pluck('project_id');
            $teamMembersCount = ProjectMember::whereIn('project_id', $userProjectIds)
                ->where('is_active', true)
                ->distinct('user_id')
                ->count('user_id');
        }

        $evaluationsCount = 0;
        if (class_exists(Evaluation::class)) {
            try {
                $evaluationsQuery = Evaluation::query();
                if (!$isAdmin) {
                    $evaluationsQuery->where('evaluator_user_id', $user->id);
                }
                $evaluationsCount = $evaluationsQuery->count();
            } catch (\Exception $e) {
                // Table may not exist yet
            }
        }

        $proposalsByStatus = Proposal::query()
            ->when(!$isAdmin, fn ($q) => $q->where('leader_user_id', $user->id))
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        $projectsByProgress = Project::query()
            ->when(!$isAdmin, fn ($q) => $q->whereHas('members', fn ($m) => $m->where('user_id', $user->id)))
            ->selectRaw('progress_state, COUNT(*) as count')
            ->groupBy('progress_state')
            ->pluck('count', 'progress_state');

        // User stats only for admin / innovation_professional
        $userStats = null;
        if ($isAdmin) {
            $registeredUsers = User::whereNull('deleted_at')->count();

            // Email-only acceptors: accepted a proposal invitation but are not registered users
            $emailOnlyAcceptors = ProposalInvitation::where('status', 'accepted')
                ->whereNotIn('invitee_email', User::query()->select('institutional_email'))
                ->distinct('invitee_email')
                ->count('invitee_email');

            $userStats = [
                'total_users' => $registeredUsers + $emailOnlyAcceptors,
            ];
        }

        // Counts active registered members (excluding self) + email-only acceptors;
        // mirrors ProjectResource.members_count
        $teammatesPerProject = null;
        if (!$isAdmin) {
            $teammatesPerProject = ProjectMember::where('user_id', $user->id)
                ->where('is_active', true)
                ->with('project:id,name,proposal_id')
                ->get()
                ->map(function ($membership) use ($user) {
                    $registered = ProjectMember::where('project_id', $membership->project_id)
                        ->where('user_id', '!=', $user->id)
                        ->where('is_active', true)
                        ->count();

                    $emailOnly = $membership->project?->proposal_id
                        ? ProposalInvitation::where('proposal_id', $membership->project->proposal_id)
                            ->where('status', 'accepted')
                            ->count()
                        : 0;

                    return [
                        'project_id'   => $membership->project_id,
                        'project_name' => $membership->project?->name ?? 'Proyecto',
                        'teammates'    => $registered + $emailOnly,
                    ];
                });
        }

        return response()->json([
            'proposals_count'       => $proposalsCount,
            'active_projects_count' => $activeProjectsCount,
            'team_members_count'    => $teamMembersCount,
            'evaluations_count'     => $evaluationsCount,
            'proposals_by_status'   => $proposalsByStatus,
            'projects_by_progress'  => $projectsByProgress,
            'user_stats'            => $userStats,
            'teammates_per_project' => $teammatesPerProject,
        ]);
    }
}
