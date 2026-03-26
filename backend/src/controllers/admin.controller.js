// backend/src/controllers/admin.controller.js
const User = require("../models/User");
const Class = require("../models/Class");
const Notice = require("../models/Notice");
const Event = require("../models/Event");
const { MessMenu, MessOrder } = require("../models/MessMenu");
const Attendance = require("../models/Attendance");
const Payment = require("../models/Payment");
const SOSAlert = require("../models/SOSAlert");
const Fee = require("../models/Fee");
const Feedback = require("../models/Feedback");
const Poll = require("../models/Poll");
const Assignment = require("../models/Assignment");
const Branch = require("../models/Branch");
const College = require("../models/College");
const { generateActivationToken } = require("../utils/token");
const { sendInvitationEmail } = require("../utils/email");
const mongoose = require("mongoose");
const path = require("path");

let XLSX = null;
try {
  XLSX = require("xlsx");
} catch (error) {
  XLSX = null;
}

const getCollegeScope = (user) => {
  if (!user || user.role === "superadmin") return {};
  if (user.collegeId && user.college) {
    return { $or: [{ collegeId: user.collegeId }, { college: user.college }] };
  }
  if (user.collegeId) return { collegeId: user.collegeId };
  if (user.college) return { college: user.college };
  return {};
};

