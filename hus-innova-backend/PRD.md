# PRD — HUS Innova Backend

## 1. Resumen Ejecutivo

**HUS Innova** es una plataforma web institucional para la gestión integral de iniciativas de innovación dentro del **Hospital Universitario de la Samaritana (HUS)**. El sistema permite a los colaboradores del hospital proponer, desarrollar, validar y reconocer proyectos de innovación, articulando todo el ciclo de vida desde la idea inicial hasta la certificación de los participantes.

Este documento describe los requisitos del componente **backend** (API REST), construido sobre **Laravel 13 + PHP 8.3** con autenticación basada en tokens (Laravel Sanctum), que sirve como núcleo de servicios para una aplicación frontend SPA (TypeScript + Vite).

---

## 2. Objetivos del Producto

### 2.1 Objetivo general
Centralizar y automatizar el ciclo completo de innovación hospitalaria: captura de propuestas, conformación de equipos, ejecución de proyectos, evaluación por jurados y reconocimiento institucional.

### 2.2 Objetivos específicos
1. Estandarizar el proceso de presentación y evaluación de propuestas.
2. Permitir el seguimiento transparente del progreso de cada proyecto.
3. Soportar evaluaciones rigurosas con rúbricas multicriterio y manejo de conflictos de interés.
4. Reconocer formalmente la participación mediante certificados generados automáticamente.
5. Generar rankings basados en criterios objetivos para incentivar la participación.

---

## 3. Alcance

### 3.1 En el alcance
- API REST versionada (`/api/v1/...`) que cubre autenticación, propuestas, proyectos, bitácora, autoevaluación, validación, checklists, evaluaciones, certificados, ranking, notificaciones y catálogos.
- Gestión de usuarios y roles administrativos.
- Invitaciones tokenizadas para colaboradores externos.
- Workflow de estados con transiciones controladas (state machine) para propuestas, proyectos, evaluaciones y checklists.
- Notificaciones in-app, recordatorios por correo y comando programado para SLA de evaluaciones.

### 3.2 Fuera del alcance (en esta versión)
- Aplicación móvil nativa.
- Integraciones SSO con sistemas hospitalarios externos.
- Reportes ejecutivos avanzados / BI.
- Pagos o premios monetarios automatizados.

---

## 4. Stack Tecnológico

| Capa | Tecnología |
|---|---|
| Lenguaje | PHP 8.3 |
| Framework | Laravel 13 |
| Autenticación | Laravel Sanctum 4 (token-based) |
| Base de datos | MySQL / SQLite (driver configurable) |
| ORM | Eloquent |
| Bundler de assets | Vite |
| Tests | PHPUnit 12, Mockery, Faker |
| Tooling DX | Laravel Pail (logs), Pint (linter), Tinker (REPL), Collision |

---

## 5. Roles y Personas

| Rol | Descripción |
|---|---|
| **Administrador** | Gestiona usuarios, roles, catálogos y supervisa todo el ciclo. |
| **Innovador / Líder de proyecto** | Crea propuestas, conforma equipo, mantiene bitácora y autoevalúa el proyecto. |
| **Co-creador** | Miembro del equipo que aporta al desarrollo del proyecto. |
| **Comité de Innovación** | Revisa propuestas, aprueba o rechaza con checklist, asigna evaluadores. |
| **Evaluador (Jurado)** | Evalúa proyectos finalizados con rúbrica multicriterio. |
| **Invitado externo** | Acepta o rechaza una invitación para vincularse a una propuesta. |

---

## 6. Dominio del Negocio

### 6.1 Entidades principales
- **Proposal** — propuesta de innovación (idea inicial).
- **Project** — propuesta aprobada en ejecución.
- **ProjectMember** — miembro del equipo (Líder o Co-creador).
- **ProposalInvitation** — invitación tokenizada para sumarse a una propuesta.
- **JoinRequest** — solicitud de un usuario para unirse a un proyecto.
- **LogbookEntry** — entrada de bitácora del proyecto (con archivos adjuntos).
- **ProjectSelfEvaluation** — autoevaluación de la matriz de valor público.
- **ValidationReport** — informe de validación del proyecto.
- **Checklist / ChecklistItem / ChecklistCriterion** — listas de verificación con criterios.
- **Evaluation / EvaluationScore / EvaluationRubricCriterion** — evaluaciones con rúbrica.
- **EvaluationRanking** — ranking calculado a partir de puntajes.
- **Certificate** — certificado de participación generado.
- **User / Role** — usuarios y roles del sistema.

