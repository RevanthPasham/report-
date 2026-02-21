import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../lib/axios';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [loginType, setLoginType] = useState<'student' | 'admin'>('student');
  const { login, requiresOTP, loginEmail } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const result = await login(email, password, otp || undefined);
      if (result?.requiresOTP) {
        // OTP required, stay on login page
        setError('');
        // Show message with OTP if email failed
        if (result.otp) {
          setSuccess(result.message || `OTP: ${result.otp} (Email failed, use this for testing)`);
        } else {
          setSuccess(result.message || 'OTP sent to your email. Please check and enter it below.');
        }
      } else {
        // Login successful, navigate based on role
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
      setSuccess('');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!email) {
      setError('Please enter your email first');
      return;
    }

    setError('');
    setSuccess('');
    setResending(true);

    try {
      const response = await api.post('/auth/resend-otp', { email, forLogin: true });
      if (response.data.otp) {
        // If email failed, show OTP for testing
        setSuccess(response.data.message || `New OTP: ${response.data.otp} (Email failed, use this for testing)`);
      } else {
        setSuccess(response.data.message || 'New OTP sent to your email');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-2">
            Hostel Complaint Management
          </h1>
          <p className="text-gray-600">Choose your login type</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Student Login Panel */}
          <div className={`bg-white rounded-lg shadow-lg p-8 border-2 transition-all ${
            loginType === 'student' 
              ? 'border-indigo-500 shadow-indigo-200' 
              : 'border-gray-200 hover:border-gray-300'
          }`}>
            <div className="text-center mb-6">
              <div className="mx-auto w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Student Login</h2>
              <p className="text-gray-600 text-sm">Access your complaints and track status</p>
            </div>

            {loginType === 'student' && (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
                    {error}
                  </div>
                )}
                {requiresOTP && loginEmail === email && (
                  <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded text-sm">
                    OTP sent to your email. Please enter it below.
                  </div>
                )}
                <div>
                  <label htmlFor="student-email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email address
                  </label>
                  <input
                    id="student-email"
                    name="email"
                    type="email"
                    required
                    disabled={requiresOTP && loginEmail === email}
                    className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:bg-gray-100"
                    placeholder="student@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="student-password" className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <input
                    id="student-password"
                    name="password"
                    type="password"
                    required
                    disabled={requiresOTP && loginEmail === email}
                    className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:bg-gray-100"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {requiresOTP && loginEmail === email && (
                  <div>
                    <label htmlFor="student-otp" className="block text-sm font-medium text-gray-700 mb-1">
                      Enter OTP
                    </label>
                    <input
                      id="student-otp"
                      name="otp"
                      type="text"
                      required
                      maxLength={6}
                      className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-center text-2xl tracking-widest font-mono"
                      placeholder="000000"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    />
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-xs text-gray-500">OTP expires in 5 minutes</p>
                      <button
                        type="button"
                        onClick={handleResendOTP}
                        disabled={resending}
                        className="text-xs text-indigo-600 hover:text-indigo-700 font-medium disabled:opacity-50"
                      >
                        {resending ? 'Sending...' : 'Resend OTP'}
                      </button>
                    </div>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  {loading ? (requiresOTP ? 'Verifying...' : 'Signing in...') : (requiresOTP ? 'Verify OTP' : 'Login as Student')}
                </button>
                <div className="text-center">
                  <Link to="/register" className="text-sm text-indigo-600 hover:text-indigo-500">
                    Don't have an account? Register
                  </Link>
                </div>
              </form>
            )}

            {loginType !== 'student' && (
              <button
                onClick={() => setLoginType('student')}
                className="w-full py-2 px-4 border-2 border-indigo-600 text-indigo-600 rounded-md hover:bg-indigo-50 font-medium transition"
              >
                Login as Student
              </button>
            )}
          </div>

          {/* Admin Login Panel */}
          <div className={`bg-white rounded-lg shadow-lg p-8 border-2 transition-all ${
            loginType === 'admin' 
              ? 'border-red-500 shadow-red-200' 
              : 'border-gray-200 hover:border-gray-300'
          }`}>
            <div className="text-center mb-6">
              <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Admin Login</h2>
              <p className="text-gray-600 text-sm">Manage complaints and resolve issues</p>
            </div>

            {loginType === 'admin' && (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
                    {error}
                  </div>
                )}
                {success && (
                  <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded text-sm">
                    {success}
                  </div>
                )}
                {requiresOTP && loginEmail === email && !success && (
                  <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded text-sm">
                    OTP sent to your email. Please enter it below.
                  </div>
                )}
                <div>
                  <label htmlFor="admin-email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email address
                  </label>
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    required
                    disabled={requiresOTP && loginEmail === email}
                    className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm disabled:bg-gray-100"
                    placeholder="admin@hostel.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="admin-password" className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <input
                    id="admin-password"
                    name="password"
                    type="password"
                    required
                    disabled={requiresOTP && loginEmail === email}
                    className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm disabled:bg-gray-100"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {requiresOTP && loginEmail === email && (
                  <div>
                    <label htmlFor="admin-otp" className="block text-sm font-medium text-gray-700 mb-1">
                      Enter OTP
                    </label>
                    <input
                      id="admin-otp"
                      name="otp"
                      type="text"
                      required
                      maxLength={6}
                      className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm text-center text-2xl tracking-widest font-mono"
                      placeholder="000000"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    />
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-xs text-gray-500">OTP expires in 5 minutes</p>
                      <button
                        type="button"
                        onClick={handleResendOTP}
                        disabled={resending}
                        className="text-xs text-red-600 hover:text-red-700 font-medium disabled:opacity-50"
                      >
                        {resending ? 'Sending...' : 'Resend OTP'}
                      </button>
                    </div>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                >
                  {loading ? (requiresOTP ? 'Verifying...' : 'Signing in...') : (requiresOTP ? 'Verify OTP' : 'Login as Admin')}
                </button>
              </form>
            )}

            {loginType !== 'admin' && (
              <button
                onClick={() => setLoginType('admin')}
                className="w-full py-2 px-4 border-2 border-red-600 text-red-600 rounded-md hover:bg-red-50 font-medium transition"
              >
                Login as Admin
              </button>
            )}
          </div>

          {loginType === 'student' && (
            <div className="mt-4 text-center">
              <Link to="/forgot-password" className="text-sm text-indigo-600 hover:text-indigo-700">
                Forgot Password?
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
