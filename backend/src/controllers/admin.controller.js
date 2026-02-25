// backend/src/controllers/admin.controller.js
const User = require("../models/User");
const Class = require("../models/Class");
const Notice = require("../models/Notice");
const Event = require("../models/Event");
const { MessMenu, MessOrder } = require("../models/MessMenu");
const Attendance = require("../models/Attendance");
const Payment = require("../models/Payment");
const SOSAlert = require("../models/SOSAlert");
const Feedback = require("../models/Feedback");
const Poll = require("../models/Poll");
const Assignment = require("../models/Assignment");
const mongoose = require("mongoose");

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalStudents,
      totalTeachers,
      totalParents,
      totalClasses,
      totalNotices,
      activeSOS,
      pendingPayments,
      pendingFeedbacks,
      activePolls,
      todayAttendance,
    ] = await Promise.all([
      User.countDocuments({ role: "student", isActive: true }),
      User.countDocuments({ role: "teacher", isActive: true }),
      User.countDocuments({ role: "parent", isActive: true }),
      Class.countDocuments({ isActive: true }),
      Notice.countDocuments({ isActive: true }),
      SOSAlert.countDocuments({ status: "active" }),
      Payment.countDocuments({ status: "pending" }),
      Feedback.countDocuments({ status: "pending" }),
      Poll.countDocuments({
        isActive: true,
        endDate: { $gte: new Date() },
      }),
      Attendance.aggregate([
        {
          $match: {
            date: {
              $gte: new Date(new Date().setHours(0, 0, 0, 0)),
              $lte: new Date(new Date().setHours(23, 59, 59, 999)),
            },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            present: {
              $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] },
            },
          },
        },
      ]),
    ]);

    const attendancePercentage = todayAttendance[0]
      ? (todayAttendance[0].present / todayAttendance[0].total) * 100
      : 0;

    // Get recent activities
    const recentActivities = await Promise.all([
      Notice.find().sort("-createdAt").limit(5).populate("createdBy", "name"),
      Event.find().sort("-createdAt").limit(5).populate("createdBy", "name"),
      SOSAlert.find().sort("-createdAt").limit(5).populate("user", "name"),
      Feedback.find().sort("-createdAt").limit(5).populate("user", "name"),
    ]);

    res.json({
      success: true,
      stats: {
        totalStudents,
        totalTeachers,
        totalClasses,
        totalNotices,
        activeSOS,
        pendingPayments,
        pendingFeedbacks,
        activePolls,
        attendancePercentage: Math.round(attendancePercentage * 10) / 10,
        recentActivities: {
          notices: recentActivities[0],
          events: recentActivities[1],
          sos: recentActivities[2],
          feedbacks: recentActivities[3],
        },
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all students with filters
// @route   GET /api/admin/students
// @access  Private/Admin
exports.getStudents = async (req, res) => {
  try {
    const {
      branch,
      semester,
      search,
      page = 1,
      limit = 10,
      sortBy = "name",
      sortOrder = "asc",
    } = req.query;

    let query = { role: "student" };

    if (branch) query.branch = branch;
    if (semester) query.semester = parseInt(semester);
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { rollNumber: { $regex: search, $options: "i" } },
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === "asc" ? 1 : -1;

    const students = await User.find(query)
      .select("-password")
      .sort(sortOptions)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      students,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create student
// @route   POST /api/admin/students
// @access  Private/Admin
exports.createStudent = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      college,
      branch,
      semester,
      rollNumber,
      phone,
      address,
    } = req.body;

    const userExists = await User.findOne({
      $or: [{ email }, { rollNumber }],
    });

    if (userExists) {
      return res.status(400).json({
        message:
          userExists.email === email
            ? "Email already exists"
            : "Roll number already exists",
      });
    }

    const student = await User.create({
      name,
      email,
      password: password || "student@123",
      role: "student",
      college: college || "COEP",
      branch,
      semester,
      rollNumber,
      phone,
      address,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Student created successfully",
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        branch: student.branch,
        semester: student.semester,
        rollNumber: student.rollNumber,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update student
// @route   PUT /api/admin/students/:id
// @access  Private/Admin
exports.updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Remove sensitive fields
    delete updates.password;
    delete updates.role;
    delete updates._id;

    const student = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({
      success: true,
      message: "Student updated successfully",
      student,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete student (soft delete)
// @route   DELETE /api/admin/students/:id
// @access  Private/Admin
exports.deleteStudent = async (req, res) => {
  try {
    const student = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({
      success: true,
      message: "Student deactivated successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all teachers
// @route   GET /api/admin/teachers
// @access  Private/Admin
exports.getTeachers = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    let query = { role: "teacher", isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { employeeId: { $regex: search, $options: "i" } },
      ];
    }

    const teachers = await User.find(query)
      .select("-password")
      .sort("name")
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      teachers,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create teacher
// @route   POST /api/admin/teachers
// @access  Private/Admin
exports.createTeacher = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      employeeId,
      college,
      qualification,
      experience,
      specialization,
      phone,
      address,
    } = req.body;

    const userExists = await User.findOne({
      $or: [{ email }, { employeeId }],
    });

    if (userExists) {
      return res.status(400).json({
        message:
          userExists.email === email
            ? "Email already exists"
            : "Employee ID already exists",
      });
    }

    const teacher = await User.create({
      name,
      email,
      password: password || "teacher@123",
      role: "teacher",
      college: college || "COEP",
      employeeId,
      qualification,
      experience: experience ? Number(experience) : undefined,
      specialization,
      phone,
      address,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Teacher created successfully",
      teacher: {
        id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        employeeId: teacher.employeeId,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update teacher
// @route   PUT /api/admin/teachers/:id
// @access  Private/Admin
exports.updateTeacher = async (req, res) => {
  try {
    const updates = req.body;
    delete updates.password;
    delete updates.role;
    delete updates._id;

    const teacher = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    res.json({
      success: true,
      message: "Teacher updated successfully",
      teacher,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete teacher (soft delete)
// @route   DELETE /api/admin/teachers/:id
// @access  Private/Admin
exports.deleteTeacher = async (req, res) => {
  try {
    const teacher = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    res.json({ success: true, message: "Teacher deactivated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all parents
// @route   GET /api/admin/parents
// @access  Private/Admin
exports.getParents = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    let query = { role: "parent", isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const parents = await User.find(query)
      .select("-password")
      .populate("parentId", "name rollNumber email")
      .sort("name")
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      parents,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create parent
// @route   POST /api/admin/parents
// @access  Private/Admin
exports.createParent = async (req, res) => {
  try {
    const { name, email, password, college, childId } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const parent = await User.create({
      name,
      email,
      password: password || "parent@123",
      role: "parent",
      college: college || "COEP",
      parentId: childId || undefined,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Parent created successfully",
      parent: { id: parent._id, name: parent.name, email: parent.email },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update parent
// @route   PUT /api/admin/parents/:id
// @access  Private/Admin
exports.updateParent = async (req, res) => {
  try {
    const updates = req.body;
    delete updates.password;
    delete updates.role;
    delete updates._id;

    const parent = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!parent) {
      return res.status(404).json({ message: "Parent not found" });
    }

    res.json({ success: true, message: "Parent updated successfully", parent });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete parent (soft delete)
// @route   DELETE /api/admin/parents/:id
// @access  Private/Admin
exports.deleteParent = async (req, res) => {
  try {
    const parent = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );

    if (!parent) {
      return res.status(404).json({ message: "Parent not found" });
    }

    res.json({ success: true, message: "Parent deactivated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all classes
// @route   GET /api/admin/classes
// @access  Private/Admin
exports.getClasses = async (req, res) => {
  try {
    const { branch, semester, page = 1, limit = 10 } = req.query;
    let query = { isActive: true };

    if (branch) query.branch = branch;
    if (semester) query.semester = parseInt(semester);

    const classes = await Class.find(query)
      .populate("classTeacher", "name email")
      .populate("students", "name rollNumber")
      .populate("subjects.teacher", "name")
      .sort("branch semester section")
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Class.countDocuments(query);

    res.json({
      success: true,
      classes,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create class
// @route   POST /api/admin/classes
// @access  Private/Admin
exports.createClass = async (req, res) => {
  try {
    const { name, branch, semester, section, academicYear } = req.body;

    // Check if class already exists
    const existingClass = await Class.findOne({
      branch,
      semester,
      section,
      academicYear,
    });

    if (existingClass) {
      return res.status(400).json({
        message: "Class already exists for this branch, semester and section",
      });
    }

    const newClass = await Class.create({
      name: name || `${branch} Semester ${semester} ${section || ""}`.trim(),
      branch,
      semester,
      section,
      academicYear,
    });

    res.status(201).json({
      success: true,
      message: "Class created successfully",
      class: newClass,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Assign teacher to class
// @route   POST /api/admin/assign-teacher
// @access  Private/Admin
exports.assignTeacherToClass = async (req, res) => {
  try {
    const { classId, teacherId, subject } = req.body;

    const classData = await Class.findById(classId);
    if (!classData) {
      return res.status(404).json({ message: "Class not found" });
    }

    const teacher = await User.findOne({ _id: teacherId, role: "teacher" });
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    if (subject) {
      // Assign subject teacher
      const subjectIndex = classData.subjects.findIndex(
        (s) => s.name.toLowerCase() === subject.toLowerCase(),
      );

      if (subjectIndex !== -1) {
        classData.subjects[subjectIndex].teacher = teacherId;
      } else {
        // Add new subject if not exists
        classData.subjects.push({
          name: subject,
          teacher: teacherId,
          code: `${subject.substring(0, 3).toUpperCase()}${classData.semester}`,
          credits: 4,
        });
      }
    } else {
      // Assign class teacher
      classData.classTeacher = teacherId;
    }

    await classData.save();

    res.json({
      success: true,
      message: subject
        ? `Subject teacher assigned successfully`
        : `Class teacher assigned successfully`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get mess menu
// @route   GET /api/admin/mess-menu
// @access  Private/Admin
exports.getMessMenu = async (req, res) => {
  try {
    const menu = await MessMenu.find({ isActive: true })
      .sort({
        day: {
          $switch: {
            branches: [
              { case: { $eq: ["$day", "Monday"] }, then: 1 },
              { case: { $eq: ["$day", "Tuesday"] }, then: 2 },
              { case: { $eq: ["$day", "Wednesday"] }, then: 3 },
              { case: { $eq: ["$day", "Thursday"] }, then: 4 },
              { case: { $eq: ["$day", "Friday"] }, then: 5 },
              { case: { $eq: ["$day", "Saturday"] }, then: 6 },
              { case: { $eq: ["$day", "Sunday"] }, then: 7 },
            ],
            default: 8,
          },
        },
      })
      .populate("updatedBy", "name");

    res.json({
      success: true,
      menu,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update mess menu
// @route   PUT /api/admin/mess-menu/:day
// @access  Private/Admin
exports.updateMessMenu = async (req, res) => {
  try {
    const { day } = req.params;
    const menuData = req.body;

    let menu = await MessMenu.findOne({ day });

    if (menu) {
      menu = await MessMenu.findByIdAndUpdate(
        menu._id,
        {
          ...menuData,
          updatedBy: req.user.id,
          isActive: menuData.isActive !== undefined ? menuData.isActive : true,
        },
        { new: true, runValidators: true },
      );
    } else {
      menu = await MessMenu.create({
        day,
        ...menuData,
        updatedBy: req.user.id,
      });
    }

    res.json({
      success: true,
      message: "Mess menu updated successfully",
      menu,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get SOS alerts
// @route   GET /api/admin/sos-alerts
// @access  Private/Admin
exports.getSOSAlerts = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    let query = {};

    if (status) query.status = status;

    const alerts = await SOSAlert.find(query)
      .populate("user", "name rollNumber branch semester phone")
      .populate("resolvedBy", "name")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await SOSAlert.countDocuments(query);

    // Get active alerts count
    const activeCount = await SOSAlert.countDocuments({ status: "active" });

    res.json({
      success: true,
      alerts,
      activeCount,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Resolve SOS alert
// @route   PUT /api/admin/sos-alerts/:id/resolve
// @access  Private/Admin
exports.resolveSOSAlert = async (req, res) => {
  try {
    const alert = await SOSAlert.findByIdAndUpdate(
      req.params.id,
      {
        status: "resolved",
        resolvedBy: req.user.id,
        resolvedAt: Date.now(),
      },
      { new: true },
    );

    if (!alert) {
      return res.status(404).json({ message: "SOS alert not found" });
    }

    res.json({
      success: true,
      message: "SOS alert resolved successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get payment analytics
// @route   GET /api/admin/payments/analytics
// @access  Private/Admin
exports.getPaymentAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        paymentDate: {
          $gte: new Date(startDate),
          $lte: new Date(endDate),
        },
      };
    }

    const [
      totalRevenue,
      paymentsByType,
      monthlyRevenue,
      recentPayments,
      paymentStats,
    ] = await Promise.all([
      // Total revenue
      Payment.aggregate([
        { $match: { status: "success", ...dateFilter } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),

      // Payments by type
      Payment.aggregate([
        { $match: { status: "success", ...dateFilter } },
        {
          $group: {
            _id: "$type",
            total: { $sum: "$amount" },
            count: { $sum: 1 },
            averageAmount: { $avg: "$amount" },
          },
        },
      ]),

      // Monthly revenue for current year
      Payment.aggregate([
        {
          $match: {
            status: "success",
            paymentDate: {
              $gte: new Date(new Date().getFullYear(), 0, 1),
              $lte: new Date(),
            },
          },
        },
        {
          $group: {
            _id: { $month: "$paymentDate" },
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Recent payments
      Payment.find({ status: "success" })
        .populate("student", "name rollNumber branch")
        .sort("-paymentDate")
        .limit(10),

      // Payment statistics
      Payment.aggregate([
        {
          $group: {
            _id: null,
            totalPayments: { $sum: 1 },
            successfulPayments: {
              $sum: { $cond: [{ $eq: ["$status", "success"] }, 1, 0] },
            },
            failedPayments: {
              $sum: { $cond: [{ $eq: ["$status", "failed"] }, 1, 0] },
            },
            pendingPayments: {
              $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
            },
            totalAmount: {
              $sum: { $cond: [{ $eq: ["$status", "success"] }, "$amount", 0] },
            },
          },
        },
      ]),
    ]);

    res.json({
      success: true,
      analytics: {
        totalRevenue: totalRevenue[0]?.total || 0,
        paymentsByType,
        monthlyRevenue,
        recentPayments,
        stats: paymentStats[0] || {
          totalPayments: 0,
          successfulPayments: 0,
          failedPayments: 0,
          pendingPayments: 0,
          totalAmount: 0,
        },
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all feedback
// @route   GET /api/admin/feedback
// @access  Private/Admin
exports.getAllFeedback = async (req, res) => {
  try {
    const { status, type, priority, page = 1, limit = 10 } = req.query;

    let query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (priority) query.priority = priority;

    const feedback = await Feedback.find(query)
      .populate("user", "name email role")
      .populate("responses.user", "name role")
      .populate("resolvedBy", "name")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Feedback.countDocuments(query);
    const stats = await Feedback.getStats();

    res.json({
      success: true,
      feedback,
      stats,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: `Server error`, error: error.message });
  }
};

// @desc   update feedback status
// @route PUT/api/admin/feedback/:id
// @access Private/Admin
exports.updateFeedback = async (req, res) => {
  try {
    const { status, response, priority } = req.body;
    const feedback = await Feedback.findById(req.para, s.id);

    if (!feedback) {
      return res.status(404).json({ message: `Feedback not found` });
    }

    if (status) feedback.status = status;
    if (priority) feedback.priority = priority;
    if (response) {
      feedback.responses.push({
        user: req.user.id,
        message: response,
        isOfficial: true,
      });
    }
    await feedback.save();
    res.json({
      success: true,
      message: "Feedback updated successfully",
      feedback,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: `Server error`, error: error.message });
  }
};

//  @desc Get all polls
// @route  GET /api/admin/polls
// @access Private/Admin
exports.getAllPolls = async (req, res) => {
  try {
    const { isActive, page = 1, limit = 10 } = req.query;
    let query = {};
    if (isActive !== undefined) query.isActive = isActive === "true";

    const polls = await Poll.find(query)
      .populate("createdBy", "name email")
      .populate("voters.user", "name")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Poll.countDocuments(query);
    res.json({
      success: true,
      polls,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: `Server error`, error: error.message });
  }
};

// @desc Create poll
// @route POST /api/admin/polls
// @access Private/Admin

exports.createPoll = async (req, res) => {
  try {
    const pollData = {
      ...req.body,
      createdBy: req.user.id,
    };
    const poll = await Poll.create(pollData);

    res.status(201).json({
      success: true,
      message: "Poll created successfully",
      poll,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: `Server error`, error: error.message });
  }
};

// @desc Update poll
// @route PUT /api/admin/polls/:id
// @access Private/Admin
exports.updatePoll = async (req, res) => {
  try {
    const poll = await Poll.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!poll) {
      return res.status(404).json({ message: "Poll not found " });
    }
    res.json({
      success: true,
      message: "Poll updated successfully",
      poll,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: `Server error`, error: error.message });
  }
};
//  @desc Delete poll
//  @route DELETE /api/admin/polls/:id
//  @access Private/Admin

exports.deletePoll = async (req, res) => {
  try {
    const poll = await Poll.findByIdAndDelete(req.params.id);
    if (!poll) {
      return res.status(404).json({ message: "Poll not found" });
    }
    res.json({
      success: true,
      message: "Poll deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create new admin (only existing admin can do this)
// @route   POST /api/admin/create-admin
// @access  Private/Admin
exports.createAdmin = async (req, res) => {
  try {
    const { name, email, password, college } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res
        .status(400)
        .json({ message: "User already exists with this email" });
    }

    // Create new admin
    const admin = await User.create({
      name,
      email,
      password,
      role: "admin",
      college: college || "COEP",
      isActive: true,
    });

    // Send welcome email (optional)
    // await sendWelcomeEmail(admin.email, admin.name, password);

    res.status(201).json({
      success: true,
      message: "Admin created successfully",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        college: admin.college,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all admins
// @route   GET /api/admin/admins
// @access  Private/Admin
exports.getAdmins = async (req, res) => {
  try {
    const admins = await User.find({
      role: "admin",
      isActive: true,
    })
      .select("-password")
      .sort("-createdAt");

    res.json({
      success: true,
      admins,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update admin
// @route   PUT /api/admin/admins/:id
// @access  Private/Admin
exports.updateAdmin = async (req, res) => {
  try {
    const { name, college, isActive } = req.body;

    const admin = await User.findByIdAndUpdate(
      req.params.id,
      { name, college, isActive },
      { new: true, runValidators: true },
    ).select("-password");

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.json({
      success: true,
      message: "Admin updated successfully",
      admin,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete admin (soft delete)
// @route   DELETE /api/admin/admins/:id
// @access  Private/Admin
exports.deleteAdmin = async (req, res) => {
  try {
    // Prevent deleting yourself
    if (req.params.id === req.user.id) {
      return res
        .status(400)
        .json({ message: "You cannot delete your own account" });
    }

    const admin = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.json({
      success: true,
      message: "Admin deactivated successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get notices
// @route   GET /api/admin/notices
// @access  Private/Admin
exports.getNotices = async (req, res) => {
  try {
    const query = { isActive: true };
    if (req.user.role !== "super_admin") query.college = req.user.college;

    const notices = await Notice.find(query)
      .sort("-createdAt")
      .populate("createdBy", "name");

    res.json({ success: true, notices });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create notice
// @route   POST /api/admin/notices
// @access  Private/Admin
exports.createNotice = async (req, res) => {
  try {
    const notice = await Notice.create({
      ...req.body,
      college: req.user.college,
      createdBy: req.user._id,
    });

    res
      .status(201)
      .json({ success: true, message: "Notice created successfully", notice });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get events
// @route   GET /api/admin/events
// @access  Private/Admin
exports.getEvents = async (req, res) => {
  try {
    const query = {};
    if (req.user.role !== "super_admin") query.college = req.user.college;

    const events = await Event.find(query)
      .sort("-startDate")
      .populate("createdBy", "name");

    res.json({ success: true, events });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create event
// @route   POST /api/admin/events
// @access  Private/Admin
exports.createEvent = async (req, res) => {
  try {
    const event = await Event.create({
      ...req.body,
      college: req.user.college,
      createdBy: req.user._id,
    });

    res
      .status(201)
      .json({ success: true, message: "Event created successfully", event });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