const getAdminManagedCollege = (req) => {
  if (req.user.role === "superadmin") {
    return {
      college: req.body.college || req.user.college || "COEP",
      collegeId: req.body.collegeId || req.user.collegeId || undefined,
    };
  }

  return {
    college: req.user.college || "COEP",
    collegeId: req.user.collegeId || undefined,
  };
};

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    const collegeUserFilter = getCollegeScope(req.user);
    const collegeContentFilter = getCollegeScope(req.user);
    const collegeBranchFilter = {};

    if (req.user.role !== "superadmin") {
      if (req.user.collegeId) {
        collegeBranchFilter.collegeId = req.user.collegeId;
      }
    }

    const [
      totalStudents,
      totalTeachers,
      totalParents,
      totalBranches,
      totalClasses,
      totalNotices,
      activeSOS,
      pendingPayments,
      pendingInvitations,
      pendingFeedbacks,
      activePolls,
      todayAttendance,
    ] = await Promise.all([
      User.countDocuments({ role: "student", isActive: true, ...collegeUserFilter }),
      User.countDocuments({ role: "teacher", isActive: true, ...collegeUserFilter }),
      User.countDocuments({ role: "parent", isActive: true, ...collegeUserFilter }),
      Branch.countDocuments({ isActive: true, ...collegeBranchFilter }),
      Class.countDocuments({ isActive: true }),
      Notice.countDocuments({ isActive: true, ...collegeContentFilter }),
      SOSAlert.countDocuments({ status: "active" }),
      Payment.countDocuments({ status: "pending" }),
      User.countDocuments({
        status: "pendingActivation",
        role: { $in: ["branchAdmin", "teacher", "student", "parent"] },
        ...collegeUserFilter,
      }),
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
      Notice.find({ isActive: true, ...collegeContentFilter })
        .sort("-createdAt")
        .limit(5)
        .populate("createdBy", "name"),
      Event.find({ isActive: true, ...collegeContentFilter })
        .sort("-createdAt")
        .limit(5)
        .populate("createdBy", "name"),
      SOSAlert.find().sort("-createdAt").limit(5).populate("user", "name"),
      Feedback.find().sort("-createdAt").limit(5).populate("user", "name"),
    ]);

    res.json({
      success: true,
      stats: {
        totalStudents,
        totalTeachers,
        totalParents,
        totalBranches,
        totalClasses,
        totalNotices,
        activeSOS,
        pendingPayments,
        pendingInvitations,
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

// @desc    Get fees for admin (college scoped)
// @route   GET /api/admin/fees
// @access  Private/Admin
exports.getFees = async (req, res) => {
  try {
    const query = {
      ...(req.user.collegeId ? { collegeId: req.user.collegeId } : { college: req.user.college }),
    };
    const fees = await Fee.find(query).sort("-createdAt");
    return res.json({ success: true, fees });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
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

    const collegeScope = getCollegeScope(req.user);
    let query = { role: "student", isActive: true, ...collegeScope };

    if (branch) query.branch = branch;
    if (semester) query.semester = parseInt(semester);
    if (search) {
      const searchClause = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { rollNumber: { $regex: search, $options: "i" } },
      ];
      query = { ...query, $and: [{ $or: searchClause }] };
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === "asc" ? 1 : -1;

    const students = await User.find(query)
      .select("-password")
      .populate("classId", "name semester section branch")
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
      branch,
      classId,
      semester,
      rollNumber,
      phone,
      address,
    } = req.body;

    if (!branch || !classId) {
      return res.status(400).json({ message: "Branch and class are required" });
    }

    const selectedClass = await Class.findById(classId).select("branch semester");
    if (!selectedClass) {
      return res.status(400).json({ message: "Selected class not found" });
    }

    if (selectedClass.branch !== branch) {
      return res.status(400).json({ message: "Branch and class do not match" });
    }

    const managedCollege = getAdminManagedCollege(req);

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
      college: managedCollege.college,
      collegeId: managedCollege.collegeId,
      branch,
      classId: selectedClass._id,
      semester: Number(semester) || selectedClass.semester,
      rollNumber,
      phone,
      address,
      createdBy: req.user._id,
    });

    await Class.findByIdAndUpdate(selectedClass._id, {
      $addToSet: { students: student._id },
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
    const updates = { ...req.body };

    // Remove sensitive fields
    delete updates.password;
    delete updates.role;
    delete updates._id;
    delete updates.college;
    delete updates.collegeId;

    const existingStudent = await User.findOne({
      _id: id,
      role: "student",
      ...getCollegeScope(req.user),
    });

    if (!existingStudent) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (updates.classId || updates.branch) {
      const targetClassId = updates.classId || existingStudent.classId;
      const targetBranch = updates.branch || existingStudent.branch;

      const targetClass = await Class.findById(targetClassId).select("branch semester");
      if (!targetClass) {
        return res.status(400).json({ message: "Selected class not found" });
      }
      if (targetClass.branch !== targetBranch) {
        return res.status(400).json({ message: "Branch and class do not match" });
      }

      updates.semester = targetClass.semester;
      updates.classId = targetClass._id;
      updates.branch = targetClass.branch;
    }

    const student = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (updates.classId && existingStudent.classId?.toString() !== updates.classId.toString()) {
      await Class.findByIdAndUpdate(existingStudent.classId, { $pull: { students: student._id } });
      await Class.findByIdAndUpdate(updates.classId, { $addToSet: { students: student._id } });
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

// @route   DELETE /api/admin/students/:id
// @access  Private/Admin
exports.deleteStudent = async (req, res) => {
  try {
    console.log("Delete student request - ID:", req.params.id);
    console.log("Delete student request - User:", req.user);
    console.log("Delete student request - College scope:", getCollegeScope(req.user));
    
    const studentDoc = await User.findOne({
      _id: req.params.id,
      role: "student",
      ...getCollegeScope(req.user),
    }).select("_id classId");

    console.log("Found student document:", studentDoc);

    if (!studentDoc) {
      console.log("Student not found");
      return res.status(404).json({ message: "Student not found" });
    }

    const student = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );

    console.log("Updated student:", student);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (studentDoc.classId) {
      await Class.findByIdAndUpdate(studentDoc.classId, { $pull: { students: studentDoc._id } });
    }

    res.json({
      success: true,
      message: "Student deactivated successfully",
    });
  } catch (error) {
    console.error("Delete student error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all teachers
// @route   GET /api/admin/teachers
// @access  Private/Admin
exports.getTeachers = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const collegeScope = getCollegeScope(req.user);
    let query = { role: "teacher", isActive: true, ...collegeScope };

    if (search) {
      const searchClause = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { employeeId: { $regex: search, $options: "i" } },
      ];
      query = { ...query, $and: [{ $or: searchClause }] };
    }

    const teachers = await User.find(query)
      .select("-password")
      .populate("classId", "name semester section branch")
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
      branch,
      classId,
      qualification,
      experience,
      specialization,
      phone,
      address,
    } = req.body;

    if (!branch || !classId) {
      return res.status(400).json({ message: "Branch and class are required" });
    }

    const selectedClass = await Class.findById(classId).select("branch");
    if (!selectedClass) {
      return res.status(400).json({ message: "Selected class not found" });
    }

    if (selectedClass.branch !== branch) {
      return res.status(400).json({ message: "Branch and class do not match" });
    }

    const managedCollege = getAdminManagedCollege(req);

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
      college: managedCollege.college,
      collegeId: managedCollege.collegeId,
      branch: selectedClass.branch,
      classId: selectedClass._id,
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
    const updates = { ...req.body };
    delete updates.password;
    delete updates.role;
    delete updates._id;
    delete updates.college;
    delete updates.collegeId;

    const existingTeacher = await User.findOne({
      _id: req.params.id,
      role: "teacher",
      ...getCollegeScope(req.user),
    });
    if (!existingTeacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    if (updates.classId || updates.branch) {
      const targetClassId = updates.classId || existingTeacher.classId;
      const targetBranch = updates.branch || existingTeacher.branch;

      const targetClass = await Class.findById(targetClassId).select("branch");
      if (!targetClass) {
        return res.status(400).json({ message: "Selected class not found" });
      }
      if (targetClass.branch !== targetBranch) {
        return res.status(400).json({ message: "Branch and class do not match" });
      }
      updates.classId = targetClass._id;
      updates.branch = targetClass.branch;
    }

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
    const teacherDoc = await User.findOne({
      _id: req.params.id,
      role: "teacher",
      ...getCollegeScope(req.user),
    });
    if (!teacherDoc) {
      return res.status(404).json({ message: "Teacher not found" });
    }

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
    const collegeScope = getCollegeScope(req.user);
    let query = { role: "parent", isActive: true, ...collegeScope };

    if (search) {
      const searchClause = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
      query = { ...query, $and: [{ $or: searchClause }] };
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
    const { name, email, password, childId } = req.body;
    const managedCollege = getAdminManagedCollege(req);

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const parent = await User.create({
      name,
      email,
      password: password || "parent@123",
      role: "parent",
      college: managedCollege.college,
      collegeId: managedCollege.collegeId,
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
    res.set("Cache-Control", "no-store");
    const day = req.params.day;
    if (day) {
      const single = await MessMenu.findOne({ day, isActive: true }).populate("updatedBy", "name");
      return res.json({ success: true, menu: single || null });
    }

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

    let menu = await MessMenu.findOne({ day });

    const payload = {
      breakfast: normalizeItems(menuData.breakfast),
      lunch: normalizeItems(menuData.lunch),
      snacks: normalizeItems(menuData.snacks),
      dinner: normalizeItems(menuData.dinner),
      specialItems: normalizeItems(menuData.specialItems),
      cutoffTimes: menuData.cutoffTimes || undefined,
    };

    if (menu) {
      menu = await MessMenu.findByIdAndUpdate(
        menu._id,
        {
          ...payload,
          updatedBy: req.user.id,
          isActive: menuData.isActive !== undefined ? menuData.isActive : true,
        },
        { new: true, runValidators: true },
      );
    } else {
      menu = await MessMenu.create({
        day,
        ...payload,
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
    if (req.user.role !== "superadmin") {
      return res.status(403).json({ success: false, message: "Only superadmin can create admin accounts" });
    }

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
    if (req.user.role !== "superadmin") {
      return res.status(403).json({ success: false, message: "Only superadmin can update admin accounts" });
    }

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
    if (req.user.role !== "superadmin") {
      return res.status(403).json({ success: false, message: "Only superadmin can delete admin accounts" });
    }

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
    const query = { isActive: true, ...getCollegeScope(req.user) };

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
    const managedCollege = getAdminManagedCollege(req);
    const targetAudience = Array.isArray(req.body.targetAudience)
      ? req.body.targetAudience.filter((a) => a !== "admin")
      : ["all"];

    const notice = await Notice.create({
      ...req.body,
      targetAudience: targetAudience.length ? targetAudience : ["all"],
      college: managedCollege.college,
      collegeId: managedCollege.collegeId,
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

// @desc    Update notice
// @route   PUT /api/admin/notices/:id
// @access  Private/Admin
exports.updateNotice = async (req, res) => {
  try {
    const targetAudience = Array.isArray(req.body.targetAudience)
      ? req.body.targetAudience.filter((a) => a !== "admin")
      : undefined;

    const updates = { ...req.body };
    if (targetAudience) {
      updates.targetAudience = targetAudience.length ? targetAudience : ["all"];
    }

    delete updates.college;
    delete updates.collegeId;
    delete updates.createdBy;

    const notice = await Notice.findOneAndUpdate(
      { _id: req.params.id, ...getCollegeScope(req.user) },
      updates,
      { new: true, runValidators: true },
    );

    if (!notice) {
      return res.status(404).json({ success: false, message: "Notice not found" });
    }

    res.json({ success: true, message: "Notice updated successfully", notice });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete notice (soft delete)
// @route   DELETE /api/admin/notices/:id
// @access  Private/Admin
exports.deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findOneAndUpdate(
      { _id: req.params.id, ...getCollegeScope(req.user) },
      { isActive: false },
      { new: true },
    );

    if (!notice) {
      return res.status(404).json({ success: false, message: "Notice not found" });
    }

    res.json({ success: true, message: "Notice deleted successfully" });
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
    const query = { isActive: true, ...getCollegeScope(req.user) };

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
    const managedCollege = getAdminManagedCollege(req);

    const event = await Event.create({
      ...req.body,
      college: managedCollege.college,
      collegeId: managedCollege.collegeId,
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

// @desc    Update event
// @route   PUT /api/admin/events/:id
// @access  Private/Admin
exports.updateEvent = async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.college;
    delete updates.collegeId;
    delete updates.createdBy;

    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, ...getCollegeScope(req.user) },
      updates,
      { new: true, runValidators: true },
    );

    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    res.json({ success: true, message: "Event updated successfully", event });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete event (soft delete)
// @route   DELETE /api/admin/events/:id
// @access  Private/Admin
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, ...getCollegeScope(req.user) },
      { isActive: false },
      { new: true },
    );

    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    res.json({ success: true, message: "Event deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Upload event image
// @route   POST /api/admin/events/upload-image
// @access  Private/Admin
exports.uploadEventImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Image file is required" });
    }

    const host = req.get("host");
    const protocol = req.protocol || "http";
    const relativePath = `/uploads/${req.file.filename}`;
    const imageUrl = `${protocol}://${host}${relativePath}`;

    res.status(201).json({
      success: true,
      message: "Image uploaded successfully",
      url: imageUrl,
      path: relativePath,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete class (soft delete)
// @route   DELETE /api/admin/classes/:id
// @access  Private/Admin
exports.deleteClass = async (req, res) => {
  try {
    const classDoc = await Class.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );

    if (!classDoc) {
      return res.status(404).json({ message: "Class not found" });
    }

    await User.updateMany({ classId: classDoc._id }, { $unset: { classId: 1 } });

    res.json({
      success: true,
      message: "Class deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const INVITABLE_ROLES = ["branchAdmin", "teacher", "student", "parent"];

const normalizeRole = (value) => {
  if (!value) return "";
  const role = String(value).trim();
  return INVITABLE_ROLES.includes(role) ? role : "";
};

const normalizeHeaders = (obj) => {
  const out = {};
  Object.keys(obj || {}).forEach((k) => {
    out[k.toLowerCase().replace(/[^a-z0-9]/g, "")] = obj[k];
  });
  return out;
};

const parseCsvBuffer = (buffer) => {
  const text = buffer.toString("utf8").replace(/^\uFEFF/, "");
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  if (!lines.length) return [];
  const headers = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cols = line.split(",").map((c) => c.trim());
    const row = {};
    headers.forEach((h, i) => {
      row[h] = cols[i] ?? "";
    });
    return row;
  });
};

const resolveCollegeContext = async ({ user, collegeId, collegeName }) => {
  if (user.role !== "superadmin") {
    let resolvedCollegeId = user.collegeId || null;
    if (!resolvedCollegeId && user.college) {
      let collegeDoc = await College.findOne({ name: user.college }).select("_id name");
      if (!collegeDoc) {
        // Backward compatibility: older users may not have a mapped college document.
        collegeDoc = await College.create({
          name: user.college,
          createdBy: user._id,
        });
      }
      resolvedCollegeId = collegeDoc?._id || null;
    }

    return {
      collegeId: resolvedCollegeId,
      collegeName: user.college || collegeName || "Unknown College",
    };
  }

  if (!collegeId) {
    throw new Error("collegeId is required");
  }

  const collegeDoc = await College.findById(collegeId).select("name");
  if (!collegeDoc) {
    throw new Error("College not found");
  }

  return {
    collegeId: collegeDoc._id,
    collegeName: collegeDoc.name,
  };
};

// @desc    Create branch in current admin college
// @route   POST /api/admin/branches
// @access  Private/Admin
exports.createBranch = async (req, res) => {
  try {
    const { name, collegeId } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: "Branch name is required" });
    }

    const context = await resolveCollegeContext({
      user: req.user,
      collegeId,
      collegeName: req.user.college,
    });

    if (!context.collegeId) {
      return res.status(400).json({
        success: false,
        message: "Admin must be linked with a collegeId before creating branches",
      });
    }

    const branch = await Branch.findOneAndUpdate(
      { collegeId: context.collegeId, name: name.trim() },
      {
        $setOnInsert: {
          name: name.trim(),
          collegeId: context.collegeId,
          createdBy: req.user._id,
        },
      },
      { upsert: true, new: true },
    );

    res.status(201).json({
      success: true,
      message: "Branch ready",
      branch,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || "Server error" });
  }
};

// @desc    List branches for current admin college
// @route   GET /api/admin/branches
// @access  Private/Admin
exports.getBranches = async (req, res) => {
  try {
    const context = await resolveCollegeContext({
      user: req.user,
      collegeId: req.query.collegeId,
      collegeName: req.user.college,
    });

    if (!context.collegeId) {
      return res.json({ success: true, branches: [] });
    }

    const branches = await Branch.find({ collegeId: context.collegeId, isActive: true }).sort("name");
    return res.json({ success: true, branches });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Server error" });
  }
};

// @desc    Invite branch users (BranchAdmin/Teacher/Student/Parent)
// @route   POST /api/admin/invite-user
// @access  Private/Admin
exports.inviteBranchUser = async (req, res) => {
  try {
    const { email, collegeName, collegeId, branchName, customMessage } = req.body;
    const role = normalizeRole(req.body.role);

    if (!email || !role || !branchName) {
      return res.status(400).json({
        success: false,
        message: "email, role and branchName are required",
      });
    }

    if (!role) {
      return res.status(400).json({ success: false, message: "Invalid role for invitation" });
    }

    const context = await resolveCollegeContext({
      user: req.user,
      collegeId,
      collegeName: collegeName || req.user.college,
    });

    if (!context.collegeId) {
      return res.status(400).json({
        success: false,
        message: "Admin must be linked with a collegeId before sending invitations",
      });
    }

    const branch = await Branch.findOneAndUpdate(
      { collegeId: context.collegeId, name: branchName.trim() },
      {
        $setOnInsert: {
          name: branchName.trim(),
          collegeId: context.collegeId,
          createdBy: req.user._id,
        },
      },
      { upsert: true, new: true },
    );

    const token = generateActivationToken();
    const normalizedEmail = email.toLowerCase().trim();

    let invitedUser = await User.findOne({ email: normalizedEmail }).select("+activationToken");
    if (invitedUser && invitedUser.status === "active") {
      return res.status(400).json({
        success: false,
        message: "A user with this email already has an active account",
      });
    }

    const invitationData = {
      name: invitedUser?.name || normalizedEmail.split("@")[0],
      email: normalizedEmail,
      role,
      collegeId: context.collegeId,
      college: context.collegeName || req.user.college || "COEP",
      branchId: branch._id,
      branch: branch.name,
      isActive: false,
      status: "pendingActivation",
      activationToken: token.hashedToken,
      activationExpires: token.expiresAt,
      createdBy: req.user._id,
    };

    if (invitedUser) {
      Object.assign(invitedUser, invitationData);
      await invitedUser.save({ validateBeforeSave: false });
    } else {
      invitedUser = await User.create(invitationData);
    }

    const frontendBase = process.env.FRONTEND_URL || "http://localhost:5173";
    const onboardingUrl = `${frontendBase}/onboarding?token=${token.rawToken}`;

    let emailStatus = "sent";
    let warning = null;
    try {
      await sendInvitationEmail({
        email: invitedUser.email,
        role,
        collegeName: context.collegeName || invitedUser.college,
        branchName: branch.name,
        onboardingUrl,
        customMessage: customMessage ? String(customMessage).trim() : "",
      });
    } catch (emailError) {
      emailStatus = "failed";
      warning = "Invitation created but email sending failed. Check SMTP config.";
    }

    return res.status(201).json({
      success: true,
      message: "Invitation sent successfully",
      warning,
      data: {
        email: invitedUser.email,
        role: invitedUser.role,
        collegeId: invitedUser.collegeId,
        branchId: invitedUser.branchId,
        status: invitedUser.status,
        emailStatus,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Server error" });
  }
};

// @desc    Bulk invite branch users via CSV/Excel
// @route   POST /api/admin/invite-users-bulk
// @access  Private/Admin
exports.inviteBranchUsersBulk = async (req, res) => {
  try {
    const { collegeName, collegeId, customMessage } = req.body;
    let rows = [];

    if (req.file?.buffer) {
      const ext = path.extname(req.file.originalname || "").toLowerCase();
      if (ext === ".csv") {
        rows = parseCsvBuffer(req.file.buffer);
      } else {
        if (!XLSX) {
          return res.status(400).json({
            success: false,
            message: "Excel upload requires xlsx package. Install with: npm i xlsx",
          });
        }
        const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
        const firstSheet = workbook.SheetNames[0];
        rows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: "" });
      }
    } else if (Array.isArray(req.body.rows)) {
      rows = req.body.rows;
    } else if (typeof req.body.rows === "string") {
      rows = JSON.parse(req.body.rows);
    } else {
      return res.status(400).json({ success: false, message: "CSV/Excel file or rows array is required" });
    }

    if (!rows.length) {
      return res.status(400).json({ success: false, message: "No rows found in upload" });
    }

    const results = await Promise.all(
      rows.map(async (rawRow, index) => {
        try {
          const row = normalizeHeaders(rawRow);
          const email = String(row.email || "").toLowerCase().trim();
          const role = normalizeRole(row.role || req.body.role);
          const rowBranchName = String(row.branchname || row.branch || req.body.branchName || "").trim();
          if (!email || !role || !rowBranchName) {
            throw new Error("email, role and branchName are required");
          }

          const context = await resolveCollegeContext({
            user: req.user,
            collegeId,
            collegeName: collegeName || req.user.college,
          });

          if (!context.collegeId) {
            throw new Error("Admin must be linked with a collegeId before sending invitations");
          }

          const branch = await Branch.findOneAndUpdate(
            { collegeId: context.collegeId, name: rowBranchName },
            {
              $setOnInsert: {
                name: rowBranchName,
                collegeId: context.collegeId,
                createdBy: req.user._id,
              },
            },
            { upsert: true, new: true },
          );

          const token = generateActivationToken();
          let invitedUser = await User.findOne({ email }).select("+activationToken");
          if (invitedUser && invitedUser.status === "active") {
            throw new Error("User already active with this email");
          }

          const invitationData = {
            name: invitedUser?.name || String(row.fullname || row.name || email.split("@")[0]),
            email,
            role,
            collegeId: context.collegeId,
            college: context.collegeName || req.user.college || "COEP",
            branchId: branch._id,
            branch: branch.name,
            isActive: false,
            status: "pendingActivation",
            activationToken: token.hashedToken,
            activationExpires: token.expiresAt,
            createdBy: req.user._id,
          };

          if (invitedUser) {
            Object.assign(invitedUser, invitationData);
            await invitedUser.save({ validateBeforeSave: false });
          } else {
            invitedUser = await User.create(invitationData);
          }

          const frontendBase = process.env.FRONTEND_URL || "http://localhost:5173";
          const onboardingUrl = `${frontendBase}/onboarding?token=${token.rawToken}`;
          let emailStatus = "sent";
          try {
            await sendInvitationEmail({
              email: invitedUser.email,
              role,
              collegeName: context.collegeName || invitedUser.college,
              branchName: branch.name,
              onboardingUrl,
              customMessage: customMessage ? String(customMessage).trim() : "",
            });
          } catch (emailError) {
            emailStatus = "email_failed";
          }

          return { index: index + 1, email, role, status: emailStatus };
        } catch (error) {
          return { index: index + 1, status: "failed", error: error.message };
        }
      }),
    );

    const summary = {
      total: results.length,
      sent: results.filter((r) => r.status === "sent" || r.status === "email_failed").length,
      emailFailed: results.filter((r) => r.status === "email_failed").length,
      failed: results.filter((r) => r.status === "failed").length,
    };

    return res.status(201).json({ success: true, summary, results });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Server error" });
  }
};