### 6.2 Catálogos de referencia
Tablas read-only que alimentan formularios y reglas:
`InstitutionalValueDimension`, `InnovationType`, `ExpectedImpact`, `Obstacle`, `RequiredResourceType`, `TalentProfile`, `HospitalProcess`, `HospitalSubprocess`, `ActivityType`, `StakeholderGroup`, `ChecklistCriterion`, `EvaluationRubricCriterion`.

### 6.3 Estados del ciclo de vida

**ProposalStatus** (14 estados):
`draft → submitted → under_review → (accepted | rejected | in_checklist) → in_adjustments → in_progress → prototyping → validation → finished → in_evaluation → evaluated → recognized`

**ProjectProgressState** (4 fases secuenciales):
`team_formed → prototyping → validation → finished`

**EvaluationStatus**: `pending | in_progress | completed | blocked | delegated | expired`

**ChecklistStatus**: `pending | compliant | non_compliant | in_adjustments`

**Otros enums**: `MemberRole` (leader, co_creator), `TrafficLight` (green, yellow, red), `InnovationApproachType` (new_need, existing_need, improvement), `JoinRequestStatus` (pending, accepted, rejected).

---

## 7. Requisitos Funcionales

### RF-01 — Autenticación y Sesión
- Registro de usuarios con email y contraseña.
- Login emitiendo token Sanctum.
- Logout que revoca el token actual.
- Recuperación de contraseña por email (forgot/reset).
- Endpoint `me` para obtener el usuario autenticado.
- Aceptación obligatoria de política de tratamiento de datos antes de operar.

### RF-02 — Gestión de Propuestas
- CRUD completo sobre propuestas (`apiResource`).
- Envío formal con `submit` (transición Draft → Submitted).
- Transiciones de estado controladas vía endpoint `transition` (state machine que valida transiciones permitidas y lanza `InvalidStateTransitionException` ante movimientos inválidos).
- Rechazo con checklist asociado: `reject-with-checklist` adjunta los items que el proponente debe corregir.

### RF-03 — Invitaciones a Propuestas
- Endpoints públicos (sin auth) basados en token único:
  - `GET /invitations/{token}` para visualizar la invitación.
  - `POST /invitations/{token}/respond` para aceptar o rechazar.

### RF-04 — Gestión de Proyectos
- Listado, creación y consulta de proyectos.
- Actualización del estado de progreso (`team_formed` → `finished`) — solo permite avanzar al estado siguiente.
- Adición y remoción de miembros del equipo con rol (Leader / CoCreator).

### RF-05 — Bitácora del Proyecto (Logbook)
- Entradas anidadas por proyecto, con soporte para archivos adjuntos (`LogbookEntryFile`).
- Operaciones: listar, crear, ver detalle, eliminar.

### RF-06 — Autoevaluación de Valor Público
- Por proyecto: una sola autoevaluación que el líder completa diligenciando la matriz de dimensiones de valor institucional.
- `GET` para consultar y `POST` para crear/actualizar (upsert).

### RF-07 — Reporte de Validación
- Por proyecto: informe de validación con indicadores.
- CRUD: `show`, `store`, `update`, y `submit` para envío formal.

### RF-08 — Checklists
- CRUD sobre checklists asociados a proyectos.
- `return` — devuelve el checklist al líder para ajustes (registra `ChecklistAdjustmentLog`).
- `resubmit` — reenvía el checklist tras los ajustes.

### RF-09 — Evaluaciones (Jurado)
- Listado de evaluaciones del usuario autenticado.
- Asignación masiva de evaluadores a un proyecto.
- Detalle de evaluación con rúbrica.
- Declaración de conflicto de interés (transición a `Blocked`).
- Guardado de puntajes por criterio.
- Cierre con `complete`.
- Delegación a otro evaluador.
- Reactivación de evaluaciones expiradas.
- Comando programado `CheckEvaluationSla` que vence evaluaciones fuera de SLA.

### RF-10 — Gestión de Usuarios
- Endpoints administrativos: listar, crear, actualizar usuarios.
- Listado de roles disponibles y procesos hospitalarios.
- Perfil propio: actualizar datos, cambiar contraseña, subir/eliminar avatar.

