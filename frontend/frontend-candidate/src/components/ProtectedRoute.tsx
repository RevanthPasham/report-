import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || user?.role === 'ADMIN') {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, user?.role, navigate]);

  if (!isAuthenticated || user?.role === 'ADMIN') {
    return null;
  }

  return <>{children}</>;
}
