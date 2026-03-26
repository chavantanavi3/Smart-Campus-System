// backend/src/controllers/parent.controller.js
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Assignment = require('../models/Assignment');
const Notice = require('../models/Notice');
const Event = require('../models/Event');
const Feedback = require('../models/Feedback');
const Payment = require('../models/Payment');
const SOSAlert = require('../models/SOSAlert');
const Fee = require('../models/Fee');

// @desc    Get parent dashboard
// @route   GET /api/parent/dashboard
// @access  Private/Parent
exports.getDashboard = async (req, res) => {
  try {
    const parentId = req.user.id;

    // Get child(ren) linked to parent
    const children = await User.find({ 
      parentId,
      role: 'student',
      isActive: true 
    }).select('name rollNumber branch semester profilePhoto');

    if (!children.length) {
      return res.json({
        success: true,
        data: {
          children: [],
          notices: [],
          events: [],
          message: 'No children linked to this account'
        }
      });
    }

    // Get data for each child
    const childData = await Promise.all(children.map(async (child) => {
      // Get attendance summary for current month
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      
      const endOfMonth = new Date();
      endOfMonth.setMonth(endOfMonth.getMonth() + 1);
      endOfMonth.setDate(0);
      endOfMonth.setHours(23, 59, 59, 999);

      const attendance = await Attendance.find({
        student: child._id,
        date: { $gte: startOfMonth, $lte: endOfMonth }
      });

      const totalClasses = attendance.length;
      const presentClasses = attendance.filter(a => a.status === 'present').length;
      const attendancePercentage = totalClasses > 0 
        ? (presentClasses / totalClasses) * 100 
        : 0;

      // Get recent marks
      const gradedAssignments = await Assignment.find({
        'submissions': {
          $elemMatch: {
            student: child._id,
            status: 'graded'
          }
        }
      })
        .select('title subject totalMarks submissions teacher dueDate')
        .populate('teacher', 'name')
        .sort('-updatedAt')
        .limit(5);

      const marks = gradedAssignments.map(assignment => {
        const submission = assignment.submissions.find(
          s => s.student.toString() === child._id.toString()
        );
        return {
          assignment: assignment.title,
          subject: assignment.subject,
          obtainedMarks: submission?.marks || 0,
          totalMarks: assignment.totalMarks,
          percentage: submission ? (submission.marks / assignment.totalMarks) * 100 : 0,
          teacher: assignment.teacher?.name || 'N/A',
          feedback: submission?.feedback,
          submittedDate: submission?.submissionDate
        };
      });

      // Get pending fees
      const pendingFees = await Payment.countDocuments({
        student: child._id,
        status: 'pending'
      });

      // Get upcoming assignments
      const upcomingAssignments = await Assignment.countDocuments({
        'submissions.student': { $ne: child._id },
        dueDate: { $gte: new Date() }
      });

      return {
        id: child._id,
        name: child.name,
        rollNumber: child.rollNumber,
        branch: child.branch,
        semester: child.semester,
        profilePhoto: child.profilePhoto,
        attendance: {
          total: totalClasses,
          present: presentClasses,
          percentage: Math.round(attendancePercentage * 10) / 10,
          monthly: attendance.map(a => ({
            date: a.date,
            status: a.status,
            subject: a.subject
          }))
        },
        recentMarks: marks,
        pendingFees,
        upcomingAssignments
      };
    }));

    // Get recent notices for parents
    const recentNotices = await Notice.find({
      targetAudience: { $in: ['all', 'parents'] },
      isActive: true,
      ...(req.user.college ? { college: req.user.college } : {}),
    })
      .sort('-createdAt')
      .limit(5)
      .populate('createdBy', 'name');

    // Get upcoming events
    const upcomingEvents = await Event.find({
      startDate: { $gte: new Date() },
      isActive: true,
      ...(req.user.college ? { college: req.user.college } : {}),
    })
      .sort('startDate')
      .limit(3);

    res.json({
      success: true,
      data: {
        children: childData,
        notices: recentNotices,
        events: upcomingEvents,
        totalChildren: children.length
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get child attendance details
// @route   GET /api/parent/attendance/:childId
// @access  Private/Parent
exports.getChildAttendance = async (req, res) => {
  try {
    const { childId } = req.params;
    const { from, to, subject } = req.query;

    // Verify parent owns this child
    const child = await User.findOne({
      _id: childId,
      parentId: req.user.id,
      role: 'student'
    });

    if (!child) {
      return res.status(403).json({ message: 'Not authorized to view this student' });
    }

    // Build date filter
    let dateFilter = {};
    if (from || to) {
      dateFilter = {};
      if (from) {
        const startDate = new Date(from);
        startDate.setHours(0, 0, 0, 0);
        dateFilter.$gte = startDate;
      }
      if (to) {
        const endDate = new Date(to);
        endDate.setHours(23, 59, 59, 999);
        dateFilter.$lte = endDate;
      }
    }

    let query = { student: childId };
    if (Object.keys(dateFilter).length) query.date = dateFilter;
    if (subject) query.subject = subject;

    const attendance = await Attendance.find(query)
      .populate('class', 'name')
      .populate('markedBy', 'name')
      .sort('-date');

    // Calculate subject-wise summary
    const subjectWise = {};
    attendance.forEach(record => {
      if (!subjectWise[record.subject]) {
        subjectWise[record.subject] = {
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          holiday: 0,
          leave: 0
        };
      }
      subjectWise[record.subject].total++;
      subjectWise[record.subject][record.status]++;
    });

    // Calculate monthly summary
    const monthlySummary = {};
    attendance.forEach(record => {
      const month = record.date.toLocaleString('default', { month: 'long', year: 'numeric' });
      if (!monthlySummary[month]) {
        monthlySummary[month] = {
          total: 0,
          present: 0,
          percentage: 0
        };
      }
      monthlySummary[month].total++;
      if (record.status === 'present') {
        monthlySummary[month].present++;
      }
    });

    // Calculate percentages for monthly summary
    Object.keys(monthlySummary).forEach(month => {
      const data = monthlySummary[month];
      data.percentage = data.total > 0 
        ? Math.round((data.present / data.total) * 100 * 10) / 10
        : 0;
    });

    res.json({
      success: true,
      child: {
        name: child.name,
        rollNumber: child.rollNumber,
        branch: child.branch,
        semester: child.semester
      },
      attendance,
      summary: {
        subjectWise,
        monthlySummary,
        totalClasses: attendance.length,
        presentClasses: attendance.filter(a => a.status === 'present').length,
        overallPercentage: attendance.length > 0 
          ? Math.round((attendance.filter(a => a.status === 'present').length / attendance.length) * 100 * 10) / 10
          : 0
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get child marks
// @route   GET /api/parent/marks/:childId
// @access  Private/Parent
exports.getChildMarks = async (req, res) => {
  try {
    const { childId } = req.params;

    // Verify parent owns this child
    const child = await User.findOne({
      _id: childId,
      parentId: req.user.id,
      role: 'student'
    });

    if (!child) {
      return res.status(403).json({ message: 'Not authorized to view this student' });
    }

    // Get all graded assignments
    const gradedAssignments = await Assignment.find({
      'submissions': {
        $elemMatch: {
          student: childId,
          status: 'graded'
        }
      }
    })
      .select('title subject totalMarks submissions teacher dueDate')
      .populate('teacher', 'name')
      .sort('-updatedAt');

    const marks = gradedAssignments.map(assignment => {
      const submission = assignment.submissions.find(
        s => s.student.toString() === childId
      );
      return {
        id: assignment._id,
        assignment: assignment.title,
        subject: assignment.subject,
        obtainedMarks: submission?.marks || 0,
        totalMarks: assignment.totalMarks,
        percentage: submission ? (submission.marks / assignment.totalMarks) * 100 : 0,
        teacher: assignment.teacher?.name || 'N/A',
        feedback: submission?.feedback,
        submittedDate: submission?.submissionDate,
        dueDate: assignment.dueDate
      };
    });

    // Calculate subject-wise averages
    const subjectAverages = {};
    marks.forEach(mark => {
      if (!subjectAverages[mark.subject]) {
        subjectAverages[mark.subject] = {
          total: 0,
          count: 0,
          average: 0
        };
      }
      subjectAverages[mark.subject].total += mark.percentage;
      subjectAverages[mark.subject].count++;
      subjectAverages[mark.subject].average = 
        subjectAverages[mark.subject].total / subjectAverages[mark.subject].count;
    });

    // Calculate overall statistics
    const overallStats = {
      totalAssignments: marks.length,
      averagePercentage: marks.length > 0 
        ? marks.reduce((acc, mark) => acc + mark.percentage, 0) / marks.length
        : 0,
      highestScore: marks.length > 0 
        ? Math.max(...marks.map(m => m.percentage))
        : 0,
      lowestScore: marks.length > 0 
        ? Math.min(...marks.map(m => m.percentage))
        : 0
    };

    res.json({
      success: true,
      child: {
        name: child.name,
        rollNumber: child.rollNumber,
        branch: child.branch,
        semester: child.semester
      },
      marks,
      subjectAverages,
      overallStats
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get child assignments
// @route   GET /api/parent/assignments/:childId
// @access  Private/Parent
exports.getChildAssignments = async (req, res) => {
  try {
    const { childId } = req.params;

    // Verify parent owns this child
    const child = await User.findOne({
      _id: childId,
      parentId: req.user.id,
      role: 'student'
    });

    if (!child) {
      return res.status(403).json({ message: 'Not authorized to view this student' });
    }

    // Get pending assignments
    const pendingAssignments = await Assignment.find({
      'submissions.student': { $ne: childId },
      dueDate: { $gte: new Date() },
      class: child.classId
    })
      .populate('class', 'name')
      .populate('teacher', 'name')
      .sort('dueDate');

    // Get submitted assignments
    const submittedAssignments = await Assignment.find({
      'submissions.student': childId
    })
      .populate('class', 'name')
      .populate('teacher', 'name')
      .sort('-submissions.submissionDate');

    // Enhance submitted assignments with submission details
    const enhancedSubmitted = submittedAssignments.map(assignment => {
      const submission = assignment.submissions.find(
        s => s.student.toString() === childId
      );
      return {
        ...assignment.toObject(),
        submissionDetails: submission
      };
    });

    res.json({
      success: true,
      child: {
        name: child.name,
        rollNumber: child.rollNumber
      },
      assignments: {
        pending: pendingAssignments,
        submitted: enhancedSubmitted,
        counts: {
          pending: pendingAssignments.length,
          submitted: submittedAssignments.length,
          total: pendingAssignments.length + submittedAssignments.length
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get child fee details
// @route   GET /api/parent/fees/:childId
// @access  Private/Parent
exports.getChildFees = async (req, res) => {
  try {
    const { childId } = req.params;

    // Verify parent owns this child
    const child = await User.findOne({
      _id: childId,
      parentId: req.user.id,
      role: 'student'
    });

    if (!child) {
      return res.status(403).json({ message: 'Not authorized to view this student' });
    }

    const payments = await Payment.find({ student: childId })
      .sort('-createdAt');

    const pendingPayments = payments.filter(p => p.status === 'pending');
    const completedPayments = payments.filter(p => p.status === 'success');

    // Calculate totals
    const totalPaid = completedPayments.reduce((sum, p) => sum + p.amount, 0);
    const totalPending = pendingPayments.reduce((sum, p) => sum + p.amount, 0);

    // Group by type
    const paymentsByType = {};
    payments.forEach(payment => {
      if (!paymentsByType[payment.type]) {
        paymentsByType[payment.type] = {
          total: 0,
          paid: 0,
          pending: 0,
          count: 0
        };
      }
      paymentsByType[payment.type].total += payment.amount;
      paymentsByType[payment.type].count++;
      if (payment.status === 'success') {
        paymentsByType[payment.type].paid += payment.amount;
      } else if (payment.status === 'pending') {
        paymentsByType[payment.type].pending += payment.amount;
      }
    });

    const feeDefinitions = await Fee.find({
      applicableTo: { $in: ['student', 'parent', 'all'] },
      ...(child.branchId ? { branchId: child.branchId } : { branch: child.branch }),
      ...(child.collegeId ? { collegeId: child.collegeId } : {}),
    }).sort('-createdAt');

    res.json({
      success: true,
      child: {
        name: child.name,
        rollNumber: child.rollNumber,
        semester: child.semester
      },
      fees: {
        definitions: feeDefinitions,
        payments,
        summary: {
          totalPaid,
          totalPending,
          totalOverall: totalPaid + totalPending,
          pendingCount: pendingPayments.length,
          completedCount: completedPayments.length
        },
        paymentsByType
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Submit feedback
// @route   POST /api/parent/feedback
// @access  Private/Parent
exports.submitFeedback = async (req, res) => {
  try {
    const { type, category, subject, message, rating, isAnonymous } = req.body;

    const feedback = await Feedback.create({
      user: req.user.id,
      type: type || 'general',
      category: category || 'suggestion',
      subject,
      message,
      rating,
      isAnonymous: isAnonymous || false,
      userAgent: req.get('User-Agent'),
      ipAddress: req.ip
    });

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      feedback: {
        id: feedback._id,
        subject: feedback.subject,
        status: feedback.status,
        createdAt: feedback.createdAt
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get parent notifications
// @route   GET /api/parent/notifications
// @access  Private/Parent
exports.getNotifications = async (req, res) => {
  try {
    const parentId = req.user.id;

    // Get children
    const children = await User.find({ parentId, role: 'student' }).select('_id name');
    const childIds = children.map(c => c._id);

    // Get recent notices for parents
    const notices = await Notice.find({
      targetAudience: { $in: ['all', 'parents'] },
      isActive: true,
      ...(req.user.college ? { college: req.user.college } : {}),
    })
      .sort('-createdAt')
      .limit(10)
      .select('title content createdAt isImportant');

    // Get SOS alerts for children (if any)
    const sosAlerts = await SOSAlert.find({
      user: { $in: childIds },
      status: 'active'
    })
      .populate('user', 'name rollNumber')
      .sort('-createdAt');

    // Get upcoming events
    const events = await Event.find({
      startDate: { $gte: new Date() },
      isActive: true,
      ...(req.user.college ? { college: req.user.college } : {}),
    })
      .sort('startDate')
      .limit(5)
      .select('title startDate venue type');

    res.json({
      success: true,
      notifications: {
        notices,
        sosAlerts,
        events,
        totalUnread: notices.filter(n => n.isImportant).length + sosAlerts.length
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
