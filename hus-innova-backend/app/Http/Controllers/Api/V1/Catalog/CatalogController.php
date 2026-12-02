<?php

namespace App\Http\Controllers\Api\V1\Catalog;

use App\Http\Controllers\Controller;
use App\Models\ActivityType;
use App\Models\ChecklistCriterion;
use App\Models\EvaluationRubricCriterion;
use App\Models\ExpectedImpact;
use App\Models\HospitalProcess;
use App\Models\HospitalSubprocess;
use App\Models\InnovationType;
use App\Models\InstitutionalValueDimension;
use App\Models\Obstacle;
use App\Models\RequiredResourceType;
use App\Models\StakeholderGroup;
use App\Models\TalentProfile;
use Illuminate\Http\JsonResponse;

class CatalogController extends Controller
{
    public function valueDimensions(): JsonResponse
    {
        return response()->json(InstitutionalValueDimension::orderBy('sort_order')->get());
    }

    public function innovationTypes(): JsonResponse
    {
        return response()->json(InnovationType::all());
    }

    public function expectedImpacts(): JsonResponse
    {
        return response()->json(ExpectedImpact::all());
    }

    public function obstacles(): JsonResponse
    {
        return response()->json(Obstacle::all());
    }

    public function requiredResources(): JsonResponse
    {
        return response()->json(RequiredResourceType::all());
    }

    public function talentProfiles(): JsonResponse
    {
        return response()->json(TalentProfile::all());
    }

    public function hospitalProcesses(): JsonResponse
    {
        return response()->json(HospitalProcess::where('is_active', true)->orderBy('name')->get());
    }

    public function hospitalSubprocesses(): JsonResponse
    {
        return response()->json(HospitalSubprocess::where('is_active', true)->orderBy('name')->get());
    }

    public function activityTypes(): JsonResponse
    {
        return response()->json(ActivityType::all());
    }

    public function stakeholderGroups(): JsonResponse
    {
        return response()->json(StakeholderGroup::all());
    }

    public function checklistCriteria(): JsonResponse
    {
        return response()->json(ChecklistCriterion::orderBy('sort_order')->get());
    }

    public function evaluationRubricCriteria(): JsonResponse
    {
        return response()->json(EvaluationRubricCriterion::orderBy('sort_order')->get());
    }
}
