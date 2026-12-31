import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { FullPageLoader } from '../components/FullPageLoader';
import { useAuth } from '../context/AuthContext';
import { getRedirectPathFromState } from '../utils/redirect';

export function GuestRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <FullPageLoader message="Checking your session…" />;
  }

  if (status === 'authenticated') {
    return <Navigate to={getRedirectPathFromState(location.state) ?? '/notes'} replace />;
  }

  return <Outlet />;
}
