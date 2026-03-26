// frontend/src/pages/superadmin/Approvals.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FaClipboardList,
  FaCheckCircle,
  FaTimesCircle,
  FaEye,
  FaSearch,
  FaFilter,
  FaDownload
} from 'react-icons/fa';
import { superAdminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

const Approvals = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [filters, setFilters] = useState({
    status: 'pending',
    search: '',
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchRequests();
  }, [filters]);

  const fetchRequests = async () => {
    try {
      console.log("Fetching approval requests with filters:", filters);
      console.log("API endpoint: /superadmin/approval-requests");
      const { data } = await superAdminAPI.getApprovalRequests(filters);
      console.log("Approval requests response:", data);
      console.log("Requests array:", data?.data?.requests);
      console.log("Requests count:", data?.data?.requests?.length);
      setRequests(data.data.requests);
      setPagination(data.data.pagination);
    } catch (error) {
      console.error("Error fetching approval requests:", error);
      console.error("Error response:", error.response);
      console.error("Error status:", error.response?.status);
      toast.error('Failed to fetch requests');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      const { data } = await superAdminAPI.approveRequest(id);
      if (data?.data?.emailSent === false) {
        toast.success('Request approved, but email sending failed. Check SMTP settings.');
      } else {
        toast.success('Request approved successfully');
      }
      setShowDetailsModal(false);
      setSelectedRequest(null);
      fetchRequests();
    } catch (error) {
      toast.error('Failed to approve request');
    }
  };

  const handleReject = async () => {
    try {
      await superAdminAPI.rejectRequest(selectedRequest._id, { reason: rejectReason });
      toast.success('Request rejected');
      setShowRejectModal(false);
      setShowDetailsModal(false);
      setSelectedRequest(null);
      setRejectReason('');
      fetchRequests();
    } catch (error) {
      toast.error('Failed to reject request');
    }
  };

  const handleExport = () => {
    const csv = [
      ['College Name', 'Admin Name', 'Admin Email', 'City', 'Status', 'Requested'],
      ...requests.map(r => [
        r.collegeName,
        r.adminName,
        r.adminEmail,
        r.address?.city || 'N/A',
        r.status,
        new Date(r.createdAt).toLocaleDateString()
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `approvals_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Approval Requests
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Review and manage college registration requests
          </p>
        </div>
        <button
          onClick={handleExport}
          className="mt-4 md:mt-0 btn-secondary flex items-center space-x-2"
        >
          <FaDownload />
          <span>Export</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search requests..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="pl-10 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="">All</option>
          </select>
          <select
            value={filters.limit}
            onChange={(e) => setFilters({ ...filters, limit: e.target.value, page: 1 })}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="10">10 per page</option>
            <option value="25">25 per page</option>
            <option value="50">50 per page</option>
          </select>
          <button
            onClick={() => setFilters({ status: 'pending', search: '', page: 1, limit: 10 })}
            className="btn-secondary flex items-center justify-center space-x-2"
          >
            <FaFilter />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Requests Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {requests.map((request) => (
          <motion.div
            key={request._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
                    <FaClipboardList className="text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {request.collegeName}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Requested {new Date(request.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className={`badge ${
                  request.status === 'pending' ? 'badge-warning' :
                  request.status === 'approved' ? 'badge-success' :
                  'badge-danger'
                }`}>
                  {request.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Admin:</strong> {request.adminName}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Email:</strong> {request.adminEmail}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Phone:</strong> {request.adminPhone}
                </p>
                {request.address && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <strong>Location:</strong> {request.address.city}, {request.address.state}
                  </p>
                )}
              </div>

              {request.status === 'pending' && (
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleApprove(request._id)}
                    className="flex-1 btn-primary bg-green-600 hover:bg-green-700 flex items-center justify-center space-x-2"
                  >
                    <FaCheckCircle />
                    <span>Approve</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedRequest(request);
                      setShowRejectModal(true);
                    }}
                    className="flex-1 btn-danger flex items-center justify-center space-x-2"
                  >
                    <FaTimesCircle />
                    <span>Reject</span>
                  </button>
                </div>
              )}

              {request.status !== 'pending' && (
                <button
                  onClick={() => {
                    setSelectedRequest(request);
                    setShowDetailsModal(true);
                  }}
                  className="w-full btn-secondary flex items-center justify-center space-x-2"
                >
                  <FaEye />
                  <span>View Details</span>
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="mt-8 flex items-center justify-between">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            Showing page {filters.page} of {pagination.pages}
          </p>
          <div className="flex space-x-2">
            <button
              onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
              disabled={filters.page === 1}
              className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
              disabled={filters.page === pagination.pages}
              className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedRequest(null);
        }}
        title="Request Details"
      >
        {selectedRequest && (
          <div className="space-y-4">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                College Information
              </h3>
              <div className="space-y-2">
                <p><strong>Name:</strong> {selectedRequest.collegeName}</p>
                <p><strong>Code:</strong> {selectedRequest.collegeCode}</p>
                <p><strong>Address:</strong> {selectedRequest.address?.street}, {selectedRequest.address?.city}, {selectedRequest.address?.state} - {selectedRequest.address?.pincode}</p>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                Admin Information
              </h3>
              <div className="space-y-2">
                <p><strong>Name:</strong> {selectedRequest.adminName}</p>
                <p><strong>Email:</strong> {selectedRequest.adminEmail}</p>
                <p><strong>Phone:</strong> {selectedRequest.adminPhone}</p>
              </div>
            </div>

            {selectedRequest.notes && (
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Notes
                </h3>
                <p>{selectedRequest.notes}</p>
              </div>
            )}

            <div className="flex justify-end pt-4">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={showRejectModal}
        onClose={() => {
          setShowRejectModal(false);
          setSelectedRequest(null);
          setRejectReason('');
        }}
        title="Reject Request"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Please provide a reason for rejecting this request:
          </p>
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            rows="4"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
            placeholder="Enter rejection reason..."
          />
          <div className="flex justify-end space-x-3 pt-4">
            <button
              onClick={() => {
                setShowRejectModal(false);
                setSelectedRequest(null);
                setRejectReason('');
              }}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              onClick={handleReject}
              disabled={!rejectReason.trim()}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
            >
              Reject Request
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Approvals;
