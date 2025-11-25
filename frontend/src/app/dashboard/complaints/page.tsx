'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface Complaint {
  id: number;
  subject: string;
  description: string;
  photoUrl?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED';
  response?: string;
  createdAt: string;
  student: {
    name: string;
    studentId: string;
    email?: string;
  };
}

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [responseText, setResponseText] = useState('');
  const [newStatus, setNewStatus] = useState<string>('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchComplaints();
  }, [filter]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const statusParam = filter !== 'all' ? `?status=${filter.toUpperCase()}` : '';
      const response = await api.get(`/students/complaints/all${statusParam}`);
      setComplaints(response.data?.complaints || []);
    } catch (error) {
      console.error('Failed to fetch complaints:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateComplaint = async () => {
    if (!selectedComplaint || !newStatus) return;

    setUpdating(true);
    try {
      await api.put(`/students/complaints/${selectedComplaint.id}`, {
        status: newStatus,
        response: responseText || undefined
      });

      alert('✅ Complaint updated successfully!');
      setSelectedComplaint(null);
      setResponseText('');
      setNewStatus('');
      fetchComplaints();
    } catch (error: any) {
      alert('❌ Failed to update complaint: ' + error.message);
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      PENDING: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      IN_PROGRESS: 'bg-blue-100 text-blue-700 border-blue-200',
      RESOLVED: 'bg-green-100 text-green-700 border-green-200',
      REJECTED: 'bg-red-100 text-red-700 border-red-200'
    };
    return badges[status as keyof typeof badges] || badges.PENDING;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Complaints</h1>
          <p className="text-gray-500 mt-1">Manage and respond to student feedback</p>
        </div>
        <button
          onClick={fetchComplaints}
          className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-teal-500 text-white rounded-lg hover:from-cyan-600 hover:to-teal-600 transition-all"
        >
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-semibold text-gray-700">Filter:</span>
          {['all', 'pending', 'in_progress', 'resolved', 'rejected'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === status
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </button>
          ))}
        </div>
      </div>

      {/* Complaints List */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <p className="text-gray-500">No complaints found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {complaints.map((complaint) => (
            <div key={complaint.id} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-900">{complaint.subject}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(complaint.status)}`}>
                      {complaint.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    <strong>From:</strong> {complaint.student.name} ({complaint.student.studentId})
                    {complaint.student.email && ` - ${complaint.student.email}`}
                  </p>
                  <p className="text-sm text-gray-500">
                    Submitted: {new Date(complaint.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedComplaint(complaint);
                    setNewStatus(complaint.status);
                    setResponseText(complaint.response || '');
                  }}
                  className="px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-all text-sm font-medium"
                >
                  Manage
                </button>
              </div>

              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-700">{complaint.description}</p>
              </div>

              {complaint.photoUrl && (
                <div className="mt-4">
                  <img
                    src={complaint.photoUrl}
                    alt="Complaint evidence"
                    className="w-full max-w-md h-64 object-cover rounded-lg"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}

              {complaint.response && (
                <div className="mt-4 p-4 bg-cyan-50 border border-cyan-200 rounded-lg">
                  <p className="text-sm font-semibold text-cyan-900 mb-1">Staff Response:</p>
                  <p className="text-cyan-800">{complaint.response}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Update Modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Manage Complaint</h2>
            </div>

            <div className="p-6 space-y-6">
              {/* Complaint Details */}
              <div>
                <h3 className="font-bold text-gray-900 mb-2">{selectedComplaint.subject}</h3>
                <p className="text-gray-700 mb-2">{selectedComplaint.description}</p>
                <p className="text-sm text-gray-500">
                  From: {selectedComplaint.student.name} ({selectedComplaint.student.studentId})
                </p>
              </div>

              {selectedComplaint.photoUrl && (
                <img
                  src={selectedComplaint.photoUrl}
                  alt="Evidence"
                  className="w-full h-64 object-cover rounded-lg"
                />
              )}

              {/* Status */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>

              {/* Response */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Response to Student
                </label>
                <textarea
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  rows={4}
                  placeholder="Write your response here..."
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => {
                  setSelectedComplaint(null);
                  setResponseText('');
                  setNewStatus('');
                }}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateComplaint}
                disabled={updating}
                className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-teal-500 text-white rounded-lg hover:from-cyan-600 hover:to-teal-600 transition-all disabled:opacity-50"
              >
                {updating ? 'Updating...' : 'Update Complaint'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
