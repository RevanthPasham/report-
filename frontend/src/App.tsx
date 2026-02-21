import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import StudentLogin from './pages/StudentLogin';
import AdminLogin from './pages/AdminLogin';
import Register from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import ForgotPassword from './pages/ForgotPassword';
import StudentDashboard from './pages/StudentDashboard';
import CreateComplaint from './pages/CreateComplaint';
import ComplaintDetails from './pages/ComplaintDetails';
import AdminDashboard from './pages/AdminDashboard';
import AdminComplaintDetails from './pages/AdminComplaintDetails';

function App() {
  const { isAuthenticated, user, fetchUser } = useAuthStore();

  useEffect(() => {
    // Fetch user info on mount if token exists
    const token = localStorage.getItem('accessToken');
    if (token && !user) {
      fetchUser();
    }
  }, [user, fetchUser]);

  // Redirect admin to admin panel, students to student dashboard
  const getRedirectPath = () => {
    if (!isAuthenticated || !user) return '/login';
    if (user.role === 'ADMIN') return '/admin';
    return '/dashboard';
  };

  return (
    <Routes>
      <Route
        path="/"
        element={isAuthenticated ? <Navigate to={getRedirectPath()} replace /> : <Landing />}
      />
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to={getRedirectPath()} replace /> : <StudentLogin />}
      />
      <Route
        path="/admin/login"
        element={isAuthenticated && user?.role === 'ADMIN' ? <Navigate to="/admin" replace /> : <AdminLogin />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to={getRedirectPath()} replace /> : <Register />}
      />
      <Route path="/verify-otp" element={<VerifyOTP />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            {user?.role === 'ADMIN' ? (
              <Navigate to="/admin" replace />
            ) : (
              <StudentDashboard />
            )}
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

        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/complaints/:id"
          element={
            <ProtectedRoute requireAdmin>
              <AdminComplaintDetails />
            </ProtectedRoute>
          }
        />

      <Route path="*" element={<Navigate to={isAuthenticated ? getRedirectPath() : "/"} replace />} />
    </Routes>
  );
}

function AppWrapper() {
  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
}

export default AppWrapper;
