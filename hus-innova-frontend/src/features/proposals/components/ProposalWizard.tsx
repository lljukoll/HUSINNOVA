import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, Send, Save, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCreateProposal, useSubmitProposal } from '@/hooks/useProposals';
import {
  useValueDimensions,
  useInnovationTypes,
  useExpectedImpacts,
  useObstacles,
  useRequiredResources,
  useTalentProfiles,
  useHospitalProcesses,
  useHospitalSubprocesses,
} from '@/hooks/useCatalogs';
import { useAuthStore } from '@/stores/authStore';
import { WizardStepIndicator } from './WizardStepIndicator';
import { ROUTES } from '@/config/routes';
import type { ProposalFormData } from '@/types/proposal.types';

const proposalSchema = z.object({
  title: z.string().min(5, 'Mínimo 5 caracteres').max(140, 'Máximo 140 caracteres'),
  description: z.string().min(20, 'Mínimo 20 caracteres'),
  institutional_email: z.string().email('Correo inválido'),
  proposed_solution: z.string().min(20, 'Mínimo 20 caracteres'),
  expected_benefit: z.string().min(20, 'Mínimo 20 caracteres'),
  innovation_approach_type: z.enum(['new_need', 'existing_need', 'improvement']),
  innovation_approach_explanation: z.string().default(''),
  hospital_process_id: z.number({ error: 'Seleccione un proceso' }).positive(),
  hospital_subprocess_id: z.number().nullable().optional(),
  execution_timeline: z.string().min(1, 'Fecha requerida'),
  value_dimension_ids: z.array(z.number()).min(1, 'Seleccione al menos una dimensión'),
  innovation_type_ids: z.array(z.number()).min(1, 'Seleccione al menos un tipo'),
  expected_impact_ids: z.array(z.number()).min(1, 'Seleccione al menos un impacto'),
  obstacle_ids: z.array(z.object({ id: z.number(), justification: z.string() })).default([]),
  required_resource_ids: z.array(z.number()).default([]),
  talent_profile_ids: z.array(z.number()).default([]),
  talent_profile_invitations: z.array(z.object({
    talent_profile_id: z.number(),
    email: z.string().email('Correo inválido'),
  })).min(1, 'Debes invitar al menos un colaborador').default([]),
  public_matrix_efficiency: z.number().int().min(1).max(5).nullable().optional(),
  public_matrix_user_experience: z.number().int().min(1).max(5).nullable().optional(),
  public_matrix_cost_effectiveness: z.number().int().min(1).max(5).nullable().optional(),
  public_matrix_social_appropriation: z.number().int().min(1).max(5).nullable().optional(),
  public_matrix_scalability: z.number().int().min(1).max(5).nullable().optional(),
});

type FormValues = z.infer<typeof proposalSchema>;

const stepFields: (keyof FormValues)[][] = [
  ['title', 'description', 'institutional_email'],
  ['proposed_solution', 'expected_benefit'],
  ['innovation_approach_type'],
  ['hospital_process_id', 'execution_timeline'],
  ['value_dimension_ids'],
  ['innovation_type_ids', 'expected_impact_ids'],
  ['obstacle_ids'],
  ['required_resource_ids', 'talent_profile_ids', 'talent_profile_invitations'],
  ['public_matrix_efficiency', 'public_matrix_user_experience', 'public_matrix_cost_effectiveness', 'public_matrix_social_appropriation', 'public_matrix_scalability'],
];

