// backend/src/controllers/student.controller.js
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Assignment = require('../models/Assignment');
const Event = require('../models/Event');
const { MessMenu, MessOrder } = require('../models/MessMenu');
const Payment = require('../models/Payment');
const SOSAlert = require('../models/SOSAlert');
const Feedback = require('../models/Feedback');
const Notice = require('../models/Notice');
const Poll = require('../models/Poll');
const crypto = require('crypto');
const Fee = require('../models/Fee');
const Razorpay = require('razorpay');

const getRazorpayClient = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay keys not configured');
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// @desc    Get student dashboard
// @route   GET /api/student/dashboard
// @access  Private/Student
exports.getDashboard = async (req, res) => {
  try {
    const studentId = req.user.id;

    // Get current date filters
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    // Fetch all dashboard data in parallel
    const [
      attendanceSummary,
      upcomingAssignments,
      submittedAssignments,
      upcomingEvents,
      recentPayments,
      recentNotices,
      activePolls,
      messOrders
    ] = await Promise.all([
      // Attendance summary for current month
      Attendance.aggregate([
        {
          $match: {
            student: studentId,
            date: { $gte: startOfMonth, $lte: endOfMonth }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            present: {
              $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] }
            },
            absent: {
              $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] }
            },
            late: {
              $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] }
            },
            leave: {
              $sum: { $cond: [{ $eq: ['$status', 'leave'] }, 1, 0] }
            }
          }
        }
      ]),

      // Upcoming assignments (pending)
      Assignment.find({
        'submissions.student': { $ne: studentId },
        dueDate: { $gte: new Date() }
      })
        .populate('class', 'name')
        .populate('teacher', 'name')
        .sort('dueDate')
        .limit(5),

      // Recently submitted assignments
      Assignment.find({
        'submissions.student': studentId
      })
        .populate('class', 'name')
        .populate('teacher', 'name')
        .sort('-updatedAt')
        .limit(5),

      // Upcoming events
      Event.find({
        startDate: { $gte: new Date() },
        isActive: true,
        ...(req.user.college ? { college: req.user.college } : {}),
      })
        .sort('startDate')
        .limit(3),

      // Recent payments
      Payment.find({ student: studentId })
        .sort('-createdAt')
        .limit(5),

      // Recent notices
      Notice.find({
        $or: [
          { targetAudience: { $in: ['all', 'students'] } },
          { targetBranches: req.user.branch },
          { targetSemesters: req.user.semester }
        ],
        isActive: true,
        ...(req.user.college ? { college: req.user.college } : {}),
      })
        .sort('-createdAt')
        .limit(5)
        .populate('createdBy', 'name'),

      // Active polls
      Poll.find({
        isActive: true,
        startDate: { $lte: new Date() },
        endDate: { $gte: new Date() },
        $or: [
          { targetAudience: { $in: ['all', 'students'] } },
          { targetBranches: req.user.branch }
        ]
      })
        .limit(3),

      // Today's mess orders
      MessOrder.find({
        student: studentId,
        date: {
          $gte: today,
          $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
        }
      })
    ]);

    // Calculate attendance percentage
    const attendance = attendanceSummary[0] || {
      total: 0,
      present: 0,
      absent: 0,
      late: 0,
      leave: 0
    };
    
    const attendancePercentage = attendance.total > 0
      ? (attendance.present / attendance.total) * 100
      : 0;

    res.json({
      success: true,
      data: {
        user: {
          name: req.user.name,
          email: req.user.email,
          branch: req.user.branch,
          semester: req.user.semester,
          rollNumber: req.user.rollNumber,
          profilePhoto: req.user.profilePhoto,
          points: req.user.points || 0,
          mood: req.user.mood
        },
        attendance: {
          ...attendance,
          percentage: Math.round(attendancePercentage * 10) / 10
        },
        assignments: {
          upcoming: upcomingAssignments,
          submitted: submittedAssignments
        },
        events: upcomingEvents,
        payments: recentPayments,
        notices: recentNotices,
        polls: activePolls,
        messOrders,
        stats: {
          totalEvents: upcomingEvents.length,
          pendingAssignments: upcomingAssignments.length,
          unreadNotices: recentNotices.length,
          activePolls: activePolls.length
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get student attendance
// @route   GET /api/student/attendance
// @access  Private/Student
exports.getAttendance = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { subject, from, to, month } = req.query;

    let query = { student: studentId };

    // Date filtering
    if (from || to || month) {
      query.date = {};
      
      if (month) {
        const [year, monthNum] = month.split('-');
        const startDate = new Date(year, monthNum - 1, 1);
        const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);
        query.date.$gte = startDate;
        query.date.$lte = endDate;
      }
      
      if (from) {
        const startDate = new Date(from);
        startDate.setHours(0, 0, 0, 0);
        query.date.$gte = startDate;
      }
      
      if (to) {
        const endDate = new Date(to);
        endDate.setHours(23, 59, 59, 999);
        query.date.$lte = endDate;
      }
    }

    if (subject) query.subject = subject;

    const attendance = await Attendance.find(query)
      .populate('class', 'name branch semester')
      .populate('markedBy', 'name')
      .sort('-date');

    // Calculate subject-wise summary
    const subjectWise = {};
    const monthlyData = {};
    
    attendance.forEach(record => {
      // Subject wise
      if (!subjectWise[record.subject]) {
        subjectWise[record.subject] = {
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          leave: 0,
          holiday: 0,
          percentage: 0
        };
      }
      subjectWise[record.subject].total++;
      subjectWise[record.subject][record.status]++;

      // Monthly data
      const monthKey = record.date.toLocaleString('default', { month: 'long', year: 'numeric' });
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          total: 0,
          present: 0,
          percentage: 0
        };
      }
      monthlyData[monthKey].total++;
      if (record.status === 'present') {
        monthlyData[monthKey].present++;
      }
    });

    // Calculate percentages
    Object.keys(subjectWise).forEach(subject => {
      const data = subjectWise[subject];
      data.percentage = data.total > 0 
        ? Math.round((data.present / data.total) * 100 * 10) / 10
        : 0;
    });

    Object.keys(monthlyData).forEach(month => {
      const data = monthlyData[month];
      data.percentage = data.total > 0 
        ? Math.round((data.present / data.total) * 100 * 10) / 10
        : 0;
    });

    // Overall statistics
    const totalClasses = attendance.length;
    const presentClasses = attendance.filter(a => a.status === 'present').length;
    const overallPercentage = totalClasses > 0 
      ? Math.round((presentClasses / totalClasses) * 100 * 10) / 10
      : 0;

    res.json({
      success: true,
      attendance,
      summary: {
        subjectWise,
        monthly: monthlyData,
        overall: {
          total: totalClasses,
          present: presentClasses,
          absent: attendance.filter(a => a.status === 'absent').length,
          late: attendance.filter(a => a.status === 'late').length,
          leave: attendance.filter(a => a.status === 'leave').length,
          percentage: overallPercentage
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get student assignments
// @route   GET /api/student/assignments
// @access  Private/Student
exports.getAssignments = async (req, res) => {
  try {
    const studentId = req.user.id;

    const [pendingAssignments, submittedAssignments] = await Promise.all([
      // Pending assignments
      Assignment.find({
        'submissions.student': { $ne: studentId },
        dueDate: { $gte: new Date() },
        class: req.user.classId
      })
        .populate('class', 'name')
        .populate('teacher', 'name')
        .sort('dueDate'),

      // Submitted assignments
      Assignment.find({
        'submissions.student': studentId
      })
        .populate('class', 'name')
        .populate('teacher', 'name')
        .sort('-submissions.submissionDate')
    ]);

    // Enhance submitted assignments with submission details
    const enhancedSubmitted = submittedAssignments.map(assignment => {
      const submission = assignment.submissions.find(
        s => s.student.toString() === studentId
      );
      return {
        ...assignment.toObject(),
        submission: {
          ...submission.toObject(),
          isLate: new Date(submission.submissionDate) > assignment.dueDate,
          status: submission.status
        }
      };
    });

    res.json({
      success: true,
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

// @desc    Submit assignment
// @route   POST /api/student/assignments/:id/submit
// @access  Private/Student
exports.submitAssignment = async (req, res) => {
  try {
    const assignmentId = req.params.id;
    const { fileUrl, remarks } = req.body;

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Check deadline
    if (new Date() > assignment.dueDate) {
      return res.status(400).json({ message: 'Assignment deadline has passed' });
    }

    // Check if already submitted
    const existingSubmission = assignment.submissions.find(
      s => s.student.toString() === req.user.id
    );

    if (existingSubmission) {
      return res.status(400).json({ message: 'Assignment already submitted' });
    }

    // Add submission
    assignment.submissions.push({
      student: req.user.id,
      fileUrl,
      remarks,
      submissionDate: new Date(),
      status: 'submitted'
    });

    await assignment.save();

    // Award points
    req.user.points = (req.user.points || 0) + 10;
    await req.user.save();

    res.json({
      success: true,
      message: 'Assignment submitted successfully',
      points: req.user.points
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get student marks
// @route   GET /api/student/marks
// @access  Private/Student
exports.getMarks = async (req, res) => {
  try {
    const studentId = req.user.id;

    const gradedAssignments = await Assignment.find({
      'submissions': {
        $elemMatch: {
          student: studentId,
          status: 'graded'
        }
      }
    })
      .select('title subject totalMarks submissions teacher dueDate')
      .populate('teacher', 'name');

    const marks = gradedAssignments.map(assignment => {
      const submission = assignment.submissions.find(
        s => s.student.toString() === studentId
      );
      return {
        id: assignment._id,
        assignment: assignment.title,
        subject: assignment.subject,
        obtainedMarks: submission.marks,
        totalMarks: assignment.totalMarks,
        percentage: (submission.marks / assignment.totalMarks) * 100,
        teacher: assignment.teacher?.name || 'N/A',
        feedback: submission.feedback,
        submittedDate: submission.submissionDate,
        gradedDate: submission.updatedAt
      };
    });

    // Calculate statistics
    const statistics = {
      totalAssignments: marks.length,
      averagePercentage: marks.length > 0 
        ? marks.reduce((acc, m) => acc + m.percentage, 0) / marks.length
        : 0,
      highestScore: marks.length > 0 
        ? Math.max(...marks.map(m => m.percentage))
        : 0,
      lowestScore: marks.length > 0 
        ? Math.min(...marks.map(m => m.percentage))
        : 0,
      subjectWise: {}
    };

    // Subject wise breakdown
    marks.forEach(mark => {
      if (!statistics.subjectWise[mark.subject]) {
        statistics.subjectWise[mark.subject] = {
          total: 0,
          sum: 0,
          average: 0,
          assignments: []
        };
      }
      statistics.subjectWise[mark.subject].total++;
      statistics.subjectWise[mark.subject].sum += mark.percentage;
      statistics.subjectWise[mark.subject].average = 
        statistics.subjectWise[mark.subject].sum / statistics.subjectWise[mark.subject].total;
      statistics.subjectWise[mark.subject].assignments.push(mark);
    });

    res.json({
      success: true,
      marks,
      statistics
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get available events
// @route   GET /api/student/events
// @access  Private/Student
exports.getEvents = async (req, res) => {
  try {
    const studentId = req.user.id;

    const [upcomingEvents, registeredEvents] = await Promise.all([
      // Upcoming events (not registered)
      Event.find({
        startDate: { $gte: new Date() },
        isActive: true,
        ...(req.user.college ? { college: req.user.college } : {}),
        'participants.student': { $ne: studentId }
      })
        .sort('startDate'),

      // Events student is registered for
      Event.find({
        'participants.student': studentId,
        isActive: true,
        ...(req.user.college ? { college: req.user.college } : {}),
      })
        .sort('startDate')
    ]);

    res.json({
      success: true,
      events: {
        upcoming: upcomingEvents,
        registered: registeredEvents,
        counts: {
          upcoming: upcomingEvents.length,
          registered: registeredEvents.length
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Register for event
// @route   POST /api/student/events/:id/register
// @access  Private/Student
exports.registerForEvent = async (req, res) => {
  try {
    const eventId = req.params.id;

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if already registered
    const existingRegistration = event.participants.find(
      p => p.student.toString() === req.user.id
    );

    if (existingRegistration) {
      return res.status(400).json({ message: 'Already registered for this event' });
    }

    // Check registration deadline
    if (event.registrationDeadline && new Date() > event.registrationDeadline) {
      return res.status(400).json({ message: 'Registration deadline has passed' });
    }

    // Check max participants
    if (event.maxParticipants && event.participants.length >= event.maxParticipants) {
      return res.status(400).json({ message: 'Event is full' });
    }

    // Add registration
    event.participants.push({
      student: req.user.id,
      registrationDate: new Date()
    });

    await event.save();

    // Award points
    req.user.points = (req.user.points || 0) + 20;
    await req.user.save();

    res.json({
      success: true,
      message: 'Successfully registered for event',
      points: req.user.points
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create mess order
// @route   POST /api/student/mess/order
// @access  Private/Student
exports.createMessOrder = async (req, res) => {
  try {
    const { date, mealType, items, paymentMethod } = req.body;

    if (!date) {
      return res.status(400).json({ message: "date is required" });
    }

    // Check if order already exists for this date and meal type
    const existingOrder = await MessOrder.findOne({
      student: req.user.id,
      date: new Date(date),
      mealType
    });

    if (existingOrder) {
      return res.status(400).json({ 
        message: `You already have an order for ${mealType} on this date` 
      });
    }

    const orderDate = new Date(date);
    if (Number.isNaN(orderDate.getTime())) {
      return res.status(400).json({ message: "Invalid date" });
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    if (orderDate < todayStart) {
      return res.status(400).json({ message: "Cannot place order for past dates" });
    }

    const dayName = orderDate.toLocaleDateString("en-US", { weekday: "long" });
    const menu = await MessMenu.findOne({ day: dayName, isActive: true });
    const cutoffTimes = menu?.cutoffTimes || {
      breakfast: "08:30",
      lunch: "12:30",
      snacks: "16:30",
      dinner: "20:30",
    };

    const priceLookup = {
      breakfast: new Map((menu?.breakfast || []).map((i) => [i.name, i.price])),
      lunch: new Map((menu?.lunch || []).map((i) => [i.name, i.price])),
      snacks: new Map((menu?.snacks || []).map((i) => [i.name, i.price])),
      dinner: new Map((menu?.dinner || []).map((i) => [i.name, i.price])),
      specialItems: new Map((menu?.specialItems || []).map((i) => [i.name, i.price])),
    };

    const now = new Date();
    const isToday =
      orderDate.getFullYear() === now.getFullYear() &&
      orderDate.getMonth() === now.getMonth() &&
      orderDate.getDate() === now.getDate();

    if (isToday) {
      const blockedMealTypes = new Set();
      (items || []).forEach((item) => {
        const mt = item.mealType || mealType;
        const cutoff = cutoffTimes?.[mt];
        if (cutoff) {
          const [hh, mm] = String(cutoff).split(":").map((v) => Number(v));
          const cutoffDate = new Date(orderDate);
          cutoffDate.setHours(hh || 0, mm || 0, 0, 0);
          if (now > cutoffDate) blockedMealTypes.add(mt);
        }
      });
      if (blockedMealTypes.size) {
        return res.status(400).json({
          message: `Order time passed for: ${Array.from(blockedMealTypes).join(", ")}`,
        });
      }
    }

    const normalizedItems = (items || []).map((item) => {
      const mt = item.mealType || mealType || "custom";
      const fallbackPrice = Number(item.price || 0);
      const price =
        priceLookup[mt]?.get(item.name) ??
        priceLookup.specialItems.get(item.name) ??
        (Number.isNaN(fallbackPrice) ? 0 : fallbackPrice);
      return {
        name: item.name,
        quantity: Number(item.quantity) || 1,
        price,
        mealType: mt,
      };
    });

    const totalAmount = normalizedItems.reduce(
      (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
      0
    );

    const order = await MessOrder.create({
      student: req.user.id,
      date: orderDate,
      mealType,
      items: normalizedItems,
      totalAmount,
      transactionId: `MESS-${Date.now()}-${req.user.id.substring(0, 6)}`,
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentMethod: paymentMethod || 'cash'
    });

    res.status(201).json({
      success: true,
      message: 'Mess order placed successfully',
      order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get student mess orders
// @route   GET /api/student/mess/orders
// @access  Private/Student
exports.getMessOrders = async (req, res) => {
  try {
    const { from, to, status } = req.query;
    let query = { student: req.user.id };

    if (from || to) {
      query.date = {};
      if (from) query.date.$gte = new Date(from);
      if (to) query.date.$lte = new Date(to);
    }

    if (status) query.status = status;

    const orders = await MessOrder.find(query)
      .sort('-date');

    // Group orders by status
    const grouped = {
      confirmed: orders.filter(o => o.status === 'confirmed'),
      served: orders.filter(o => o.status === 'served'),
      cancelled: orders.filter(o => o.status === 'cancelled'),
      pending: orders.filter(o => o.status === 'pending')
    };

    res.json({
      success: true,
      orders,
      grouped,
      totals: {
        totalOrders: orders.length,
        totalSpent: orders
          .filter(o => o.status === 'served')
          .reduce((sum, o) => sum + o.totalAmount, 0)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Cancel mess order
// @route   PUT /api/student/mess/orders/:id/cancel
// @access  Private/Student
exports.cancelMessOrder = async (req, res) => {
  try {
    const order = await MessOrder.findOne({
      _id: req.params.id,
      student: req.user.id
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if order can be cancelled (not too close to meal time)
    const orderDate = new Date(order.date);
    const now = new Date();
    
    if (orderDate < now) {
      return res.status(400).json({ message: 'Cannot cancel past orders' });
    }

    order.status = 'cancelled';
    await order.save();

    res.json({
      success: true,
      message: 'Order cancelled successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Make payment
// @route   POST /api/student/payments
// @access  Private/Student
exports.makePayment = async (req, res) => {
  try {
    const { amount, type, description, paymentMethod } = req.body;
    const numericAmount = Number(amount);

    if (!numericAmount || numericAmount <= 0) {
      return res.status(400).json({ message: "Valid amount is required" });
    }

    // Generate unique transaction references.
    const transactionId = `PAY-${Date.now()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const receiptNumber = `RCP-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const payment = await Payment.create({
      student: req.user.id,
      transactionId,
      receiptNumber,
      amount: numericAmount,
      type,
      description,
      paymentMethod,
      status: "success", // In production this should depend on gateway callback.
      semester: req.user.semester,
      academicYear: new Date().getFullYear().toString(),
      metadata: {
        source: "student-portal",
        branch: req.user.branch || null,
      },
    });

    // Award points: 1 point for every 100 INR paid.
    req.user.points = (req.user.points || 0) + Math.floor(numericAmount / 100);
    await req.user.save();

    res.status(201).json({
      success: true,
      message: "Payment successful",
      payment: {
        _id: payment._id,
        transactionId: payment.transactionId,
        receiptNumber: payment.receiptNumber,
        amount: payment.amount,
        type: payment.type,
        description: payment.description,
        paymentMethod: payment.paymentMethod,
        status: payment.status,
        paymentDate: payment.paymentDate,
        semester: payment.semester,
        academicYear: payment.academicYear,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create Razorpay order for payment
// @route   POST /api/student/payments/create-order
// @access  Private/Student
exports.createPaymentOrder = async (req, res) => {
  try {
    const { amount, type, description, paymentMethod } = req.body;
    const numericAmount = Number(amount);

    if (!numericAmount || numericAmount <= 0) {
      return res.status(400).json({ message: "Valid amount is required" });
    }

    const razorpay = getRazorpayClient();
    const receiptNumber = `RCP-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const order = await razorpay.orders.create({
      amount: Math.round(numericAmount * 100),
      currency: "INR",
      receipt: receiptNumber,
      payment_capture: 1,
    });

    const transactionId = `PAY-${Date.now()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const payment = await Payment.create({
      student: req.user.id,
      transactionId,
      receiptNumber,
      amount: numericAmount,
      type,
      description,
      paymentMethod: paymentMethod || "card",
      status: "pending",
      semester: req.user.semester,
      academicYear: new Date().getFullYear().toString(),
      metadata: {
        source: "student-portal",
        branch: req.user.branch || null,
        razorpayOrderId: order.id,
      },
    });

    res.status(201).json({
      success: true,
      order,
      paymentId: payment._id,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Verify Razorpay payment
// @route   POST /api/student/payments/verify
// @access  Private/Student
exports.verifyPayment = async (req, res) => {
  try {
    const { orderId, paymentId, signature, paymentRecordId } = req.body;
    if (!orderId || !paymentId || !signature || !paymentRecordId) {
      return res.status(400).json({ message: "Missing verification details" });
    }

    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const payment = await Payment.findOne({ _id: paymentRecordId, student: req.user.id });
    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    if (expected !== signature) {
      payment.status = "failed";
      payment.metadata = {
        ...payment.metadata,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: signature,
        failureReason: "Signature mismatch",
      };
      await payment.save();
      return res.status(400).json({ message: "Payment verification failed" });
    }

    if (payment.status !== "success") {
      payment.status = "success";
      payment.paymentDate = new Date();
      payment.transactionId = paymentId;
      payment.metadata = {
        ...payment.metadata,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: signature,
      };
      await payment.save();

      req.user.points = (req.user.points || 0) + Math.floor(payment.amount / 100);
      await req.user.save();
    }

    res.json({ success: true, payment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Mark payment as failed/cancelled
// @route   POST /api/student/payments/failed
// @access  Private/Student
exports.markPaymentFailed = async (req, res) => {
  try {
    const { paymentRecordId, reason } = req.body;
    if (!paymentRecordId) {
      return res.status(400).json({ message: "paymentRecordId is required" });
    }
    const payment = await Payment.findOne({ _id: paymentRecordId, student: req.user.id });
    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }
    if (payment.status === "success") {
      return res.json({ success: true, payment });
    }
    payment.status = "failed";
    payment.metadata = {
      ...payment.metadata,
      failureReason: reason || "Payment cancelled",
    };
    await payment.save();
    res.json({ success: true, payment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc Get payment receipt
// @route GET /api/student/payments/:id/receipt
// @access Private/Student
exports.getPaymentReceipt = async (req, res) => {
try {
     const payment = await Payment.findOne({
    _id: req.params.id,
    student: req.user.id
}).populate('student', 'name rollNumber branch semester email');

if (!payment) {
return res.status(404).json({ message: 'Payment not found' });
}

const receipt = {
  receiptNumber: payment.receiptNumber,
  transactionId: payment.transactionId,
  date: payment.paymentDate,
  issuedAt: payment.createdAt,
  student: {
    id: payment.student._id,
    name: payment.student.name,
    rollNumber: payment.student.rollNumber,
    branch: payment.student.branch,
    semester: payment.student.semester,
    email: payment.student.email,
  },
  payment: {
    id: payment._id,
    amount: payment.amount,
    type: payment.type,
    description: payment.description,
    method: payment.paymentMethod,
    status: payment.status,
    semester: payment.semester,
    academicYear: payment.academicYear,
  },
  college: {
    name: req.user.college || "Smart Campus College",
    branch: req.user.branch || "N/A",
    address: "Campus Office",
    gst: "N/A",
  },
};
    res.json({
    success: true,
    receipt
  });
} catch (error) {
console.error(error); 
res.status(500).json({ message: 'Server error', error: error.message });
}
};

// @desc Get payment history
// @route GET /api/student/payments
// @access Private/Student
exports.getPaymentHistory = async (req, res) => {
  try {
    const { status, type, page = 1, limit = 10} = req.query;
    let query = { student: req.user.id };
    if (status) query.status = status;
    if (type) query.type = type;

    const payments = await Payment.find(query)
      .sort('-paymentDate')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

const total = await Payment.countDocuments(query);
// Calculate totals
  const totals = await Payment.aggregate([
   { $match: { student: req.user.id, status: 'success' } },
   {
    $group: {
    _id: null,
    totalAmount: { $sum: '$amount' },
      totalPayments: { $sum: 1 }  ,
      byType: {
        $push: {
          type: '$type',
          amount: '$amount'
        }
      }
    }
  } 
]);
  res.json({
    success: true,
    payments,
    pagination: {
     total,
     page: parseInt(page),
     pages: Math.ceil(total / parseInt(limit))
     },  
      totals: totals[0] || { totalAmount: 0, totalPayments: 0 }
   });
 } catch (error) {
   console.error(error);
   res.status(500).json({ message: 'Server error', error: error.message });
  }
  };

// @desc Trigger SOS alert
// @route POST/api/student/sos
// @access Private/Student
   exports.triggerSOS = async (req, res) => {
   try {
    const { latitude, longitude, address, alertType, description} = req.body;
   
    const sosAlert = await SOSAlert.create({
           user: req.user.id,
           location: {
           type: 'Point',
           coordinates: [longitude || 0, latitude || 0],
           address: address || 'Location not specified',
           },
           alertType: alertType || 'emergency',
           description: description || 'Emergency SOS alert',
           status: 'active'
          });
   
          // Find all admins to notify
          const admins = await User.find({ role: 'admin' }).select('_id');
          sosAlert.notifiedAdmins = admins.map(admin => admin._id);
          await sosAlert.save();

    // TODO: Send real-time notifications via socket.io
    // io.emit('new-sos', { alert: sosAlert });
    res.status(201).json({
      message: 'SOS alert sent successfully. Help is on the way!',
      success: true,
      alert: {
      id: sosAlert._id,
      status: sosAlert.status,
      timestamp: sosAlert.createdAt
      }
     });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
      }
    };

//@desc Update Location
//@route POST /api/student/location
//@access Private/Student
   exports.updateLocation = async (req, res) => {
     try {
       const { latitude, longitude } = req.body;
   // update user's last known location in a separate collection
   // For now, Just acknowledge.
      console.log(`Location update for ${req.user.id}: ${latitude}, ${longitude}`);
        res.json({
          success: true,
          message: "Location updated successfully!"
         });
      } catch (error) {
           console.error(error);
           res.status(500).json({ message: "Server error", error: error.message });
         }
       };

//@desc Get gamification points and badges
//@route GET /api/student/points
// @access Private/Student
 exports.getPoints = async (req, res) => {
  try {
    const points = req.user.points || 0;  
   // Define badges based on points
 const badges = [
  {
    name: "Beginner",
    icon: "🌱",
    threshold: 0,
    achieved:true
  },
  {
    name: "Active Learner",
    icon: "📚",
    threshold: 100,
    achieved: points >= 100
  },
  {
    name: "Assignment Star",
    icon: "⭐",
    threshold: 250,
    achieved: points >= 250
  },
  {
    name: "Event Master",
    icon: "🎉",
    threshold: 500,
    achieved: points >= 500
  },
  {
    name: "Campus Legend",
    icon: "🏆",
    threshold: 1000,
    achieved: points >= 1000
  }
];

// Get recent activities that earned points
    const activities = [];
// Get recent assignments submitted
  const assignments = await Assignment.find({'submissions.student': req.user.id})
      .sort('-submissions.submissionDate')
      .limit(5)
      .select('title submissions');
      
      assignments.forEach(assignment => {
           const submission = assignment.submissions.find(s => s.student.toString() === req.user.id);
         activities.push({
          type: "assignment",
          description: `Submitted assignment: ${assignment.title}`,
          points: 10,
          date: submission.submissionDate
         });
       });

// Get registered events
const events = await Event.find({'participants.student': req.user.id})
      .sort('-participants.registrationDate')
      .limit(5)
      .select('title participants');
      events.forEach(event => {
           const registration = event.participants.find(p => p.student.toString() === req.user.id);
         activities.push({
          type: "event",
          description: `Registered for event: ${event.title}`,
          points: 20,
          date: registration.registrationDate
         });
       });

       // Sort activities by date
        activities.sort((a, b) => new Date(b.date) - new Date(a.date));
        //Calculate next badge
   const nextBadge = badges.find(b => !b.achieved);
   const pointsToNext = nextBadge ? nextBadge.threshold - points : 0;
    res.json({
      success: true,
      points,
      badges,
      activities: activities.slice(0, 10), // return top 5 recent activities
        nextBadge: nextBadge ? {
          name: nextBadge.name,
          pointsNeeded: pointsToNext,
          icon: nextBadge.icon
        } : null,
        level: Math.floor(points / 100) + 1 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }};

//@desc Chatbot query
//@route POST /apt/student/chatbot
// @access Private/Student
  exports.chatbotQuery = async (req, res) => {
     try {
        const {query} = req.body;
        const lowerQuery = query.toLowerCase();

        let response = "";
        let data = null;
// Arrendance related queries
     if (lowerQuery.includes('attendance') || lowerQuery.includes('present')){
      const attendance =  await Attendance.find({ student: req.user.id }); 
      const total = attendance.length;
      const present = attendance.filter(a => a.status === 'present').length;
      const percentage = total > 0 ? (present / total) * 100 : 0;

      response = `Your overall attendance is ${percentage.toFixed(1)}% (${present} out of ${total} classes).`;
      
      if (percentage < 75) {
       response += "Please note that you are below the minimum required attendance of 75%.";
      }
     }

     //Assignment related queries
     else if (lowerQuery.includes('assignment') || lowerQuery.includes('homework')){
     const pending = await Assignment.countDocuments({
      'submissions.student':{ $ne: req.user.id }, 
       dueDate: { $gte: new Date() }
     });
     const upcoming = await Assignment.find({
      'submissions.student': { $ne: req.user.id },
      dueDate: { $gte: new Date() }
      })
      .sort('dueDate')
      .limit(3)
      .select('title dueDate');

    response = `You have ${pending} pending assignments.`;

    if (upcoming.length > 0) {
      response += `Upcoming deadlines:\n`;
      upcoming.forEach(a => {
        const daysLeft = Math.ceil((a.dueDate - new Date()) / (1000 * 60 * 60 * 24));
        response += `\n ${a.title} (Due in ${daysLeft} days)`;
      });
    }
  }
  // Exam related queries
  else if (lowerQuery.includes('exam') || lowerQuery.includes('test')) {
    response = 'Your upcoming exams will be displayed in the Events section. Please check with your teachers for exact schedules.';
  }
// Fee related queries
   else if (lowerQuery.includes('fee') || lowerQuery.includes('payment') || lowerQuery.includes('dues')) {
  const pendingFees = await Payment.countDocuments({ student: req.user.id, status: 'pending' });
  const totalPending = await Payment.aggregate([
    { $match: { student: req.user.id, status: 'pending' } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
   response = `You have ${pendingFees} pending fees with a total amount of ₹${totalPending[0]?.total || 0}.`;
}

//// Event related queries 
   else if (lowerQuery.includes('event') || lowerQuery.includes('activity')) {
  const upcomingEvents = await Event.countDocuments({ startDate: { $gte: new Date() }, isActive: true });
  response = `There are ${upcomingEvents} upcoming events. Check the Events section for details and registration.`;
}

// Mess related queries

  else if (lowerQuery.includes('mess') || lowerQuery.includes ('food') || lowerQuery.includes('canteen')) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

     const todayOrder = await MessOrder.findOne({
        student: req.user.id,
        date: today
      });
    if (todayOrder) {
    response = `You have a mess order for today (${todayOrder.mealType})
    .Total: ₹${todayOrder.totalAmount}`;
    } else {
    response = 'You have no mess orders for today. You can pre-order your meals from the Mess section.';
    }
  }
   // Marks/Grades related queries
      else if (lowerQuery.includes('mark') || lowerQuery.includes('grade') || lowerQuery.includes('result')) {
        const graded = await Assignment.countDocuments({
          'submissions':{
            $elemMatch: {
              student: req.user.id,
              status: 'graded'
            }
          }
        });
        response = `You have ${graded} graded assignments. Check the Marks section for detailed results.`;
      }
// Greetings

  else if (lowerQuery.includes('hello') || lowerQuery.includes ('hi') || lowerQuery.includes ('hey')) {
          const hour = new Date().getHours();
        let greeting = 'Good morning';
if (hour >= 12 && hour < 17) {
  greeting = 'Good afternoon';
} else if (hour >= 17 && hour < 21) {
  greeting = 'Good evening';
} else if (hour >= 21 || hour < 5) {
  greeting = 'Good night';
}
response = `${greeting}, ${req.user.name}!How can I assist you today?`;
}

//Help
else if (lowerQuery.includes('help') || lowerQuery.includes('what can you do')) {
  response = `I can help you with:
        .Attendance information
        .Assignment deadlines
        . Exam schedules
        .Fee details
        .Event information
        .Ness orders
        .Marks and grades
        .Campus updates

      Just ask anything!`;
    }

// Default response
else {
 response = "I'm not sure about that. You can ask me about attendance, assignments, exams, fees, events, mess, or marks. Or check the relevant section in your dashboard.";
     }
      res.json({
         success: true,
         response,
         timestamp: new Date()
              });
        } catch (error) {
                console.error(error);
              res.status(500).json({ message: 'Server error', error: error.message });
        }
      };

// @desc Get student profile
// @route GET /api/student/profile
//@access Private/Student
      exports.getProfile = async (req, res) => {
        try {
            const student = await User.findById(req.user.id).select('-password').populate('classid', 'name branch semester section');
          res.json({
          success: true,
          profile: student
          });
          } catch (error) {
           console.error(error);
          res.status(500).json({ message: 'Server error', error: error.message });
          }
        };

// @desc Update student profile
// @route PUT/api/student/profile
// @access Private/Student
 exports.updateProfile = async (req, res) => {
 try {
       const allowedUpdates = ['name', 'phone', 'address', 'mood'];
       const updates = {};
       allowedUpdates.forEach(field => {
         if (req.body[field] !== undefined) {
           updates[field] = req.body[field];
         }
       });
     const student = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true }).select('-password');
     res.json({
      success: true,
      message: 'Profile updated successfully',
      user: student
     });
   } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get fees for student
// @route   GET /api/student/fees
// @access  Private/Student
exports.getFees = async (req, res) => {
  try {
    const query = {
      applicableTo: { $in: ['student', 'all'] },
      ...(req.user.branchId ? { branchId: req.user.branchId } : { branch: req.user.branch }),
      ...(req.user.collegeId ? { collegeId: req.user.collegeId } : {}),
    };
    const fees = await Fee.find(query).sort('-createdAt');
    return res.json({ success: true, fees });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get mess menu by day
// @route   GET /api/student/mess-menu/:day
// @access  Private/Student
exports.getMessMenu = async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    const day = String(req.params.day || '').trim();
    const allowedDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    if (!allowedDays.includes(day)) {
      return res.status(400).json({ message: 'Invalid day' });
    }

    const menu = await MessMenu.findOne({ day, isActive: true });
    const normalizeItems = (items = []) =>
      (Array.isArray(items) ? items : [])
        .map((item) => {
          if (typeof item === "string") {
            const name = item.trim();
            return name ? { name, price: 50 } : null;
          }
          const name = String(item?.name || item?.title || "").trim();
          if (!name) return null;
          const price = Number(item?.price ?? item?.amount ?? 50);
          return { name, price: Number.isNaN(price) ? 50 : price };
        })
        .filter(Boolean);

    return res.json({
      success: true,
      menu: menu
        ? {
            ...menu.toObject(),
            breakfast: normalizeItems(menu.breakfast),
            lunch: normalizeItems(menu.lunch),
            snacks: normalizeItems(menu.snacks),
            dinner: normalizeItems(menu.dinner),
            specialItems: normalizeItems(menu.specialItems),
            cutoffTimes: menu.cutoffTimes || {
              breakfast: "08:30",
              lunch: "12:30",
              snacks: "16:30",
              dinner: "20:30",
            },
          }
        : {
            day,
            breakfast: [],
            lunch: [],
            snacks: [],
            dinner: [],
            specialItems: [],
            cutoffTimes: {
              breakfast: "08:30",
              lunch: "12:30",
              snacks: "16:30",
              dinner: "20:30",
            },
          },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
