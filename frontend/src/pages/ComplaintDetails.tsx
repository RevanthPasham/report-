import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/axios';

interface Complaint {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  image_url: string | null;
  admin_remark: string | null;
  created_at: string;
  resolved_at: string | null;
  user: {
    id: string;
    name: string;
    email: string;
  };
  statusHistory: Array<{
    id: string;
    old_status: string | null;
    new_status: string;
    changed_at: string;
  }>;
}

export default function ComplaintDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const response = await api.get(`/complaints/${id}`);
      setComplaint(response.data);
    } catch (error) {
      console.error('Failed to fetch complaint:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN':
        return 'bg-red-100 text-red-800';
      case 'IN_PROGRESS':
        return 'bg-yellow-100 text-yellow-800';
      case 'RESOLVED':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>;
  }

  if (!complaint) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Complaint not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/dashboard')}
          className="mb-4 text-indigo-600 hover:text-indigo-700"
        >
          ← Back to Dashboard
        </button>

        <div className="bg-white shadow rounded-lg p-6 space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold mb-2">{complaint.title}</h1>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span>Category: {complaint.category}</span>
                <span>Created: {new Date(complaint.created_at).toLocaleString()}</span>
              </div>
            </div>
            <span
              className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(
                complaint.status
              )}`}
            >
              {complaint.status.replace('_', ' ')}
            </span>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-2">Description</h2>
            <p className="text-gray-700">{complaint.description}</p>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-2">Image</h2>
            {complaint.image_url ? (
              <img
                src={complaint.image_url}
                alt="Complaint"
                className="max-w-full rounded-md border border-gray-200 shadow-sm"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23f3f4f6" width="400" height="300"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%239ca3af" font-size="20"%3EImage not available%3C/text%3E%3C/svg%3E';
                }}
              />
            ) : (
              <div className="w-full h-64 bg-gray-100 rounded-md border border-gray-200 flex items-center justify-center">
                <div className="text-center">
                  <span className="text-6xl mb-2 block">📷</span>
                  <p className="text-gray-500">No image uploaded</p>
                </div>
              </div>
            )}
          </div>

          {complaint.admin_remark && (
            <div>
              <h2 className="text-lg font-semibold mb-2">Admin Remark</h2>
              <p className="text-gray-700 bg-gray-50 p-4 rounded-md">{complaint.admin_remark}</p>
            </div>
          )}

          {complaint.resolved_at && (
            <div>
              <p className="text-sm text-gray-500">
                Resolved on: {new Date(complaint.resolved_at).toLocaleString()}
              </p>
            </div>
          )}

          <div>
            <h2 className="text-lg font-semibold mb-2">Status History</h2>
            <div className="space-y-2">
              {complaint.statusHistory.map((history, index) => (
                <div key={history.id} className="text-sm text-gray-600">
                  {history.old_status
                    ? `${history.old_status} → ${history.new_status}`
                    : `Created as ${history.new_status}`}
                  {' '}
                  ({new Date(history.changed_at).toLocaleString()})
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
