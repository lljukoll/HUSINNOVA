<?php

use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Catalog\CatalogController;
use App\Http\Controllers\Api\V1\CertificateController;
use App\Http\Controllers\Api\V1\UserController;
use App\Http\Controllers\Api\V1\ChecklistController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\EvaluationController;
use App\Http\Controllers\Api\V1\RankingController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\ProposalInvitationController;
use App\Http\Controllers\Api\V1\LogbookEntryController;
use App\Http\Controllers\Api\V1\ProjectController;
use App\Http\Controllers\Api\V1\ProposalController;
use App\Http\Controllers\Api\V1\ValidationReportController;
use App\Http\Controllers\Api\V1\ProjectSelfEvaluationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API V1 Routes
|--------------------------------------------------------------------------
*/
Route::prefix('v1')->group(function () {

    // Public invitation endpoints (no auth required)
    Route::get('/invitations/{token}', [ProposalInvitationController::class, 'show']);
    Route::post('/invitations/{token}/respond', [ProposalInvitationController::class, 'respond']);

    // Auth (public)
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/auth/reset-password', [AuthController::class, 'resetPassword']);

    // Auth (protected)
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/accept-data-policy', [AuthController::class, 'acceptDataPolicy']);

        // Dashboard
        Route::get('/dashboard/summary', [DashboardController::class, 'summary']);

        // Notifications
        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::patch('/notifications/{id}/read', [NotificationController::class, 'markRead']);
        Route::patch('/notifications/read-all', [NotificationController::class, 'markAllRead']);

        // Proposals
        Route::apiResource('proposals', ProposalController::class);
        Route::post('/proposals/{proposal}/submit', [ProposalController::class, 'submit']);
        Route::post('/proposals/{proposal}/transition', [ProposalController::class, 'transition']);
        Route::post('/proposals/{proposal}/reject-with-checklist', [ProposalController::class, 'rejectWithChecklist']);

        // Projects
        Route::apiResource('projects', ProjectController::class)->only(['index', 'store', 'show']);
        Route::patch('/projects/{project}/progress', [ProjectController::class, 'updateProgress']);
        Route::post('/projects/{project}/members', [ProjectController::class, 'addMember']);
        Route::delete('/projects/{project}/members/{userId}', [ProjectController::class, 'removeMember']);

        // Logbook entries (nested under projects)
        Route::get('/projects/{project}/logbook', [LogbookEntryController::class, 'index']);
        Route::post('/projects/{project}/logbook', [LogbookEntryController::class, 'store']);
        Route::get('/projects/{project}/logbook/{entry}', [LogbookEntryController::class, 'show']);
        Route::delete('/projects/{project}/logbook/{entry}', [LogbookEntryController::class, 'destroy']);

        // Self-evaluation (public value matrix — filled by project leader)
        Route::get('/projects/{project}/self-evaluation', [ProjectSelfEvaluationController::class, 'show']);
        Route::post('/projects/{project}/self-evaluation', [ProjectSelfEvaluationController::class, 'store']);

        // Validation reports (nested under projects)
        Route::get('/projects/{project}/validation-report', [ValidationReportController::class, 'show']);
        Route::post('/projects/{project}/validation-report', [ValidationReportController::class, 'store']);
        Route::put('/projects/{project}/validation-report', [ValidationReportController::class, 'update']);
        Route::post('/projects/{project}/validation-report/submit', [ValidationReportController::class, 'submit']);

        // Checklists (nested under projects)
        Route::get('/projects/{project}/checklists', [ChecklistController::class, 'index']);
        Route::post('/projects/{project}/checklists', [ChecklistController::class, 'store']);
        Route::get('/projects/{project}/checklists/{checklist}', [ChecklistController::class, 'show']);
        Route::put('/projects/{project}/checklists/{checklist}', [ChecklistController::class, 'update']);
        Route::post('/projects/{project}/checklists/{checklist}/return', [ChecklistController::class, 'returnForAdjustments']);
        Route::post('/projects/{project}/checklists/{checklist}/resubmit', [ChecklistController::class, 'resubmit']);

        // Evaluations
        Route::get('/evaluations', [EvaluationController::class, 'index']);
        Route::post('/projects/{project}/evaluations/assign', [EvaluationController::class, 'assign']);
        Route::get('/evaluations/{evaluation}', [EvaluationController::class, 'show']);
        Route::post('/evaluations/{evaluation}/conflict', [EvaluationController::class, 'declareConflict']);
        Route::post('/evaluations/{evaluation}/scores', [EvaluationController::class, 'saveScores']);
        Route::post('/evaluations/{evaluation}/complete', [EvaluationController::class, 'complete']);
        Route::post('/evaluations/{evaluation}/delegate', [EvaluationController::class, 'delegate']);
        Route::post('/evaluations/{evaluation}/reactivate', [EvaluationController::class, 'reactivate']);

        // Users (admin management + own profile)
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{user}', [UserController::class, 'update']);
        Route::get('/users/roles', [UserController::class, 'roles']);
        Route::get('/users/processes', [UserController::class, 'processes']);
        Route::put('/profile', [UserController::class, 'updateProfile']);
        Route::put('/profile/password', [UserController::class, 'updatePassword']);
        Route::post('/profile/avatar', [UserController::class, 'uploadAvatar']);
        Route::delete('/profile/avatar', [UserController::class, 'deleteAvatar']);

        // Certificates
        Route::get('/certificates', [CertificateController::class, 'index']);
        Route::get('/certificates/eligible-projects', [CertificateController::class, 'eligibleProjects']);
        Route::get('/certificates/{certificate}', [CertificateController::class, 'show']);
        Route::post('/projects/{project}/certificates/generate', [CertificateController::class, 'generate']);

        // Ranking
        Route::get('/ranking', [RankingController::class, 'index']);
        Route::post('/ranking/calculate', [RankingController::class, 'calculate']);
        Route::get('/ranking/evaluators', [RankingController::class, 'evaluators']);

        // Catalogs (read-only)
        Route::prefix('catalogs')->group(function () {
            Route::get('/value-dimensions', [CatalogController::class, 'valueDimensions']);
            Route::get('/innovation-types', [CatalogController::class, 'innovationTypes']);
            Route::get('/expected-impacts', [CatalogController::class, 'expectedImpacts']);
            Route::get('/obstacles', [CatalogController::class, 'obstacles']);
            Route::get('/required-resources', [CatalogController::class, 'requiredResources']);
            Route::get('/talent-profiles', [CatalogController::class, 'talentProfiles']);
            Route::get('/hospital-processes', [CatalogController::class, 'hospitalProcesses']);
            Route::get('/hospital-subprocesses', [CatalogController::class, 'hospitalSubprocesses']);
            Route::get('/activity-types', [CatalogController::class, 'activityTypes']);
            Route::get('/stakeholder-groups', [CatalogController::class, 'stakeholderGroups']);
            Route::get('/checklist-criteria', [CatalogController::class, 'checklistCriteria']);
            Route::get('/evaluation-rubric-criteria', [CatalogController::class, 'evaluationRubricCriteria']);
        });
    });
});