### RF-11 — Certificados
- Listado de certificados del usuario autenticado.
- Listado de proyectos elegibles para emisión de certificado.
- Detalle de certificado.
- Generación de certificados para todos los miembros de un proyecto finalizado y reconocido.

### RF-12 — Ranking
- Listado del ranking actual (cacheado).
- Recálculo bajo demanda (`/ranking/calculate`).
- Listado de evaluadores que han participado.

### RF-13 — Catálogos de Referencia
- 12 endpoints read-only bajo `/api/v1/catalogs/...` que entregan los datos maestros para alimentar formularios del frontend.

### RF-14 — Notificaciones
- Listado de notificaciones del usuario.
- Marcar una notificación como leída.
- Marcar todas como leídas.

### RF-15 — Dashboard
- Endpoint `summary` que entrega métricas y agregados según el rol del usuario.

---

## 8. Requisitos No Funcionales

| ID | Categoría | Requisito |
|---|---|---|
| RNF-01 | **Seguridad** | Toda ruta protegida exige token Sanctum (`auth:sanctum`); las dos únicas rutas públicas son las invitaciones por token y los endpoints de auth no protegidos. |
| RNF-02 | **Validación** | Toda entrada se valida vía Form Requests (`app/Http/Requests`) antes de llegar al controlador. |
| RNF-03 | **Auditoría** | Acciones críticas (transiciones, ajustes de checklist) se registran en `AuditLog` y `ChecklistAdjustmentLog`. |
| RNF-04 | **Versionado de API** | Todos los endpoints viven bajo el prefijo `/api/v1`; cambios incompatibles requieren `/api/v2`. |
| RNF-05 | **Consistencia transaccional** | Transiciones de estado y operaciones multi-entidad se ejecutan dentro de transacciones de base de datos. |
| RNF-06 | **Internacionalización** | Labels expuestos al usuario están en español (etiquetas de los enums). |
| RNF-07 | **Tasa de respuesta** | Endpoints de catálogo y ranking deben aprovechar caché (lectura frecuente). |
| RNF-08 | **Cobertura de pruebas** | Suite PHPUnit en `tests/`; objetivo: feature tests por endpoint + unit tests por servicio. |
| RNF-09 | **Privacidad** | Aceptación obligatoria de política de datos antes de operar (`accept-data-policy`). |
| RNF-10 | **Tareas programadas** | `CheckEvaluationSla` corre por scheduler para vencer evaluaciones expiradas. |

---

## 9. Modelo de Datos (alto nivel)

```
User ──< ProjectMember >── Project ──┐
 │                          │        ├──< LogbookEntry ──< LogbookEntryFile
 │                          │        ├── ProjectSelfEvaluation
 │                          │        ├── ValidationReport ──< ValidationIndicator
 │                          │        ├──< Checklist ──< ChecklistItem ── ChecklistCriterion
 │                          │        ├──< Evaluation ──< EvaluationScore ── EvaluationRubricCriterion
 │                          │        ├──< Certificate
 │                          │        └──< JoinRequest
 │                          │
 │                          └── (originada en) Proposal ──< ProposalInvitation
 │
 ├── Role
 ├── Department
 └──< Notification (laravel/notifications)

Catálogos read-only:
  InstitutionalValueDimension, InnovationType, ExpectedImpact, Obstacle,
  RequiredResourceType, TalentProfile, HospitalProcess ──< HospitalSubprocess,
  ActivityType, StakeholderGroup
```

---

## 10. Arquitectura de la API

- **Convención REST** con `apiResource` donde aplica.
- **Versionado** por prefijo: `/api/v1/...`.
- **Recursos anidados** (Logbook, Checklists, Evaluations, ValidationReport, SelfEvaluation) bajo `/projects/{project}/...`.
- **Resources Eloquent** (`app/Http/Resources`) serializan respuestas.
- **Form Requests** (`app/Http/Requests`) encapsulan validaciones.
- **Servicios** (`app/Services`) concentran reglas de negocio (transiciones de estado, cálculo de ranking, generación de certificados).
- **Policies** (`app/Policies`) controlan autorización por recurso.

---

## 11. Eventos de Estado y Reglas de Negocio Clave

### 11.1 Transición de propuesta
- Solo el comité puede mover de `submitted` a `accepted | rejected | in_checklist`.
- `in_checklist → in_adjustments` requiere checklist `non_compliant`.
- `in_adjustments → submitted` solo por el líder vía `resubmit`.

