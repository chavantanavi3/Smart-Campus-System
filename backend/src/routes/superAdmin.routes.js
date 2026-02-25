const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  createCollegeAdmin,
  getCollegeAdmins,
  getColleges
} = require('../controllers/superAdmin.controller');

// All routes require super admin authentication
router.use(protect, authorize('super_admin'));

router.post('/create-college-admin', createCollegeAdmin);
router.get('/college-admins', getCollegeAdmins);
router.get('/colleges', getColleges);

module.exports = router;