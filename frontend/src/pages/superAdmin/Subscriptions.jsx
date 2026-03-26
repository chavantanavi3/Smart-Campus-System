// frontend/src/pages/superadmin/Subscriptions.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FaCreditCard,
  FaPlus,
  FaEdit,
  FaTrash,
  FaCheckCircle,
  FaTimesCircle,
  FaDollarSign,
  FaCalendarAlt,
  FaUsers,
  FaChalkboardTeacher,
  FaUniversity
} from 'react-icons/fa';
import { superAdminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

const Subscriptions = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const { data } = await superAdminAPI.getSubscriptionPlans();
      setPlans(data.data);
    } catch (error) {
      toast.error('Failed to fetch subscription plans');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlan = async (data) => {
    try {
      if (selectedPlan) {
        await superAdminAPI.updateSubscriptionPlan(selectedPlan._id, data);
        toast.success('Plan updated successfully');
      } else {
        await superAdminAPI.createSubscriptionPlan(data);
        toast.success('Plan created successfully');
      }
      setShowModal(false);
      setSelectedPlan(null);
      reset();
      fetchPlans();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (plan) => {
    setSelectedPlan(plan);
    setValue('name', plan.name);
    setValue('price', plan.price);
    setValue('duration', plan.duration);
    setValue('features', plan.features.join('\n'));
    setValue('limits.maxAdmins', plan.limits.maxAdmins);
    setValue('limits.maxTeachers', plan.limits.maxTeachers);
    setValue('limits.maxStudents', plan.limits.maxStudents);
    setValue('limits.maxBranches', plan.limits.maxBranches);
    setValue('description', plan.description);
    setShowModal(true);
  };

  const handleDelete = async () => {
    try {
      await superAdminAPI.deleteSubscriptionPlan(selectedPlan._id);
      toast.success('Plan deleted successfully');
      setShowDeleteDialog(false);
      setSelectedPlan(null);
      fetchPlans();
    } catch (error) {
      toast.error('Failed to delete plan');
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Subscription Plans
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage pricing plans and features for colleges
          </p>
        </div>
        <button
          onClick={() => {
            setSelectedPlan(null);
            reset();
            setShowModal(true);
          }}
          className="mt-4 md:mt-0 btn-primary flex items-center space-x-2"
        >
          <FaPlus />
          <span>Create Plan</span>
        </button>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <motion.div
            key={plan._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all"
          >
            <div className={`p-6 ${
              plan.name === 'enterprise' ? 'bg-gradient-to-r from-purple-500 to-purple-600' :
              plan.name === 'premium' ? 'bg-gradient-to-r from-primary-500 to-primary-600' :
              plan.name === 'basic' ? 'bg-gradient-to-r from-blue-500 to-blue-600' :
              'bg-gradient-to-r from-gray-500 to-gray-600'
            } text-white`}>
              <h3 className="text-2xl font-bold capitalize mb-2">{plan.name}</h3>
              <div className="flex items-baseline">
                <FaDollarSign className="text-2xl" />
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="ml-2">/{plan.duration} months</span>
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400 flex items-center">
                    <FaUniversity className="mr-2" /> Max Admins
                  </span>
                  <span className="font-semibold">{plan.limits?.maxAdmins || 1}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400 flex items-center">
                    <FaChalkboardTeacher className="mr-2" /> Max Teachers
                  </span>
                  <span className="font-semibold">{plan.limits?.maxTeachers || 10}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400 flex items-center">
                    <FaUsers className="mr-2" /> Max Students
                  </span>
                  <span className="font-semibold">{plan.limits?.maxStudents || 100}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400 flex items-center">
                    <FaCalendarAlt className="mr-2" /> Max Branches
                  </span>
                  <span className="font-semibold">{plan.limits?.maxBranches || 1}</span>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Features:
                </h4>
                <ul className="space-y-1">
                  {plan.features?.map((feature, index) => (
                    <li key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-start">
                      <FaCheckCircle className="text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              {plan.description && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  {plan.description}
                </p>
              )}

              <div className="flex justify-end space-x-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => handleEdit(plan)}
                  className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg"
                >
                  <FaEdit />
                </button>
                <button
                  onClick={() => {
                    setSelectedPlan(plan);
                    setShowDeleteDialog(true);
                  }}
                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Create/Edit Plan Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedPlan(null);
          reset();
        }}
        title={selectedPlan ? 'Edit Plan' : 'Create New Plan'}
      >
        <form onSubmit={handleSubmit(handleCreatePlan)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Plan Name *
            </label>
            <select
              {...register('name', { required: 'Plan name is required' })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Select Plan</option>
              <option value="free">Free</option>
              <option value="basic">Basic</option>
              <option value="premium">Premium</option>
              <option value="enterprise">Enterprise</option>
            </select>
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Price (₹) *
              </label>
              <input
                type="number"
                {...register('price', { required: 'Price is required', min: 0 })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              />
              {errors.price && (
                <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Duration (months) *
              </label>
              <input
                type="number"
                {...register('duration', { required: 'Duration is required', min: 1 })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              />
              {errors.duration && (
                <p className="mt-1 text-sm text-red-600">{errors.duration.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Features (one per line) *
            </label>
            <textarea
              {...register('features', { required: 'Features are required' })}
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              placeholder="Enter features, one per line"
            />
            {errors.features && (
              <p className="mt-1 text-sm text-red-600">{errors.features.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Admins
              </label>
              <input
                type="number"
                {...register('limits.maxAdmins', { min: 1 })}
                defaultValue={1}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Teachers
              </label>
              <input
                type="number"
                {...register('limits.maxTeachers', { min: 1 })}
                defaultValue={10}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Students
              </label>
              <input
                type="number"
                {...register('limits.maxStudents', { min: 1 })}
                defaultValue={100}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Branches
              </label>
              <input
                type="number"
                {...register('limits.maxBranches', { min: 1 })}
                defaultValue={1}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              {...register('description')}
              rows="2"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              placeholder="Brief description of the plan"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => {
                setShowModal(false);
                setSelectedPlan(null);
                reset();
              }}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              {selectedPlan ? 'Update Plan' : 'Create Plan'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedPlan(null);
        }}
        onConfirm={handleDelete}
        title="Delete Plan"
        message={`Are you sure you want to delete the ${selectedPlan?.name} plan? This action cannot be undone.`}
        type="danger"
      />
    </div>
  );
};

export default Subscriptions;