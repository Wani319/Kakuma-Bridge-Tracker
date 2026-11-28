import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { BrandLogo } from './components/BrandLogo';
import { DashboardWorkspace } from './components/DashboardWorkspace';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPortal } from './components/LandingPortal';
import { PendingAccessView } from './components/PendingAccessView';

function AppRouter() {
  const { user, authReady, profileLoading, isActiveAdmin } = useAuth();

  if (!authReady || (user && profileLoading)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-3 flex flex-col items-center">
          <BrandLogo size="lg" />
          <p className="text-sm text-slate-500">Verifying administrator session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LandingPortal />;
  }

  if (!isActiveAdmin) {
    return <PendingAccessView />;
  }

  return <DashboardWorkspace />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
