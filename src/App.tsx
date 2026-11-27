import { AuthProvider, useAuth } from './context/AuthContext';
import { DashboardWorkspace } from './components/DashboardWorkspace';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPortal } from './components/LandingPortal';
import { PendingAccessView } from './components/PendingAccessView';

function AppRouter() {
  const { user, authReady, profileLoading, isActiveAdmin } = useAuth();

  if (!authReady || (user && profileLoading)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="font-display text-lg font-bold text-slate-900">Kakuma Bridge</p>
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
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ErrorBoundary>
  );
}
