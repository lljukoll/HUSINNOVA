import { useQuery } from '@tanstack/react-query';
import { catalogService } from '@/services/catalog.service';

const opts = { staleTime: 1000 * 60 * 30 }; // 30 min - catalogs rarely change

export const useValueDimensions   = () => useQuery({ queryKey: ['catalogs', 'value-dimensions'], queryFn: catalogService.valueDimensions, ...opts });
export const useInnovationTypes   = () => useQuery({ queryKey: ['catalogs', 'innovation-types'], queryFn: catalogService.innovationTypes, ...opts });
export const useExpectedImpacts   = () => useQuery({ queryKey: ['catalogs', 'expected-impacts'], queryFn: catalogService.expectedImpacts, ...opts });
export const useObstacles         = () => useQuery({ queryKey: ['catalogs', 'obstacles'], queryFn: catalogService.obstacles, ...opts });
export const useRequiredResources = () => useQuery({ queryKey: ['catalogs', 'required-resources'], queryFn: catalogService.requiredResources, ...opts });
export const useTalentProfiles    = () => useQuery({ queryKey: ['catalogs', 'talent-profiles'], queryFn: catalogService.talentProfiles, ...opts });
export const useHospitalProcesses    = () => useQuery({ queryKey: ['catalogs', 'hospital-processes'], queryFn: catalogService.hospitalProcesses, ...opts });
export const useHospitalSubprocesses = () => useQuery({ queryKey: ['catalogs', 'hospital-subprocesses'], queryFn: catalogService.hospitalSubprocesses, ...opts });
export const useActivityTypes     = () => useQuery({ queryKey: ['catalogs', 'activity-types'], queryFn: catalogService.activityTypes, ...opts });
export const useStakeholderGroups = () => useQuery({ queryKey: ['catalogs', 'stakeholder-groups'], queryFn: catalogService.stakeholderGroups, ...opts });
export const useChecklistCriteria = () => useQuery({ queryKey: ['catalogs', 'checklist-criteria'], queryFn: catalogService.checklistCriteria, ...opts });
export const useEvaluationRubricCriteria = () => useQuery({ queryKey: ['catalogs', 'evaluation-rubric-criteria'], queryFn: catalogService.evaluationRubricCriteria, ...opts });
