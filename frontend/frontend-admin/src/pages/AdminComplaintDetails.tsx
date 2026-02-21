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
  statusHistory?: Array<{
    id: string;
    old_status: string | null;
    new_status: string;
    changed_at: string;
  }>;
}

export default function AdminComplaintDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [status, setStatus] = useState('');
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const response = await api.get(`/admin/complaints/${id}`);
      setComplaint(response.data);
      setStatus(response.data.status);
      setRemark(response.data.admin_remark || '');
    } catch (error) {
      console.error('Failed to fetch complaint:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    setSaving(true);
    try {
      await api.patch(`/admin/complaints/${id}/status`, { status });
      fetchComplaint();
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleRemarkUpdate = async () => {
    setSaving(true);
    try {
      await api.patch(`/admin/complaints/${id}/remark`, { admin_remark: remark });
      fetchComplaint();
    } catch (error) {
      console.error('Failed to update remark:', error);
    } finally {
      setSaving(false);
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
          onClick={() => navigate('/admin')}
          className="mb-4 text-indigo-600 hover:text-indigo-700"
        >
          ← Back to Dashboard
        </button>

        <div className="bg-white shadow rounded-lg p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{complaint.title}</h1>
            <div className="text-sm text-gray-500">
              <p>Student: {complaint.user.name} ({complaint.user.email})</p>
              <p>Category: {complaint.category}</p>
              <p>Created: {new Date(complaint.created_at).toLocaleString()}</p>
            </div>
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

          <div>
            <h2 className="text-lg font-semibold mb-2">Update Status</h2>
            <div className="flex space-x-4">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>
              <button
                onClick={handleStatusUpdate}
                disabled={saving || status === complaint.status}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Update Status'}
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-2">Admin Remark</h2>
            <textarea
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Add a remark..."
            />
            <button
              onClick={handleRemarkUpdate}
              disabled={saving}
              className="mt-2 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Remark'}
            </button>
          </div>

          {complaint.admin_remark && (
            <div>
              <h2 className="text-lg font-semibold mb-2">Current Remark</h2>
              <p className="text-gray-700 bg-gray-50 p-4 rounded-md">{complaint.admin_remark}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
