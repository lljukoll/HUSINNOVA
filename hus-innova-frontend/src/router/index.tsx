import { createBrowserRouter, Navigate } from 'react-router';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { ProposalListPage } from '@/features/proposals/pages/ProposalListPage';
import { ProposalCreatePage } from '@/features/proposals/pages/ProposalCreatePage';
import { ProposalDetailPage } from '@/features/proposals/pages/ProposalDetailPage';
import { ProjectListPage } from '@/features/projects/pages/ProjectListPage';
import { ProjectDashboardPage } from '@/features/projects/pages/ProjectDashboardPage';
import { ValidationReportPage } from '@/features/validation/pages/ValidationReportPage';
import { ChecklistPage } from '@/features/checklists/pages/ChecklistPage';
import { EvaluationsPage } from '@/features/evaluations/pages/EvaluationsPage';
import { EvaluationFormPage } from '@/features/evaluations/pages/EvaluationFormPage';
import { RankingPage } from '@/features/evaluations/pages/RankingPage';
import { CertificatesPage } from '@/features/evaluations/pages/CertificatesPage';
import { CertificatePrintPage } from '@/features/evaluations/pages/CertificatePrintPage';
import { UsersPage } from '@/features/admin/pages/UsersPage';
import { ProfilePage } from '@/features/profile/pages/ProfilePage';
import { InvitationResponsePage } from '@/features/invitations/pages/InvitationResponsePage';
import { ROUTES } from '@/config/routes';

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      { path: ROUTES.LOGIN, element: <LoginPage /> },
      { path: ROUTES.REGISTER, element: <RegisterPage /> },
      { path: ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
    ],
  },
  // Public routes (no auth required)
  { path: ROUTES.INVITATION, element: <InvitationResponsePage /> },
  {
    element: <ProtectedRoute />,
    children: [
      { path: '/certificates/:certificateId/print', element: <CertificatePrintPage /> },
      {
        element: <AppLayout />,
        children: [
          { path: ROUTES.DASHBOARD, element: <DashboardPage /> },
          { path: ROUTES.PROPOSALS, element: <ProposalListPage /> },
          { path: ROUTES.PROPOSAL_CREATE, element: <ProposalCreatePage /> },
          { path: ROUTES.PROPOSAL_DETAIL, element: <ProposalDetailPage /> },
          { path: ROUTES.PROJECTS, element: <ProjectListPage /> },
          { path: ROUTES.PROJECT_DASHBOARD, element: <ProjectDashboardPage /> },
          { path: ROUTES.VALIDATION_REPORT, element: <ValidationReportPage /> },
          { path: ROUTES.CHECKLIST, element: <ChecklistPage /> },
          { path: ROUTES.EVALUATIONS, element: <EvaluationsPage /> },
          { path: '/evaluations/:evaluationId', element: <EvaluationFormPage /> },
          { path: ROUTES.RANKING, element: <RankingPage /> },
          { path: ROUTES.CERTIFICATES, element: <CertificatesPage /> },
          { path: ROUTES.USERS, element: <UsersPage /> },
          { path: '/users', element: <Navigate to={ROUTES.USERS} replace /> },
          { path: ROUTES.PROFILE, element: <ProfilePage /> },
          { path: '*', element: <Navigate to={ROUTES.DASHBOARD} replace /> },
        ],
      },
    ],
  },
]);
