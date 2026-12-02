import api from '@/lib/axios';
import type { CatalogItem } from '@/types/api.types';

const getCatalog = (endpoint: string) =>
  api.get<CatalogItem[]>(`/v1/catalogs/${endpoint}`).then(res => res.data);

export const catalogService = {
  valueDimensions: ()       => getCatalog('value-dimensions'),
  innovationTypes: ()       => getCatalog('innovation-types'),
  expectedImpacts: ()       => getCatalog('expected-impacts'),
  obstacles: ()             => getCatalog('obstacles'),
  requiredResources: ()     => getCatalog('required-resources'),
  talentProfiles: ()        => getCatalog('talent-profiles'),
  hospitalProcesses: ()     => getCatalog('hospital-processes'),
  hospitalSubprocesses: ()  => getCatalog('hospital-subprocesses'),
  activityTypes: ()         => getCatalog('activity-types'),
  stakeholderGroups: ()     => getCatalog('stakeholder-groups'),
  checklistCriteria: ()     => getCatalog('checklist-criteria'),
  evaluationRubricCriteria: () => getCatalog('evaluation-rubric-criteria'),
};
