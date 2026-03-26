import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { branchAPI } from "../../services/api";
import toast from "react-hot-toast";
import {
  FaMoneyBillWave,
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaUsers,
  FaUserGraduate,
  FaUserTie,
  FaCalendarAlt,
  FaDownload,
  FaSearch,
  FaFilter,
  FaTimes,
  FaCheckCircle,
  FaExclamationTriangle,
  FaClock
} from "react-icons/fa";

const Finance = () => {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    type: "exam",
    description: "",
    applicableTo: "student",
    dueDate: ""
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    loadFees();
  }, []);

  const loadFees = async () => {
    try {
      setLoading(true);
      const res = await branchAPI.getFees();
      setFees(res.data.data || []);
    } catch (error) {
      toast.error("Failed to load fees");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await branchAPI.createFee(formData);
      toast.success("Fee created successfully");
      setShowCreateForm(false);
      setFormData({
        title: "",
        amount: "",
        type: "exam",
        description: "",
        applicableTo: "student",
        dueDate: ""
      });
      loadFees();
    } catch (error) {
      toast.error("Failed to create fee");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this fee?")) {
      try {
        await branchAPI.deleteFee(id);
        toast.success("Fee deleted successfully");
        loadFees();
      } catch (error) {
        toast.error("Failed to delete fee");
      }
    }
  };

  const filteredFees = fees.filter(fee => {
    const matchesSearch = fee.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         fee.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === "all" || fee.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const getTypeColor = (type) => {
    switch(type) {
      case 'exam': return 'blue';
      case 'tuition': return 'green';
      case 'library': return 'purple';
      case 'lab': return 'orange';
      case 'sports': return 'red';
      case 'transport': return 'indigo';
      default: return 'gray';
    }
  };

  const getRoleColor = (role) => {
    switch(role) {
      case 'student': return 'blue';
      case 'teacher': return 'green';
      case 'parent': return 'purple';
      default: return 'gray';
    }
  };

  return (
    <div className="pt-20 pb-10 px-3 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 to-gray-100 dark:from-slate-900 dark:to-gray-800 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <FaMoneyBillWave className="text-green-500" />
              Fee Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Create and manage different types of fees</p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
          >
            <FaPlus /> Create Fee
          </button>
        </motion.div>

        {/* Search and Filter */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg border border-gray-200/80 dark:border-gray-700"
        >
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search fees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <FaFilter className="text-gray-400" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="all">All Types</option>
                <option value="exam">Exam Fees</option>
                <option value="tuition">Tuition Fees</option>
                <option value="library">Library Fees</option>
                <option value="lab">Lab Fees</option>
                <option value="sports">Sports Fees</option>
                <option value="transport">Transport Fees</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Create Fee Modal */}
        {showCreateForm && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md border border-gray-200/80 dark:border-gray-700"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Create New Fee</h3>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <FaTimes />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Fee Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="e.g., Mid-Term Exam Fee"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Amount (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Fee Type *
                  </label>
                  <select
                    required
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="exam">Exam Fee</option>
                    <option value="tuition">Tuition Fee</option>
                    <option value="library">Library Fee</option>
                    <option value="lab">Lab Fee</option>
                    <option value="sports">Sports Fee</option>
                    <option value="transport">Transport Fee</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Applicable To *
                  </label>
                  <select
                    required
                    value={formData.applicableTo}
                    onChange={(e) => setFormData({...formData, applicableTo: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="student">Students</option>
                    <option value="teacher">Teachers</option>
                    <option value="parent">Parents</option>
                    <option value="all">All Users</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    rows={3}
                    placeholder="Additional details about this fee..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    {loading ? "Creating..." : "Create Fee"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {/* Fees List */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">All Fees</h3>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {filteredFees.length} fees found
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
              <p className="mt-2 text-gray-500 dark:text-gray-400">Loading fees...</p>
            </div>
          ) : filteredFees.length === 0 ? (
            <div className="text-center py-8">
              <FaMoneyBillWave className="text-4xl text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">No fees found</p>
              <button
                onClick={() => setShowCreateForm(true)}
                className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Create Your First Fee
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredFees.map((fee) => (
                <motion.div
                  key={fee._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-lg transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-gray-900 dark:text-white">{fee.title}</h4>
                        <span className={`px-2 py-1 text-xs rounded-full bg-${getTypeColor(fee.type)}-100 text-${getTypeColor(fee.type)}-800 dark:bg-${getTypeColor(fee.type)}-900/20 dark:text-${getTypeColor(fee.type)}-400`}>
                          {fee.type}
                        </span>
                        <span className={`px-2 py-1 text-xs rounded-full bg-${getRoleColor(fee.applicableTo)}-100 text-${getRoleColor(fee.applicableTo)}-800 dark:bg-${getRoleColor(fee.applicableTo)}-900/20 dark:text-${getRoleColor(fee.applicableTo)}-400`}>
                          {fee.applicableTo}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{fee.description}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <FaMoneyBillWave className="text-green-500" />
                          ₹{fee.amount}
                        </span>
                        {fee.dueDate && (
                          <span className="flex items-center gap-1">
                            <FaCalendarAlt className="text-blue-500" />
                            Due: {new Date(fee.dueDate).toLocaleDateString()}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <FaClock className="text-gray-500" />
                          Created: {new Date(fee.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-blue-600 hover:text-blue-800 transition-colors">
                        <FaEye />
                      </button>
                      <button className="p-2 text-green-600 hover:text-green-800 transition-colors">
                        <FaEdit />
                      </button>
                      <button 
                        onClick={() => handleDelete(fee._id)}
                        className="p-2 text-red-600 hover:text-red-800 transition-colors"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Finance;