export function ProposalWizard() {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const createMutation = useCreateProposal();
  const submitMutation = useSubmitProposal();

  const { data: valueDimensions } = useValueDimensions();
  const { data: innovationTypes } = useInnovationTypes();
  const { data: expectedImpacts } = useExpectedImpacts();
  const { data: obstacles } = useObstacles();
  const { data: requiredResources } = useRequiredResources();
  const { data: talentProfiles } = useTalentProfiles();
  const { data: hospitalProcesses } = useHospitalProcesses();
  const { data: hospitalSubprocesses } = useHospitalSubprocesses();

  const {
    register,
    handleSubmit,
    control,
    trigger,
    watch,
    setValue,
    formState: { errors },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = useForm<FormValues>({
    resolver: zodResolver(proposalSchema) as any,
    defaultValues: {
      institutional_email: user?.institutional_email ?? '',
      innovation_approach_type: 'new_need',
      value_dimension_ids: [],
      innovation_type_ids: [],
      expected_impact_ids: [],
      obstacle_ids: [],
      required_resource_ids: [],
      talent_profile_ids: [],
      talent_profile_invitations: [],
      public_matrix_efficiency: null,
      public_matrix_user_experience: null,
      public_matrix_cost_effectiveness: null,
      public_matrix_social_appropriation: null,
      public_matrix_scalability: null,
    },
  });

  const totalSteps = 9;

  const nextStep = async () => {
    const fields = stepFields[step - 1];
    const valid = await trigger(fields);
    if (valid && step < totalSteps) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const onSaveDraft = handleSubmit((data) => {
    createMutation.mutate(data as unknown as ProposalFormData, {
      onSuccess: () => {
        toast.success('Propuesta guardada como borrador');
        navigate(ROUTES.PROPOSALS);
      },
      onError: () => toast.error('Error al guardar la propuesta'),
    });
  });

  const onSubmit = handleSubmit((data) => {
    createMutation.mutate(data as unknown as ProposalFormData, {
      onSuccess: (created) => {
        submitMutation.mutate(created.id, {
          onSuccess: () => {
            toast.success('Propuesta enviada exitosamente');
            navigate(ROUTES.PROPOSALS);
          },
          onError: () => toast.error('Propuesta guardada pero no se pudo enviar'),
        });
      },
      onError: () => toast.error('Error al guardar la propuesta'),
    });
  });

  const toggleArrayValue = (field: keyof FormValues, value: number) => {
    const current = (watch(field) as number[]) || [];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    setValue(field, next, { shouldValidate: true });
  };

  const toggleObstacle = (obstacleId: number) => {
    const current = watch('obstacle_ids') || [];
    const exists = current.find((o) => o.id === obstacleId);
    const next = exists
      ? current.filter((o) => o.id !== obstacleId)
      : [...current, { id: obstacleId, justification: '' }];
    setValue('obstacle_ids', next);
  };

  const toggleTalentProfile = (profileId: number) => {
    const currentIds = (watch('talent_profile_ids') || []);
    const currentInvites = (watch('talent_profile_invitations') || []);
    if (currentIds.includes(profileId)) {
      setValue('talent_profile_ids', currentIds.filter((id) => id !== profileId), { shouldValidate: true });
      setValue('talent_profile_invitations', currentInvites.filter((i) => i.talent_profile_id !== profileId), { shouldValidate: true });
    } else {
      setValue('talent_profile_ids', [...currentIds, profileId], { shouldValidate: true });
      setValue('talent_profile_invitations', [...currentInvites, { talent_profile_id: profileId, email: '' }], { shouldValidate: true });
    }
  };

  const setInvitationEmail = (profileId: number, email: string) => {
    const current = watch('talent_profile_invitations') || [];
    setValue(
      'talent_profile_invitations',
      current.map((i) => i.talent_profile_id === profileId ? { ...i, email } : i),
      { shouldValidate: true }
    );
  };

  const setObstacleJustification = (obstacleId: number, justification: string) => {
    const current = watch('obstacle_ids') || [];
    setValue(
      'obstacle_ids',
      current.map((o) => (o.id === obstacleId ? { ...o, justification } : o))
    );
  };

  const isLoading = createMutation.isPending || submitMutation.isPending;

  return (
    <div className="max-w-3xl mx-auto">
      <WizardStepIndicator currentStep={step} />

      <div key={step} className="bg-white rounded-lg border border-[hsl(var(--border))] p-6">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Información Básica</h2>
            <div>
              <label className="block text-sm font-medium mb-1">Título de la propuesta *</label>
              <input
                {...register('title')}
                className={cn('w-full px-3 py-2 border rounded-lg text-sm', errors.title ? 'border-red-400' : 'border-[hsl(var(--border))]')}
                placeholder="Título conciso de tu propuesta (máx. 140 caracteres)"
                maxLength={140}
              />
              <div className="flex justify-between mt-1">
                {errors.title && <p className="text-xs text-red-500">{errors.title.message}</p>}
                <p className="text-xs text-[hsl(var(--muted-foreground))] ml-auto">{(watch('title') || '').length}/140</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Descripción del problema *</label>
              <textarea
                {...register('description')}
                rows={4}
                className={cn('w-full px-3 py-2 border rounded-lg text-sm', errors.description ? 'border-red-400' : 'border-[hsl(var(--border))]')}
                placeholder="Describe el problema o necesidad que motiva tu propuesta"
              />
              {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Correo institucional *</label>
              <input
                {...register('institutional_email')}
                type="email"
                className={cn('w-full px-3 py-2 border rounded-lg text-sm', errors.institutional_email ? 'border-red-400' : 'border-[hsl(var(--border))]')}
              />
              {errors.institutional_email && <p className="text-xs text-red-500 mt-1">{errors.institutional_email.message}</p>}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Problema y Solución</h2>
            <div>
              <label className="block text-sm font-medium mb-1">Solución propuesta *</label>
              <textarea
                {...register('proposed_solution')}
                rows={5}
                className={cn('w-full px-3 py-2 border rounded-lg text-sm', errors.proposed_solution ? 'border-red-400' : 'border-[hsl(var(--border))]')}
                placeholder="Describe tu solución propuesta en detalle"
              />
              {errors.proposed_solution && <p className="text-xs text-red-500 mt-1">{errors.proposed_solution.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Beneficio esperado *</label>
              <textarea
                {...register('expected_benefit')}
                rows={4}
                className={cn('w-full px-3 py-2 border rounded-lg text-sm', errors.expected_benefit ? 'border-red-400' : 'border-[hsl(var(--border))]')}
                placeholder="¿Qué beneficios concretos esperas lograr?"
              />
              {errors.expected_benefit && <p className="text-xs text-red-500 mt-1">{errors.expected_benefit.message}</p>}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Enfoque de Innovación</h2>
            <div>
              <label className="block text-sm font-medium mb-2">Tipo de enfoque *</label>
              <div className="space-y-2">
                {[
                  { value: 'new_need', label: 'Necesidad nueva', desc: 'Se identifica una necesidad no atendida previamente' },
                  { value: 'existing_need', label: 'Necesidad existente', desc: 'Se aborda una necesidad conocida con un nuevo enfoque' },
                  { value: 'improvement', label: 'Mejora', desc: 'Se mejora un proceso o servicio ya existente' },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={cn(
                      'flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors',
                      watch('innovation_approach_type') === option.value
                        ? 'border-[hsl(var(--primary))] bg-blue-50'
                        : 'border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]'
                    )}
                  >
                    <input
                      type="radio"
                      {...register('innovation_approach_type')}
                      value={option.value}
                      className="mt-1"
                    />
                    <div>
                      <p className="text-sm font-medium">{option.label}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">{option.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Explicación del enfoque</label>
              <textarea
                {...register('innovation_approach_explanation')}
                rows={3}
                className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm"
                placeholder="Explica cómo se aplica este enfoque a tu propuesta (opcional)"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Proceso Hospitalario y Fecha de Finalización</h2>
            <div>
              <label className="block text-sm font-medium mb-1">Proceso hospitalario *</label>
              <Controller
                name="hospital_process_id"
                control={control}
                render={({ field }) => (
                  <select
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                    className={cn('w-full px-3 py-2 border rounded-lg text-sm', errors.hospital_process_id ? 'border-red-400' : 'border-[hsl(var(--border))]')}
                  >
                    <option value="">Seleccione un proceso...</option>
                    {hospitalProcesses?.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                )}
              />
              {errors.hospital_process_id && <p className="text-xs text-red-500 mt-1">{errors.hospital_process_id.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Subproceso</label>
              <Controller
                name="hospital_subprocess_id"
                control={control}
                render={({ field }) => (
                  <select
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                    className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm"
                  >
                    <option value="">Seleccione un subproceso...</option>
                    {hospitalSubprocesses?.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                )}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Fecha finalización del proyecto *</label>
              <input
                {...register('execution_timeline')}
                type="date"
                className={cn('w-full px-3 py-2 border rounded-lg text-sm', errors.execution_timeline ? 'border-red-400' : 'border-[hsl(var(--border))]')}
              />
              {errors.execution_timeline && <p className="text-xs text-red-500 mt-1">{errors.execution_timeline.message}</p>}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Dimensiones de Valor Institucional</h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Selecciona las dimensiones de valor que aplican a tu propuesta *</p>
            {errors.value_dimension_ids && <p className="text-xs text-red-500">{errors.value_dimension_ids.message}</p>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {valueDimensions?.map((dim) => (
                <label
                  key={dim.id}
                  className={cn(
                    'flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors',
                    (watch('value_dimension_ids') || []).includes(dim.id)
                      ? 'border-[hsl(var(--primary))] bg-blue-50'
                      : 'border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={(watch('value_dimension_ids') || []).includes(dim.id)}
                    onChange={() => toggleArrayValue('value_dimension_ids', dim.id)}
                    className="rounded"
                  />
                  <span className="text-sm">{dim.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-6">
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Tipo de Innovación</h2>
              {errors.innovation_type_ids && <p className="text-xs text-red-500">{errors.innovation_type_ids.message}</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {innovationTypes?.map((type) => (
                  <label
                    key={type.id}
                    className={cn(
                      'flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors',
                      (watch('innovation_type_ids') || []).includes(type.id)
                        ? 'border-[hsl(var(--primary))] bg-blue-50'
                        : 'border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={(watch('innovation_type_ids') || []).includes(type.id)}
                      onChange={() => toggleArrayValue('innovation_type_ids', type.id)}
                      className="rounded"
                    />
                    <span className="text-sm">{type.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Impactos Esperados</h2>
              {errors.expected_impact_ids && <p className="text-xs text-red-500">{errors.expected_impact_ids.message}</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {expectedImpacts?.map((impact) => (
                  <label
                    key={impact.id}
                    className={cn(
                      'flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors',
                      (watch('expected_impact_ids') || []).includes(impact.id)
                        ? 'border-[hsl(var(--primary))] bg-blue-50'
                        : 'border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={(watch('expected_impact_ids') || []).includes(impact.id)}
                      onChange={() => toggleArrayValue('expected_impact_ids', impact.id)}
                      className="rounded"
                    />
                    <span className="text-sm">{impact.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Obstáculos Identificados</h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Selecciona los obstáculos que puedes anticipar (opcional)</p>
            <div className="space-y-3">
              {obstacles?.map((obstacle) => {
                const selected = (watch('obstacle_ids') || []).find((o) => o.id === obstacle.id);
                return (
                  <div key={obstacle.id} className={cn('border rounded-lg transition-colors', selected ? 'border-[hsl(var(--primary))] bg-blue-50' : 'border-[hsl(var(--border))]')}>
                    <label className="flex items-center gap-3 p-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!selected}
                        onChange={() => toggleObstacle(obstacle.id)}
                        className="rounded"
                      />
                      <span className="text-sm">{obstacle.name}</span>
                    </label>
                    {selected && (
                      <div className="px-3 pb-3">
                        <textarea
                          value={selected.justification}
                          onChange={(e) => setObstacleJustification(obstacle.id, e.target.value)}
                          rows={2}
                          className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm"
                          placeholder="Justificación (opcional)"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {step === 8 && (
          <div className="space-y-6">
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Recursos Requeridos</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {requiredResources?.map((res) => (
                  <label
                    key={res.id}
                    className={cn(
                      'flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors',
                      (watch('required_resource_ids') || []).includes(res.id)
                        ? 'border-[hsl(var(--primary))] bg-blue-50'
                        : 'border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={(watch('required_resource_ids') || []).includes(res.id)}
                      onChange={() => toggleArrayValue('required_resource_ids', res.id)}
                      className="rounded"
                    />
                    <span className="text-sm">{res.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <h2 className="text-lg font-semibold">Perfiles de Talento e Invitaciones</h2>
                <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
                  Selecciona el perfil que necesitas e ingresa el correo del colaborador que quieres invitar.
                  Se le enviará un correo para que acepte o rechace. <strong>Mínimo 1 invitado requerido.</strong>
                </p>
              </div>
              {(errors.talent_profile_invitations as any)?.message && (
                <p className="text-xs text-red-500">
                  {(errors.talent_profile_invitations as any).message}
                </p>
              )}
              {(errors.talent_profile_invitations as any)?.root?.message && (
                <p className="text-xs text-red-500">
                  {(errors.talent_profile_invitations as any).root.message}
                </p>
              )}
              <div className="space-y-2">
                {talentProfiles?.map((profile) => {
                  const isSelected = (watch('talent_profile_ids') || []).includes(profile.id);
                  const invitation = (watch('talent_profile_invitations') || []).find(
                    (i) => i.talent_profile_id === profile.id
                  );
                  const emailError: string | undefined = (errors.talent_profile_invitations as any)?.[
                    (watch('talent_profile_invitations') || []).findIndex((i) => i.talent_profile_id === profile.id)
                  ]?.email?.message;

                  return (
                    <div
                      key={profile.id}
                      className={cn(
                        'border rounded-lg transition-colors',
                        isSelected ? 'border-[hsl(var(--primary))] bg-blue-50' : 'border-[hsl(var(--border))]'
                      )}
                    >
                      <label className="flex items-center gap-3 p-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleTalentProfile(profile.id)}
                          className="rounded"
                        />
                        <span className="text-sm font-medium">{profile.name}</span>
                      </label>
                      {isSelected && (
                        <div className="px-3 pb-3">
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
                            <input
                              type="email"
                              value={invitation?.email ?? ''}
                              onChange={(e) => setInvitationEmail(profile.id, e.target.value)}
                              placeholder="correo@hus.gov.co"
                              className={cn(
                                'w-full pl-9 pr-3 py-2 border rounded-lg text-sm',
                                emailError ? 'border-red-400' : 'border-[hsl(var(--border))]'
                              )}
                            />
                          </div>
                          {emailError && (
                            <p className="text-xs text-red-500 mt-1">{emailError}</p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 9 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold">Matriz de Valor Público e Impacto</h2>
              <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
                Evalúa tu propuesta en cada dimensión del 1 al 5.
              </p>
            </div>

            <div className="text-xs text-[hsl(var(--muted-foreground))] bg-[hsl(var(--muted))] rounded-lg p-3 space-y-1">
              <p><strong>1–2:</strong> Innovación con impacto bajo (requiere ajustes)</p>
              <p><strong>3–4:</strong> Innovación exitosa con impacto positivo</p>
              <p><strong>5:</strong> Innovación de alto impacto / Candidata a ser "Mejor Práctica Institucional"</p>
            </div>

            {([
              { field: 'public_matrix_efficiency' as const, label: 'Eficiencia en el Proceso', question: '¿Se redujeron pasos, tiempos de respuesta o trámites administrativos?' },
              { field: 'public_matrix_user_experience' as const, label: 'Experiencia del Usuario', question: '¿Hay mejora en la satisfacción, seguridad del paciente o humanización?' },
              { field: 'public_matrix_cost_effectiveness' as const, label: 'Costo-Efectividad', question: '¿La solución optimiza el uso de recursos (financieros, insumos, energía)?' },
              { field: 'public_matrix_social_appropriation' as const, label: 'Apropiación Social', question: '¿El personal asistencial/administrativo usa la solución de forma voluntaria y constante?' },
              { field: 'public_matrix_scalability' as const, label: 'Escalabilidad', question: '¿Tiene potencial para ser replicada en otros servicios o sedes del HUS?' },
            ] as const).map(({ field, label, question }) => {
              const val = watch(field) as number | null | undefined;
              return (
                <div key={field} className="border border-[hsl(var(--border))] rounded-lg p-4 space-y-3">
                  <div>
                    <p className="font-medium text-sm">{label}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{question}</p>
                  </div>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setValue(field, val === n ? null : n, { shouldValidate: true })}
                        className={cn(
                          'w-10 h-10 rounded-full border-2 text-sm font-bold transition-colors',
                          val === n
                            ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-white'
                            : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--primary))] hover:text-[hsl(var(--primary))]'
                        )}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  {val && (
                    <p className={cn('text-xs font-medium', val <= 2 ? 'text-amber-600' : val <= 4 ? 'text-blue-600' : 'text-green-600')}>
                      {val <= 2 ? 'Innovación con impacto bajo (requiere ajustes)' : val <= 4 ? 'Innovación exitosa con impacto positivo' : 'Innovación de alto impacto / Candidata a "Mejor Práctica Institucional"'}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between mt-8 pt-4 border-t border-[hsl(var(--border))]">
          <button
            type="button"
            onClick={prevStep}
            disabled={step === 1}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            Anterior
          </button>

          <div className="flex gap-2">
            {step === totalSteps ? (
              <>
                <button
                  type="button"
                  onClick={onSaveDraft}
                  disabled={isLoading}
                  className="flex items-center gap-2 px-4 py-2 border border-[hsl(var(--border))] rounded-lg text-sm font-medium hover:bg-[hsl(var(--muted))] disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  Guardar Borrador
                </button>
                <button
                  type="button"
                  onClick={onSubmit}
                  disabled={isLoading}
                  className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  Enviar Propuesta
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={nextStep}
                className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90"
              >
                Siguiente
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
