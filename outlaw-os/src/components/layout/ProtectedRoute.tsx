import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

export function ProtectedRoute() {
  const { loading, user, isFounder } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <div className="h-10 w-10 animate-pulse rounded-full bg-blood/30" />
      </div>
    );
  }

  if (!user || !isFounder) return <Navigate to="/login" replace />;

  return <Outlet />;
}
