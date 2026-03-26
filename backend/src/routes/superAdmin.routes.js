// backend/src/routes/superadmin.routes.js
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  // Dashboard
  getDashboardStats,
  approveAdmin,
  // User Management
  getAllUsers,
  getAllAdmins,
  createAdmin,
  deleteAdmin,
  // College Management
  getColleges,
  getCollege,
  createCollege,
  updateCollege,
  deleteCollege,
  // Approval Requests
  getApprovalRequests,
  approveRequest,
  rejectRequest,
  // Subscription Plans
  getSubscriptionPlans,
  createSubscriptionPlan,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  assignPlanToCollege,
  // Settings
  getSettings,
  updateSettings
} = require('../controllers/superAdmin.controller');

// All routes require superadmin authentication
router.use(protect, authorize('superadmin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// User Management
router.route('/users')
  .get(getAllUsers);

router.route('/admins')
  .get(getAllAdmins)
  .post([
    body('firstName').notEmpty().withMessage('First name is required'),
    body('lastName').notEmpty().withMessage('Last name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').matches(/^\d{10}$/).withMessage('Invalid phone number'),
    body('collegeId').notEmpty().withMessage('College is required')
  ], createAdmin);

router.delete('/admins/:id', deleteAdmin);

// College Management
router.route('/colleges')
  .get(getColleges)
  .post([
    body('name').notEmpty().withMessage('College name is required'),
    body('address.city').notEmpty().withMessage('City is required'),
    body('contact.email').isEmail().withMessage('Valid email is required')
  ], createCollege);

router.route('/colleges/:id')
  .get(getCollege)
  .put(updateCollege)
  .delete(deleteCollege);

// Approval Requests
router.get('/approval-requests', getApprovalRequests);
router.put('/approval-requests/:id/approve', approveRequest);
router.put('/approval-requests/:id/reject', rejectRequest);

// Subscription Plans
router.route('/subscription-plans')
  .get(getSubscriptionPlans)
  .post([
    body('name').isIn(['free', 'basic', 'premium', 'enterprise']).withMessage('Invalid plan name'),
    body('price').isNumeric().withMessage('Price must be a number'),
    body('duration').isInt({ min: 1 }).withMessage('Duration must be at least 1 month')
  ], createSubscriptionPlan);

router.route('/subscription-plans/:id')
  .put(updateSubscriptionPlan)
  .delete(deleteSubscriptionPlan);

router.put('/colleges/:id/assign-plan', assignPlanToCollege);

// Settings
router.route('/settings')
  .get(getSettings)
  .put(updateSettings);

 router.post('/approve-admin', approveAdmin); // New route for approving admin join requests
module.exports = router;
