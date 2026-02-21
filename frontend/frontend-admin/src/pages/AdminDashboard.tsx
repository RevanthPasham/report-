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
  resolved_at: string | null;
  admin_remark: string | null;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

interface UserComplaintCount {
  userId: string;
  userName: string;
  userEmail: string;
  count: number;
}

export default function AdminDashboard() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [solvedComplaints, setSolvedComplaints] = useState<Complaint[]>([]);
  const [repeatedUsers, setRepeatedUsers] = useState<UserComplaintCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'all' | 'solved' | 'repeated'>('all');
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    fetchComplaints();
  }, [filters, view]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.category) params.append('category', filters.category);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await api.get(`/admin/complaints?${params.toString()}`);
      const allComplaints = response.data;
      setComplaints(allComplaints);

      // Get solved complaints
      const solved = allComplaints.filter((c: Complaint) => c.status === 'RESOLVED');
      setSolvedComplaints(solved);

      // Calculate repeated users (users with 3+ complaints)
      const userCounts: { [key: string]: UserComplaintCount } = {};
      allComplaints.forEach((complaint: Complaint) => {
        const userId = complaint.user.id;
        if (!userCounts[userId]) {
          userCounts[userId] = {
            userId,
            userName: complaint.user.name,
            userEmail: complaint.user.email,
            count: 0,
          };
        }
        userCounts[userId].count++;
      });

      const repeated = Object.values(userCounts)
        .filter(u => u.count >= 3)
        .sort((a, b) => b.count - a.count);
      setRepeatedUsers(repeated);
    } catch (error) {
      console.error('Failed to fetch complaints:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.patch(`/admin/complaints/${id}/status`, { status });
      fetchComplaints();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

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

  const stats = {
    total: complaints.length,
    open: complaints.filter(c => c.status === 'OPEN').length,
    inProgress: complaints.filter(c => c.status === 'IN_PROGRESS').length,
    resolved: complaints.filter(c => c.status === 'RESOLVED').length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xl font-bold">A</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-500">Welcome, {user?.name}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Complaints</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Open</p>
                <p className="text-3xl font-bold text-red-600 mt-2">{stats.open}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">🔴</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">In Progress</p>
                <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.inProgress}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">🟡</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Resolved</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{stats.resolved}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">✅</span>
              </div>
            </div>
          </div>
        </div>

        {/* View Tabs */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
          <div className="flex space-x-4">
            <button
              onClick={() => setView('all')}
              className={`px-6 py-2 rounded-lg font-medium transition ${
                view === 'all'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Complaints
            </button>
            <button
              onClick={() => setView('solved')}
              className={`px-6 py-2 rounded-lg font-medium transition ${
                view === 'solved'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Solved Problems ({solvedComplaints.length})
            </button>
            <button
              onClick={() => setView('repeated')}
              className={`px-6 py-2 rounded-lg font-medium transition ${
                view === 'repeated'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Repeated Issues ({repeatedUsers.length})
            </button>
          </div>
        </div>

        {/* Filters */}
        {view === 'all' && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">Filters</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <option value="">All</option>
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                >
                  <option value="">All</option>
                  <option value="ELECTRICITY">Electricity</option>
                  <option value="WATER">Water</option>
                  <option value="CLEANLINESS">Cleanliness</option>
                  <option value="MAINTENANCE">Maintenance</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                />
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        ) : view === 'repeated' ? (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4">Users with Repeated Issues (3+ complaints)</h3>
            {repeatedUsers.length === 0 ? (
              <p className="text-gray-600 text-center py-8">No users with repeated issues</p>
            ) : (
              <div className="space-y-4">
                {repeatedUsers.map((user) => (
                  <div key={user.userId} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-gray-900">{user.userName}</h4>
                        <p className="text-sm text-gray-600">{user.userEmail}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-bold text-red-600">{user.count}</span>
                        <p className="text-sm text-gray-600">complaints</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {(view === 'solved' ? solvedComplaints : complaints).map((complaint) => (
              <div
                key={complaint.id}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all"
              >
                <div className="flex gap-6">
                  <div className="flex-shrink-0">
                    {complaint.image_url ? (
                      <img
                        src={complaint.image_url}
                        alt={complaint.title}
                        className="w-32 h-32 object-cover rounded-lg border border-gray-200 shadow-sm"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const placeholder = target.nextElementSibling as HTMLElement;
                          if (placeholder) placeholder.style.display = 'flex';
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
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">{getCategoryIcon(complaint.category)}</span>
                          <h3 className="text-xl font-bold text-gray-900">{complaint.title}</h3>
                        </div>
                        <p className="text-gray-600 mb-2">{complaint.description}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                          <span>Student: {complaint.user.name}</span>
                          <span>Email: {complaint.user.email}</span>
                          <span>Date: {new Date(complaint.created_at).toLocaleDateString()}</span>
                        </div>
                        {complaint.admin_remark && (
                          <div className="bg-gray-50 rounded-lg p-3 mb-3">
                            <p className="text-sm font-medium text-gray-700">Admin Remark:</p>
                            <p className="text-sm text-gray-600">{complaint.admin_remark}</p>
                          </div>
                        )}
                        {complaint.resolved_at && (
                          <p className="text-sm text-green-600">
                            Resolved on: {new Date(complaint.resolved_at).toLocaleString()}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span
                          className={`px-4 py-2 rounded-full text-sm font-semibold border ${getStatusColor(
                            complaint.status
                          )}`}
                        >
                          {complaint.status.replace('_', ' ')}
                        </span>
                        {view === 'all' && (
                          <select
                            value={complaint.status}
                            onChange={(e) => updateStatus(complaint.id, e.target.value)}
                            className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-red-500"
                          >
                            <option value="OPEN">Open</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="RESOLVED">Resolved</option>
                          </select>
                        )}
                        <Link
                          to={`/admin/complaints/${complaint.id}`}
                          className="text-sm text-red-600 hover:text-red-700 font-medium"
                        >
                          View Details →
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {(view === 'solved' ? solvedComplaints : complaints).length === 0 && (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <div className="text-6xl mb-4">📭</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No Complaints</h3>
                <p className="text-gray-600">No complaints found matching your criteria.</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
