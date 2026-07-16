import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

export function ProtectedRoute() {
  const { loading, user, hasPortalAccess } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <div className="h-10 w-10 animate-pulse rounded-full bg-blood/30" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (!hasPortalAccess) return <Navigate to="/login" replace state={{ denied: true }} />;

  return <Outlet />;
}

/** Redirect away from modules the current role cannot view. */
export function ModuleRoute({ module, children }: { module: import('../../lib/permissions').PortalModuleKey; children?: React.ReactNode }) {
  const { canView, homePath } = useAuth();
  if (!canView(module)) return <Navigate to={homePath} replace />;
  return children ? <>{children}</> : <Outlet />;
}