### 11.2 Avance de proyecto
- `ProjectProgressState` solo permite avanzar al estado retornado por `next()`; saltar estados lanza `InvalidStateTransitionException`.
- Al llegar a `finished`, la propuesta asociada pasa a `evaluated` o `recognized` según evaluaciones.

### 11.3 Evaluación
- Una evaluación en `Pending` o `InProgress` puede pasar a `Blocked` (conflicto), `Delegated` o `Completed`.
- `CheckEvaluationSla` mueve evaluaciones vencidas a `Expired`.
- El ranking se recalcula tras cada `complete`.

### 11.4 Certificación
- Solo proyectos en estado `finished` con propuesta `recognized` son elegibles.
- Generar emite un certificado por miembro activo del proyecto.

---

## 12. Endpoints (resumen)

### Auth (público)
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`

### Auth (protegido)
- `POST /api/v1/auth/logout`
- `GET  /api/v1/auth/me`
- `POST /api/v1/auth/accept-data-policy`

### Invitaciones (público)
- `GET  /api/v1/invitations/{token}`
- `POST /api/v1/invitations/{token}/respond`

### Propuestas, Proyectos, Bitácora, Autoevaluación, Validación, Checklists, Evaluaciones, Usuarios, Certificados, Ranking, Catálogos, Notificaciones, Dashboard
> Detalle completo en `routes/api.php` y en `testsprite_tests/tmp/code_summary.yaml` (sección `features → endpoints`).

---

## 13. Criterios de Aceptación

1. **Autenticación**: un usuario nuevo se registra, recibe token, accede a `/auth/me` y obtiene su perfil; tras `logout` el token deja de servir.
2. **Propuesta a proyecto**: una propuesta puede pasar de `draft` a `submitted`, ser aceptada, generar un proyecto con miembros y avanzar por las cuatro fases hasta `finished`.
3. **Evaluación**: un evaluador asignado puntúa todos los criterios de la rúbrica y completa la evaluación; el ranking se actualiza.
4. **Certificación**: al recognizar un proyecto, todos los miembros pueden ver y descargar su certificado.
5. **Catálogos**: cualquier sesión autenticada puede consultar los 12 catálogos sin permisos especiales.
6. **Invitaciones**: un usuario sin sesión puede aceptar una invitación con un token válido y vincularse a la propuesta.

---

## 14. Suposiciones y Dependencias

- Los catálogos se cargan vía seeders en el despliegue inicial.
- El frontend (`hus-innova-frontend`) consume esta API y maneja el flujo UX.
- El servidor SMTP está configurado para emails de recuperación e invitaciones.
- El scheduler de Laravel (`schedule:run`) corre cada minuto en producción.
- La política de tratamiento de datos está versionada y disponible.

---

## 15. Riesgos

| Riesgo | Mitigación |
|---|---|
| Transiciones de estado mal modeladas | State machine centralizada + `InvalidStateTransitionException` + suite de pruebas por transición. |
| Conflictos de interés no declarados | Endpoint dedicado `declareConflict` + trazabilidad en `AuditLog`. |
| Pérdida de bitácora con archivos | Almacenamiento en disco persistente + respaldo periódico. |
| Sobrecarga del ranking en cálculo síncrono | Cachear ranking y recalcular en background tras `complete`. |
| Fuga de información entre usuarios | Policies por recurso (ya existentes en `app/Policies`). |

---

## 16. Métricas de Éxito

- ≥ 80% de cobertura en feature tests sobre rutas `/api/v1`.
- 0 transiciones de estado inválidas en producción (medido por logs).
- < 500 ms p95 en endpoints de catálogo y ranking.
- ≥ 95% de evaluaciones completadas dentro del SLA.

---

## 17. Glosario

- **HUS** — Hospital Universitario de la Samaritana.
- **Sanctum** — paquete oficial de Laravel para autenticación API por token.
- **Rúbrica** — conjunto de criterios ponderados con los que se evalúa un proyecto.
- **Matriz de valor público** — instrumento de autoevaluación que mide el impacto institucional de un proyecto sobre dimensiones definidas.
- **SLA** — tiempo máximo asignado a un evaluador para completar su evaluación.

---

*Documento generado el 2026-04-28 a partir del estado actual del backend (`routes/api.php`, modelos en `app/Models/`, enums en `app/Enums/` y controladores en `app/Http/Controllers/Api/V1/`).*
