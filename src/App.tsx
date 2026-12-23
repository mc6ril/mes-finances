import { Loader2, TriangleAlert } from 'lucide-react';
import { type ReactNode, Suspense, useCallback, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useNavigate } from 'react-router';
import type { Container } from '@/app/container';
import type { AuthActionLink } from '@/core/auth/actionLink';
import { useAppUpdate } from '@/hooks/useAppUpdate';
import { useAuthState } from '@/hooks/useAuth';
import { useFinanceState, useFinanceStore } from '@/hooks/useFinance';
import { usePreloadPages } from '@/hooks/usePreloadPages';
import { INVITATION_PATH, usePendingInvitation } from '@/hooks/useSharing';
import { useApplyTheme } from '@/hooks/useTheme';
import Button from '@/ui/components/atoms/Button';
import PageLoader from '@/ui/components/atoms/PageLoader';
import Text from '@/ui/components/atoms/Text';
import Title from '@/ui/components/atoms/Title';
import AppShell from '@/ui/components/templates/AppShell';
import { errorMessage } from '@/ui/errorMessages';
import AuthActionPage from '@/ui/pages/auth/AuthActionPage';
import ForgotPasswordPage from '@/ui/pages/auth/ForgotPasswordPage';
import SignInPage from '@/ui/pages/auth/SignInPage';
import SignUpPage from '@/ui/pages/auth/SignUpPage';
import VerifyEmailPage from '@/ui/pages/auth/VerifyEmailPage';
import BackupHistoryProvider from '@/ui/providers/BackupHistoryProvider';
import FinanceProvider from '@/ui/providers/FinanceProvider';
import PeriodProvider from '@/ui/providers/PeriodProvider';
import ToastProvider from '@/ui/providers/ToastProvider';
import { AUTH_PATHS } from '@/ui/routing/authPaths';
import { pages } from '@/ui/routing/pages';
import RememberInvitation from '@/ui/routing/RememberInvitation';

const FullScreenLoader = () => (
  <div className="flex min-h-screen items-center justify-center">
    <Loader2 className="h-6 w-6 animate-spin text-accent" aria-label="Chargement" />
  </div>
);

type FullScreenErrorProps = { title: string; message: string; action?: ReactNode };

const FullScreenError = ({ title, message, action }: FullScreenErrorProps) => (
  <div className="flex min-h-screen items-center justify-center p-6">
    <div className="flex max-w-md flex-col items-center gap-3 text-center">
      <TriangleAlert className="h-8 w-8 text-warning-bright" aria-hidden />
      <Title level={2}>{title}</Title>
      <Text variant="muted">{message}</Text>
      {action}
    </div>
  </div>
);

const AuthRoutes = () => (
  <Routes>
    <Route path={AUTH_PATHS.signIn} element={<SignInPage />} />
    <Route path={AUTH_PATHS.signUp} element={<SignUpPage />} />
    <Route path={AUTH_PATHS.forgotPassword} element={<ForgotPasswordPage />} />
    <Route path={`${INVITATION_PATH}/:token`} element={<RememberInvitation />} />
    <Route path="*" element={<Navigate to={AUTH_PATHS.signIn} replace />} />
  </Routes>
);

const UpdateButton = () => {
  const { apply } = useAppUpdate();
  const [updating, setUpdating] = useState(false);
  const update = () => {
    setUpdating(true);
    void apply();
  };
  return (
    <Button variant="primary" loading={updating} onClick={update}>
      Mettre à jour
    </Button>
  );
};

const RetryButton = () => {
  const store = useFinanceStore();
  return (
    <Button variant="primary" onClick={() => void store.start()}>
      Réessayer
    </Button>
  );
};

const Gate = () => {
  const state = useFinanceState();
  const navigate = useNavigate();
  usePendingInvitation(navigate);
  usePreloadPages(state.status !== 'loading' && state.status !== 'error' && Boolean(state.dataset));
  if (state.status === 'error') {
    return (
      <FullScreenError
        title="Impossible d’ouvrir tes données"
        message={state.error ? errorMessage(state.error) : ''}
        action={state.error?.code === 'workspace-schema-too-recent' ? <UpdateButton /> : <RetryButton />}
      />
    );
  }
  if (state.status === 'loading' || !state.dataset) {
    return <FullScreenLoader />;
  }
  return (
    <BackupHistoryProvider>
      <AppShell>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<pages.dashboard.Page />} />
            <Route path="/budget" element={<pages.budget.Page />} />
            <Route path="/compte" element={<pages.compte.Page />} />
            <Route path="/patrimoine" element={<pages.patrimoine.Page />} />
            <Route path="/bilan" element={<pages.bilan.Page />} />
            <Route path="/objectifs" element={<pages.objectifs.Page />} />
            <Route path="/parametres" element={<pages.parametres.Page />} />
            <Route path="/parametres/:tab" element={<pages.parametres.Page />} />
            <Route path={`${INVITATION_PATH}/:token`} element={<pages.invitation.Page />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AppShell>
    </BackupHistoryProvider>
  );
};

type AuthGateProps = { authAction: AuthActionLink | null };

const AuthGate = ({ authAction }: AuthGateProps) => {
  const { status, error } = useAuthState();
  const [link, setLink] = useState(authAction);
  const linkDone = useCallback(() => setLink(null), []);
  useApplyTheme();
  // Lien d'un e-mail d'authentification : traité avant tout, quel que soit l'état de la session.
  if (link) {
    return <AuthActionPage link={link} onDone={linkDone} />;
  }
  if (status === 'checking') {
    return <FullScreenLoader />;
  }
  if (status === 'unavailable') {
    return <FullScreenError title="Connexion indisponible" message={error ? errorMessage(error) : ''} />;
  }
  if (status === 'signed-out') {
    return <AuthRoutes />;
  }
  if (status === 'unverified') {
    return <VerifyEmailPage />;
  }
  return <Gate />;
};

type AppProps = { container: Container; authAction: AuthActionLink | null };

const App = ({ container, authAction }: AppProps) => (
  <FinanceProvider container={container}>
    <ToastProvider>
      <PeriodProvider>
        <HashRouter>
          <AuthGate authAction={authAction} />
        </HashRouter>
      </PeriodProvider>
    </ToastProvider>
  </FinanceProvider>
);

export default App;
