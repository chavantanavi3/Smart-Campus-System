// backend/src/controllers/common.controller.js
const Notice = require('../models/Notice');
const Event = require('../models/Event');
const Poll = require('../models/Poll');
const ApprovalRequest = require('../models/ApprovalRequest');
const Attendance = require('../models/Attendance');
const Assignment = require('../models/Assignment');
const Payment = require('../models/Payment');
const SOSAlert = require('../models/SOSAlert');
const User = require('../models/User');
const Class = require('../models/Class');
const { generateCollegeCode } = require('../utils/tokenGenerator');
const { sendEmail } = require('../utils/email.utils');

// @desc    Get homepage notices
// @route   GET /api/notices
// @access  Public
exports.getNotices = async (req, res) => {
  try {
    const notices = await Notice.find({ isActive: true })
      .sort('-createdAt')
      .limit(5)
      .populate('createdBy', 'name')
      .select('title content category createdAt isImportant');

    res.json({
      success: true,
      notices
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get events preview
// @route   GET /api/events/preview
// @access  Public
exports.getEventsPreview = async (req, res) => {
  try {
    const events = await Event.find({
      isActive: true,
      startDate: { $gte: new Date() }
    })
      .sort('startDate')
      .limit(4)
      .select('title description startDate venue type image');

    res.json({
      success: true,
      events
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get campus highlights
// @route   GET /api/highlights
// @access  Public
exports.getCampusHighlights = async (req, res) => {
  try {
    const highlights = [
      {
        title: 'Smart Classrooms',
        description: 'All classrooms equipped with smart boards and digital learning tools',
        icon: 'academic'
      },
      {
        title: 'Digital Library',
        description: 'Access to 10,000+ e-books and research papers',
        icon: 'library'
      },
      {
        title: 'Wi-Fi Campus',
        description: 'High-speed internet across entire campus',
        icon: 'wifi'
      },
      {
        title: '24/7 Support',
        description: 'Round-the-clock technical and academic support',
        icon: 'support'
      }
    ];

    res.json({
      success: true,
      highlights
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Get active polls
// @route GET /api/polls
// @access Private
exports.getActivePolls = async (req, res) => {
  try {
    const polls = await Poll.find({
      isActive: true,
      endDate: { $gte: new Date() }
    }).sort('-createdAt');

    res.json({
      success: true,
      polls
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// @desc Submit poll vote
// @route POST /api/polls/:id/vote
// @access Private
exports.submitPollVote = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }

    const { optionIndex } = req.body;

    poll.options[optionIndex].votes += 1;
    await poll.save();

    res.json({
      success: true,
      message: 'Vote submitted successfully'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Submit demo request
// @route POST /api/public/demo-request
// @access Public
exports.submitDemoRequest = async (req, res) => {
  try {
    const { name, email, collegeName, collegeSize, interestedModules, phone } = req.body;

    // Validation
    if (!name || !email || !collegeName) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and college name are required'
      });
    }

    // Prevent duplicate active requests for same admin email
    const existingPending = await ApprovalRequest.findOne({
      adminEmail: email.toLowerCase(),
      status: 'pending'
    });

    if (existingPending) {
      return res.status(409).json({
        success: false,
        message: 'A pending request already exists for this email'
      });
    }

    const request = await ApprovalRequest.create({
      collegeName,
      collegeCode: generateCollegeCode(collegeName),
      adminName: name,
      adminEmail: email.toLowerCase(),
      adminPhone: phone || '',
      notes: `Size: ${collegeSize || 'N/A'} | Modules: ${(interestedModules || []).join(', ') || 'N/A'}`
    });

    res.status(201).json({
      success: true,
      message: 'Request submitted successfully. It is now visible in Super Admin approvals.',
      data: {
        requestId: request._id,
        status: request.status
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc Send a test SMTP email
// @route GET /api/test-email
// @access Public (temporary debug route)
exports.sendTestEmail = async (req, res) => {
  try {
    const target = (process.env.EMAIL_USER || '').trim();

    if (!target) {
      return res.status(500).json({
        success: false,
        message: 'EMAIL_USER is not configured in environment'
      });
    }

    await sendEmail({
      email: target,
      subject: 'Smart Campus SMTP Test Email',
      message: `
        <h2>SMTP Test Successful</h2>
        <p>This is a test email from Smart Campus backend.</p>
        <p>Time: ${new Date().toISOString()}</p>
      `
    });

    console.log(`Test email sent successfully to ${target}`);
    return res.status(200).json({
      success: true,
      message: `Test email sent successfully to ${target}`
    });
  } catch (error) {
    console.error('Test email failed:', error);
    return res.status(500).json({
      success: false,
      message: 'Test email failed',
      error: error.message
    });
  }
};

// @desc Trigger SOS alert for teacher/student/parent/branchAdmin
// @route POST /api/sos
// @access Private
exports.triggerSOS = async (req, res) => {
  try {
    const { latitude, longitude, address, alertType, description } = req.body;

    const sosAlert = await SOSAlert.create({
      user: req.user.id,
      location: {
        type: 'Point',
        coordinates: [Number(longitude) || 0, Number(latitude) || 0],
        address: address || 'Location not specified',
      },
      alertType: alertType || 'emergency',
      description: description || `Emergency SOS alert by ${req.user.role}`,
      status: 'active',
    });

    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    sosAlert.notifiedAdmins = admins.map((admin) => admin._id);
    await sosAlert.save();

    return res.status(201).json({
      success: true,
      message: 'SOS alert sent successfully. Help is on the way!',
      alert: {
        id: sosAlert._id,
        status: sosAlert.status,
        timestamp: sosAlert.createdAt,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Chatbot query for teacher/student/parent/branchAdmin
// @route POST /api/chatbot
// @access Private
exports.chatbotQuery = async (req, res) => {
  try {
    const query = String(req.body.query || '').trim();
    if (!query) {
      return res.status(400).json({ success: false, message: 'query is required' });
    }

    const lowerQuery = query.toLowerCase();
    const role = req.user.role;
    let response = '';

    if (role === 'student') {
      if (lowerQuery.includes('attendance') || lowerQuery.includes('present')) {
        const attendance = await Attendance.find({ student: req.user.id });
        const total = attendance.length;
        const present = attendance.filter((a) => a.status === 'present').length;
        const percentage = total > 0 ? (present / total) * 100 : 0;
        response = `Your attendance is ${percentage.toFixed(1)}% (${present}/${total}).`;
      } else if (lowerQuery.includes('assignment') || lowerQuery.includes('homework')) {
        const pending = await Assignment.countDocuments({
          'submissions.student': { $ne: req.user.id },
          dueDate: { $gte: new Date() },
        });
        response = `You have ${pending} pending assignments.`;
      } else if (lowerQuery.includes('fee') || lowerQuery.includes('payment') || lowerQuery.includes('dues')) {
        const pendingFees = await Payment.countDocuments({ student: req.user.id, status: 'pending' });
        response = `You have ${pendingFees} pending fee entries.`;
      } else {
        response = 'Ask me about attendance, assignments, events, fees, marks, or exams.';
      }
    } else if (role === 'teacher') {
      if (lowerQuery.includes('class')) {
        const totalClasses = await Class.countDocuments({
          $or: [{ classTeacher: req.user.id }, { 'subjects.teacher': req.user.id }],
          isActive: true,
        });
        response = `You are assigned to ${totalClasses} classes.`;
      } else if (lowerQuery.includes('attendance')) {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayMarked = await Attendance.countDocuments({
          markedBy: req.user.id,
          date: { $gte: todayStart },
        });
        response = `You have marked attendance for ${todayMarked} records today.`;
      } else {
        response = 'Ask me about your classes, attendance status, assignments, or today schedule.';
      }
    } else if (role === 'parent') {
      const childCount = await User.countDocuments({ parentId: req.user.id, role: 'student', isActive: true });
      if (lowerQuery.includes('child') || lowerQuery.includes('children')) {
        response = `You have ${childCount} linked child account(s).`;
      } else if (lowerQuery.includes('attendance')) {
        response = 'Open your child attendance section to view latest attendance trends.';
      } else {
        response = `You have ${childCount} linked child account(s). Ask me about child attendance, marks, assignments, or fees.`;
      }
    } else if (role === 'branchAdmin') {
      if (lowerQuery.includes('teacher')) {
        const teacherCount = await User.countDocuments({ role: 'teacher', branchId: req.user.branchId, isActive: true });
        response = `Your branch currently has ${teacherCount} active teachers.`;
      } else if (lowerQuery.includes('student')) {
        const studentCount = await User.countDocuments({ role: 'student', branchId: req.user.branchId, isActive: true });
        response = `Your branch currently has ${studentCount} active students.`;
      } else if (lowerQuery.includes('class')) {
        const classCount = await Class.countDocuments({ branch: req.user.branch, isActive: true });
        response = `Your branch currently has ${classCount} active classes.`;
      } else {
        response = 'Ask me about branch teachers, students, classes, attendance, or subjects.';
      }
    } else {
      response = 'Chatbot is enabled for teacher, student, parent, and branch admin roles.';
    }

    return res.json({
      success: true,
      response,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};
