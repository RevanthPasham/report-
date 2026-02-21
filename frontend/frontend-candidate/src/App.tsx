import { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import StudentLogin from './pages/StudentLogin';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import StudentDashboard from './pages/StudentDashboard';
import CreateComplaint from './pages/CreateComplaint';
import ComplaintDetails from './pages/ComplaintDetails';

/** Wraps login/register so we redirect via useEffect (avoids Navigate render loop). */
function AuthRedirectRoute({ to, children }: { to: string; children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();
  useEffect(() => {
    if (isAuthenticated && user) navigate(to, { replace: true });
  }, [isAuthenticated, user, navigate, to]);
  if (isAuthenticated && user) return null;
  return <>{children}</>;
}

/** Catch-all: redirect to home via effect to avoid Navigate loop. */
function RedirectToHome() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate('/', { replace: true });
  }, [navigate]);
  return null;
}

function App() {
  const { isAuthenticated, user, fetchUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        if (token && !user) {
          await fetchUser();
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        // Clear invalid token
        localStorage.removeItem('accessToken');
      } finally {
        setIsLoading(false);
      }
    };

    const handleSessionExpired = () => {
      useAuthStore.setState({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        requiresOTP: false,
        loginEmail: null,
      });
    };

    window.addEventListener('auth:session-expired', handleSessionExpired);
    // Small delay to ensure store is initialized
    const t = setTimeout(initAuth, 100);
    return () => {
      window.removeEventListener('auth:session-expired', handleSessionExpired);
      clearTimeout(t);
    };
  }, []); // Only run once on mount - fetchUser is stable from zustand

  // Show loading state briefly to prevent flash
  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '48px', height: '48px', border: '4px solid #e5e7eb', borderTop: '4px solid #4f46e5', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }}></div>
          <p style={{ marginTop: '16px', color: '#6b7280' }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <HashRouter>
      <Routes>
        <Route
          path="/"
          element={<Landing />}
        />
        <Route
          path="/login"
          element={
            <AuthRedirectRoute to="/dashboard">
              <StudentLogin />
            </AuthRedirectRoute>
          }
        />
        <Route
          path="/register"
          element={
            <AuthRedirectRoute to="/dashboard">
              <Register />
            </AuthRedirectRoute>
          }
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/complaints/create"
          element={
            <ProtectedRoute>
              <CreateComplaint />
            </ProtectedRoute>
          }
        />

        <Route
          path="/complaints/:id"
          element={
            <ProtectedRoute>
              <ComplaintDetails />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<RedirectToHome />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
