import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../lib/axios';

interface Complaint {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  image_url: string | null;
  created_at: string;
}

export default function StudentDashboard() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [showHistory, setShowHistory] = useState(false);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const response = await api.get('/complaints/my');
      setComplaints(response.data);
    } catch (error) {
      console.error('Failed to fetch complaints:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'IN_PROGRESS':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'RESOLVED':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'ELECTRICITY':
        return '⚡';
      case 'WATER':
        return '💧';
      case 'CLEANLINESS':
        return '🧹';
      case 'MAINTENANCE':
        return '🔧';
      default:
        return '📋';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xl font-bold">H</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Hostel Complaints</h1>
                <p className="text-sm text-gray-500">Welcome, {user?.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={logout}
                className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!showHistory ? (
          /* Main Dashboard View */
          <div className="space-y-8">
            {/* Action Buttons */}
            <div className="grid md:grid-cols-2 gap-6">
              <button
                onClick={() => navigate('/complaints/create')}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
              >
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <div className="text-4xl mb-2">📤</div>
                    <h3 className="text-2xl font-bold mb-2">Upload Complaint</h3>
                    <p className="text-indigo-100">Report a new issue</p>
                  </div>
                  <svg className="w-12 h-12 text-white opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </button>

              <button
                onClick={() => {
                  setShowHistory(true);
                  fetchComplaints();
                }}
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
              >
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <div className="text-4xl mb-2">📜</div>
                    <h3 className="text-2xl font-bold mb-2">View History</h3>
                    <p className="text-green-100">See all your complaints</p>
                  </div>
                  <svg className="w-12 h-12 text-white opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-xl shadow p-6 text-center">
                <div className="text-3xl font-bold text-red-600 mb-2">
                  {complaints.filter(c => c.status === 'OPEN').length}
                </div>
                <div className="text-sm text-gray-600">Open</div>
              </div>
              <div className="bg-white rounded-xl shadow p-6 text-center">
                <div className="text-3xl font-bold text-yellow-600 mb-2">
                  {complaints.filter(c => c.status === 'IN_PROGRESS').length}
                </div>
                <div className="text-sm text-gray-600">In Progress</div>
              </div>
              <div className="bg-white rounded-xl shadow p-6 text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {complaints.filter(c => c.status === 'RESOLVED').length}
                </div>
                <div className="text-sm text-gray-600">Resolved</div>
              </div>
            </div>
          </div>
        ) : (
          /* History View */
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold text-gray-900">Complaint History</h2>
              <button
                onClick={() => setShowHistory(false)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
              >
                Back to Dashboard
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                <p className="mt-4 text-gray-600">Loading complaints...</p>
              </div>
            ) : complaints.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <div className="text-6xl mb-4">📭</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No Complaints Yet</h3>
                <p className="text-gray-600 mb-6">You haven't submitted any complaints yet.</p>
                <button
                  onClick={() => navigate('/complaints/create')}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition"
                >
                  Create Your First Complaint
                </button>
              </div>
            ) : (
              <div className="grid gap-6">
                {complaints.map((complaint) => (
                  <Link
                    key={complaint.id}
                    to={`/complaints/${complaint.id}`}
                    className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all transform hover:scale-[1.02]"
                  >
                    <div className="flex gap-6">
                      <div className="flex-shrink-0">
                        {complaint.image_url ? (
                          <img
                            src={complaint.image_url}
                            alt={complaint.title}
                            className="w-32 h-32 object-cover rounded-lg border border-gray-200 shadow-sm"
                            onError={(e) => {
                              console.error('Image load error for:', complaint.image_url);
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const placeholder = target.nextElementSibling as HTMLElement;
                              if (placeholder) placeholder.style.display = 'flex';
                            }}
                            onLoad={() => {
                              console.log('Image loaded successfully:', complaint.image_url);
                            }}
                          />
                        ) : null}
                        <div 
                          className={`w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200 ${complaint.image_url ? 'hidden' : ''}`}
                        >
                          <span className="text-4xl">📷</span>
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-2xl">{getCategoryIcon(complaint.category)}</span>
                              <h3 className="text-xl font-bold text-gray-900">{complaint.title}</h3>
                            </div>
                            <p className="text-gray-600 mb-3 line-clamp-2">{complaint.description}</p>
                          </div>
                          <span
                            className={`px-4 py-2 rounded-full text-sm font-semibold border ${getStatusColor(
                              complaint.status
                            )}`}
                          >
                            {complaint.status.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            {complaint.category}
                          </span>
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {new Date(complaint.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
