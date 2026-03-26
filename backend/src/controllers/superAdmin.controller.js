// backend/src/controllers/superadmin.controller.js
const User = require('../models/User');
const College = require('../models/College');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const ApprovalRequest = require('../models/ApprovalRequest');
const { validationResult } = require('express-validator');
const { 
  generateActivationToken, 
  hashToken, 
  getTokenExpiry,
  generateCollegeCode 
} = require('../utils/tokenGenerator');
const { sendActivationEmail } = require('../utils/email.utils');

// ============= DASHBOARD STATS =============

// @desc    Get dashboard statistics
// @route   GET /api/superadmin/dashboard
// @access  Private/SuperAdmin
exports.getDashboardStats = async (req, res, next) => {
  try {
    console.log("GET /superadmin/dashboard - Request received");
    console.log("User:", req.user);
    
    const [
      totalColleges,
      activeColleges,
      pendingRequests,
      totalUsers,
      recentColleges,
      subscriptionStats
    ] = await Promise.all([
      College.countDocuments(),
      College.countDocuments({ isActive: true, 'subscription.status': 'active' }),
      ApprovalRequest.countDocuments({ status: 'pending' }),
      User.countDocuments({ role: { $ne: 'superadmin' } }),
      College.find().sort('-createdAt').limit(5).select('name code createdAt subscription.status'),
      College.aggregate([
        {
          $group: {
            _id: '$subscription.plan',
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    // Get user counts by role
    const userStats = await User.aggregate([
      {
        $match: { role: { $ne: 'superadmin' } }
      },
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    console.log("Dashboard stats calculated:", {
      totalColleges,
      activeColleges,
      pendingRequests,
      totalUsers,
      userStats,
      subscriptionStats
    });

    res.status(200).json({
      success: true,
      data: {
        totalColleges,
        activeColleges,
        pendingRequests,
        totalUsers,
        recentColleges,
        subscriptionStats,
        userStats
      }
    });
  } catch (error) {
    next(error);
  }
};

// ============= USER MANAGEMENT =============

// @desc    Get all users
// @route   GET /api/superadmin/users
// @access  Private/SuperAdmin
exports.getAllUsers = async (req, res, next) => {
  try {
    const { search, role, college, status, page = 1, limit = 10 } = req.query;
    
    // Build filter
    const filter = { role: { $ne: 'superadmin' } };
    
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (role) filter.role = role;
    if (status) filter.isActive = status === 'active';
    if (college) filter.collegeId = college;

    const users = await User.find(filter)
      .populate('collegeId', 'name')
      .select('-password -activationToken -activationExpires -resetPasswordToken -resetPasswordExpires')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all admins
// @route   GET /api/superadmin/admins
// @access  Private/SuperAdmin
exports.getAllAdmins = async (req, res, next) => {
  try {
    const { search, college, status, page = 1, limit = 10 } = req.query;
    
    // Build filter
    const filter = { role: 'admin' };
    
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (college) filter.collegeId = college;
    if (status) filter.isActive = status === 'active';

    const admins = await User.find(filter)
      .populate('collegeId', 'name')
      .select('-password -activationToken -activationExpires -resetPasswordToken -resetPasswordExpires')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: admins,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all admins error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create admin
// @route   POST /api/superadmin/admins
// @access  Private/SuperAdmin
exports.createAdmin = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, collegeId } = req.body;

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: 'Admin with this email already exists'
      });
    }

    // Generate activation token
    const rawToken = generateActivationToken();
    const hashedToken = hashToken(rawToken);
    const expires = getTokenExpiry();

    // Create admin user
    const admin = await User.create({
      firstName,
      lastName,
      email,
      phone,
      role: 'admin',
      collegeId,
      isActive: false,
      status: 'pendingActivation',
      activationToken: hashedToken,
      activationExpires: expires,
      createdBy: req.user.id
    });

    // Send activation email
    await sendActivationEmail(email, `${firstName} ${lastName}`, rawToken);

    res.status(201).json({
      success: true,
      message: 'Admin created and invitation sent',
      data: admin
    });
  } catch (error) {
    console.error('Create admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete admin
// @route   DELETE /api/superadmin/admins/:id
// @access  Private/SuperAdmin
exports.deleteAdmin = async (req, res, next) => {
  try {
    const admin = await User.findById(req.params.id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }

    if (admin.role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'User is not an admin'
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Admin deleted successfully'
    });
  } catch (error) {
    console.error('Delete admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// ============= COLLEGE MANAGEMENT =============

// @desc    Get all colleges
// @route   GET /api/superadmin/colleges
// @access  Private/SuperAdmin
exports.getColleges = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;

    const query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } }
      ];
    }

    if (status) {
      query['subscription.status'] = status;
    }

    const colleges = await College.find(query)
      .populate('createdBy', 'name email')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await College.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        colleges,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single college
// @route   GET /api/superadmin/colleges/:id
// @access  Private/SuperAdmin
exports.getCollege = async (req, res, next) => {
  try {
    const college = await College.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!college) {
      return res.status(404).json({
        success: false,
        message: 'College not found'
      });
    }

    // Get college users count
    const userCounts = await User.aggregate([
      {
        $match: { collegeId: college._id }
      },
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        college,
        stats: {
          totalAdmins: userCounts.find(u => u._id === 'collegeadmin')?.count || 0,
          totalTeachers: userCounts.find(u => u._id === 'teacher')?.count || 0,
          totalStudents: userCounts.find(u => u._id === 'student')?.count || 0
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create college
// @route   POST /api/superadmin/colleges
// @access  Private/SuperAdmin
exports.createCollege = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { name, address, contact } = req.body;

    // Check if college exists
    const existingCollege = await College.findOne({ name });
    if (existingCollege) {
      return res.status(400).json({
        success: false,
        message: 'College with this name already exists'
      });
    }

    const college = await College.create({
      ...req.body,
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'College created successfully',
      data: college
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update college
// @route   PUT /api/superadmin/colleges/:id
// @access  Private/SuperAdmin
exports.updateCollege = async (req, res, next) => {
  try {
    const college = await College.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!college) {
      return res.status(404).json({
        success: false,
        message: 'College not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'College updated successfully',
      data: college
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete college
// @route   DELETE /api/superadmin/colleges/:id
// @access  Private/SuperAdmin
exports.deleteCollege = async (req, res, next) => {
  try {
    console.log("Delete college request - ID:", req.params.id);
    console.log("Delete college request - User:", req.user);
    
    const college = await College.findById(req.params.id);
    console.log("Found college:", college);

    if (!college) {
      console.log("College not found");
      return res.status(404).json({
        success: false,
        message: 'College not found'
      });
    }

    // Soft delete - just deactivate
    college.isActive = false;
    college.subscription.status = 'inactive';
    await college.save();
    console.log("College updated successfully");

    // Deactivate all users of this college
    const userUpdateResult = await User.updateMany(
      { collegeId: college._id },
      { isActive: false }
    );
    console.log("Users updated:", userUpdateResult);

    res.status(200).json({
      success: true,
      message: 'College deactivated successfully'
    });
  } catch (error) {
    console.error("Delete college error:", error);
    next(error);
  }
};

// ============= APPROVAL REQUESTS =============

// @desc    Get approval requests
// @route   GET /api/superadmin/approval-requests
// @access  Private/SuperAdmin
exports.getApprovalRequests = async (req, res, next) => {
  try {
    console.log("GET /superadmin/approval-requests - Request received");
    console.log("Query params:", req.query);
    console.log("User:", req.user);
    
    const { status = 'pending', search, page = 1, limit = 10 } = req.query;
    const query = {};

    if (status) query.status = status;
    if (search) {
      query.$or = [
        { collegeName: { $regex: search, $options: 'i' } },
        { adminName: { $regex: search, $options: 'i' } },
        { adminEmail: { $regex: search, $options: 'i' } }
      ];
    }

    console.log("MongoDB query:", query);

    const requests = await ApprovalRequest.find(query)
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await ApprovalRequest.countDocuments(query);
    
    console.log("Found requests:", requests.length);
    console.log("Total count:", total);

    res.status(200).json({
      success: true,
      data: {
        requests,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve request
// @route   PUT /api/superadmin/approval-requests/:id/approve
// @access  Private/SuperAdmin
exports.approveRequest = async (req, res, next) => {
  try {
    const request = await ApprovalRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Request already processed'
      });
    }

    // Reuse existing college (by name/code) or create a new one
    let college = await College.findOne({
      $or: [
        { name: request.collegeName },
        { code: request.collegeCode }
      ]
    });

    if (!college) {
      try {
        college = await College.create({
          name: request.collegeName,
          code: request.collegeCode,
          address: request.address,
          contact: {
            email: request.adminEmail,
            phone: request.adminPhone
          },
          createdBy: req.user.id
        });
      } catch (err) {
        // Handle race-condition duplicate key by fetching existing record
        if (err.code === 11000) {
          college = await College.findOne({
            $or: [
              { name: request.collegeName },
              { code: request.collegeCode }
            ]
          });
        } else {
          throw err;
        }
      }
    } else {
      // Keep existing college metadata fresh from latest approved request
      college.address = request.address || college.address;
      college.contact = {
        ...(college.contact || {}),
        email: request.adminEmail || college.contact?.email,
        phone: request.adminPhone || college.contact?.phone
      };
      college.isActive = true;
      await college.save();
    }

    // Generate onboarding token for admin
    const rawToken = generateActivationToken();
    const hashedToken = hashToken(rawToken);
    const expires = getTokenExpiry();

    // Create college admin (or reactivate if already exists)
    const existingAdmin = await User.findOne({ email: request.adminEmail.toLowerCase() });
    if (existingAdmin) {
      existingAdmin.name = request.adminName;
      existingAdmin.role = 'admin';
      existingAdmin.college = college.name;
      existingAdmin.collegeId = college._id;
      existingAdmin.isActive = false;
      existingAdmin.status = 'invited';
      existingAdmin.activationToken = hashedToken;
      existingAdmin.activationExpires = expires;
      await existingAdmin.save();
    } else {
      await User.create({
        name: request.adminName,
        email: request.adminEmail.toLowerCase(),
        role: 'admin',
        college: college.name,
        collegeId: college._id,
        isActive: false,
        status: 'invited',
        activationToken: hashedToken,
        activationExpires: expires
      });
    }

    // Send onboarding email to approved admin (do not fail approval if SMTP is down)
    let emailSent = true;
    let emailError = null;
    try {
      await sendActivationEmail(request.adminEmail, request.adminName, rawToken);
    } catch (err) {
      emailSent = false;
      emailError = err.message;
    }

    // Update request
    request.status = 'approved';
    request.reviewedBy = req.user.id;
    request.reviewedAt = Date.now();
    await request.save();

    res.status(200).json({
      success: true,
      message: emailSent
        ? 'Request approved and invitation email sent successfully'
        : 'Request approved, but invitation email could not be sent',
      data: { college, email: request.adminEmail, expiresAt: expires, emailSent, emailError }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject request
// @route   PUT /api/superadmin/approval-requests/:id/reject
// @access  Private/SuperAdmin
exports.rejectRequest = async (req, res, next) => {
  try {
    const { reason } = req.body;

    const request = await ApprovalRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    request.status = 'rejected';
    request.notes = reason;
    request.reviewedBy = req.user.id;
    request.reviewedAt = Date.now();
    await request.save();

    res.status(200).json({
      success: true,
      message: 'Request rejected successfully'
    });
  } catch (error) {
    next(error);
  }
};

// ============= SUBSCRIPTION PLANS =============

// @desc    Get all subscription plans
// @route   GET /api/superadmin/subscription-plans
// @access  Private/SuperAdmin
exports.getSubscriptionPlans = async (req, res, next) => {
  try {
    const plans = await SubscriptionPlan.find().sort('price');

    res.status(200).json({
      success: true,
      data: plans
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create subscription plan
// @route   POST /api/superadmin/subscription-plans
// @access  Private/SuperAdmin
exports.createSubscriptionPlan = async (req, res, next) => {
  try {
    const plan = await SubscriptionPlan.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Subscription plan created',
      data: plan
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update subscription plan
// @route   PUT /api/superadmin/subscription-plans/:id
// @access  Private/SuperAdmin
exports.updateSubscriptionPlan = async (req, res, next) => {
  try {
    const plan = await SubscriptionPlan.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Plan updated',
      data: plan
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete subscription plan
// @route   DELETE /api/superadmin/subscription-plans/:id
// @access  Private/SuperAdmin
exports.deleteSubscriptionPlan = async (req, res, next) => {
  try {
    const plan = await SubscriptionPlan.findByIdAndDelete(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Plan deleted'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign plan to college
// @route   PUT /api/superadmin/colleges/:id/assign-plan
// @access  Private/SuperAdmin
exports.assignPlanToCollege = async (req, res, next) => {
  try {
    const { planId, duration } = req.body;

    const plan = await SubscriptionPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan not found'
      });
    }

    const college = await College.findById(req.params.id);
    if (!college) {
      return res.status(404).json({
        success: false,
        message: 'College not found'
      });
    }

    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + (duration || plan.duration));

    college.subscription = {
      plan: plan.name,
      status: 'active',
      startDate: new Date(),
      endDate,
      features: plan.features
    };

    college.settings = {
      maxAdmins: plan.limits.maxAdmins,
      maxTeachers: plan.limits.maxTeachers,
      maxStudents: plan.limits.maxStudents,
      maxBranches: plan.limits.maxBranches
    };

    await college.save();

    res.status(200).json({
      success: true,
      message: 'Plan assigned successfully',
      data: college
    });
  } catch (error) {
    next(error);
  }
};

// ============= PLATFORM SETTINGS =============

// @desc    Get platform settings
// @route   GET /api/superadmin/settings
// @access  Private/SuperAdmin
exports.getSettings = async (req, res, next) => {
  try {
    // You can create a Settings model or use a config file
    const settings = {
      platformName: 'Smart Campus ERP',
      version: '1.0.0',
      features: {
        allowSelfRegistration: true,
        requireApproval: true,
        enableSMS: false,
        enableEmailNotifications: true,
        enablePaymentGateway: true
      },
      security: {
        maxLoginAttempts: 5,
        lockoutDuration: 30,
        passwordMinLength: 6,
        requireStrongPassword: true
      },
      defaults: {
        defaultSubscriptionPlan: 'free',
        trialPeriodDays: 30,
        defaultLanguage: 'en',
        timezone: 'Asia/Kolkata'
      }
    };

    res.status(200).json({
      success: true,
      data: settings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update platform settings
// @route   PUT /api/superadmin/settings
// @access  Private/SuperAdmin
exports.updateSettings = async (req, res, next) => {
  try {
    // Update settings in database/config
    res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
      data: req.body
    });
  } catch (error) {
    next(error);
  }
};

// ============= ANALYTICS =============

// @desc    Get analytics data
// @route   GET /api/superadmin/analytics
// @access  Private/SuperAdmin
exports.getAnalytics = async (req, res, next) => {
  try {
    const { period = 'month' } = req.query;

    let dateFilter = {};
    const now = new Date();

    if (period === 'week') {
      dateFilter = {
        $gte: new Date(now.setDate(now.getDate() - 7))
      };
    } else if (period === 'month') {
      dateFilter = {
        $gte: new Date(now.setMonth(now.getMonth() - 1))
      };
    } else if (period === 'year') {
      dateFilter = {
        $gte: new Date(now.setFullYear(now.getFullYear() - 1))
      };
    }

    // User growth
    const userGrowth = await User.aggregate([
      {
        $match: {
          createdAt: dateFilter,
          role: { $ne: 'superadmin' }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    // College growth
    const collegeGrowth = await College.aggregate([
      {
        $match: { createdAt: dateFilter }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        userGrowth,
        collegeGrowth,
        period
      }
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Approve admin join request
// @route   POST /api/superadmin/approve-admin
// @access  Private (SuperAdmin)
exports.approveAdmin = async (req, res) => {
  try {
    const { name, email, collegeName, address, contact } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Create college
    const college = await College.create({
      name: collegeName,
      code: generateCollegeCode(collegeName),
      address,
      contact,
      createdBy: req.user.id
    });

    // Generate activation token
    const rawToken = generateActivationToken();
    const hashedToken = hashToken(rawToken);
    const expires = getTokenExpiry();

    // Create admin user
    const admin = await User.create({
      name,
      email,
      role: 'admin',
      collegeId: college._id,
      isActive: false,
      status: 'pendingActivation',
      activationToken: hashedToken,
      activationExpires: expires,
      createdBy: req.user.id
    });

    // Send activation email
    await sendActivationEmail(email, name, rawToken);

    res.status(201).json({
      success: true,
      message: 'Admin approved and invitation sent',
      data: {
        adminId: admin._id,
        collegeId: college._id,
        email: admin.email,
        expiresAt: expires
      }
    });
  } catch (error) {
    console.error('Approve admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
