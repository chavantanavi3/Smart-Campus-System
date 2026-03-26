const mongoose = require("mongoose");
const User = require("../models/User");
const Class = require("../models/Class");
const Attendance = require("../models/Attendance");
const Assignment = require("../models/Assignment");
const Notice = require("../models/Notice");
const Event = require("../models/Event");
const Fee = require("../models/Fee");

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const getTeacherClasses = async (teacherId) =>
  Class.find({
    $or: [{ classTeacher: teacherId }, { "subjects.teacher": teacherId }],
  });

const getTeacherScheduleMap = (classes, teacherId) => {
  const schedule = {
    Monday: [],
    Tuesday: [],
    Wednesday: [],
    Thursday: [],
    Friday: [],
    Saturday: [],
  };

  classes.forEach((cls) => {
    (cls.timetable || []).forEach((period) => {
      if (period.teacher && period.teacher.toString() === teacherId.toString()) {
        schedule[period.day].push({
          ...period.toObject(),
          classId: cls._id,
          className: cls.name,
          branch: cls.branch,
          semester: cls.semester,
          section: cls.section,
        });
      }
    });
  });

  Object.keys(schedule).forEach((day) => {
    schedule[day].sort((a, b) => (a.period || 0) - (b.period || 0));
  });

  return schedule;
};

exports.getDashboard = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const classes = await getTeacherClasses(teacherId);
    const scheduleMap = getTeacherScheduleMap(classes, teacherId);
    const weekday = new Date().toLocaleDateString("en-US", { weekday: "long" });
    const todaySchedule = scheduleMap[weekday] || [];
    const classIds = classes.map((item) => item._id);

    const [studentCountAgg, pendingAssignments, pendingGradingAgg, recentNotices, upcomingEvents, todayAttendance] =
      await Promise.all([
        Class.aggregate([
          { $match: { _id: { $in: classIds } } },
          { $unwind: "$students" },
          { $group: { _id: "$students" } },
          { $count: "count" },
        ]),
        Assignment.countDocuments({
          teacher: teacherId,
          dueDate: { $gte: new Date() },
        }),
        Assignment.aggregate([
          { $match: { teacher: new mongoose.Types.ObjectId(teacherId) } },
          { $unwind: "$submissions" },
          { $match: { "submissions.status": { $in: ["submitted", "late"] } } },
          { $count: "count" },
        ]),
        Notice.find({
          isActive: true,
          ...(req.user.college ? { college: req.user.college } : {}),
          $or: [{ targetAudience: { $in: ["all", "teachers"] } }, { targetBranches: req.user.branch }],
        })
          .sort("-createdAt")
          .limit(5)
          .populate("createdBy", "name"),
        Event.find({
          isActive: true,
          ...(req.user.college ? { college: req.user.college } : {}),
          startDate: { $gte: new Date() },
        })
          .sort("startDate")
          .limit(5),
        Attendance.find({
          markedBy: teacherId,
          date: {
            $gte: new Date(new Date().setHours(0, 0, 0, 0)),
            $lte: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        }),
      ]);

    const attendanceSummary = todayAttendance.reduce(
      (acc, row) => {
        acc.total += 1;
        acc[row.status] = (acc[row.status] || 0) + 1;
        return acc;
      },
      { total: 0, present: 0, absent: 0, late: 0, leave: 0, holiday: 0 }
    );

    return res.json({
      success: true,
      data: {
        user: {
          id: req.user.id,
          name: req.user.name,
          email: req.user.email,
          branch: req.user.branch,
          college: req.user.college,
        },
        totalClasses: classes.length,
        totalStudents: studentCountAgg[0]?.count || 0,
        pendingAssignments,
        pendingGrading: pendingGradingAgg[0]?.count || 0,
        todaySchedule,
        teacherSchedule: scheduleMap,
        attendanceSummary,
        recentNotices,
        upcomingEvents,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getClasses = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const classes = await Class.find({
      $or: [{ classTeacher: teacherId }, { "subjects.teacher": teacherId }],
    })
      .populate("students", "name rollNumber email profilePhoto")
      .populate("classTeacher", "name email")
      .populate("subjects.teacher", "name")
      .select("name branch semester section students subjects classTeacher timetable");

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const enriched = await Promise.all(
      classes.map(async (cls) => {
        const todayAttendanceCount = await Attendance.countDocuments({
          class: cls._id,
          markedBy: teacherId,
          date: { $gte: startOfToday },
        });

        const pendingAssignments = await Assignment.countDocuments({
          class: cls._id,
          teacher: teacherId,
          dueDate: { $gte: new Date() },
        });

        const mySubjects = (cls.subjects || []).filter(
          (subject) => subject.teacher && subject.teacher._id.toString() === teacherId.toString()
        );

        return {
          ...cls.toObject(),
          mySubjects,
          stats: {
            totalStudents: cls.students?.length || 0,
            pendingAssignments,
            todayAttendance: todayAttendanceCount,
          },
        };
      })
    );

    return res.json({ success: true, classes: enriched });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getClassDetails = async (req, res) => {
  try {
    const { classId } = req.params;
    const teacherId = req.user.id;
    const classData = await Class.findOne({
      _id: classId,
      $or: [{ classTeacher: teacherId }, { "subjects.teacher": teacherId }],
    })
      .populate("students", "name email rollNumber profilePhoto")
      .populate("subjects.teacher", "name");

    if (!classData) {
      return res.status(404).json({ message: "Class not found" });
    }

    return res.json({ success: true, class: classData });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.markAttendance = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { classId, subject, date, attendance } = req.body;
    if (!classId || !subject || !date || !Array.isArray(attendance) || !attendance.length) {
      await session.abortTransaction();
      return res.status(400).json({ message: "classId, subject, date and attendance are required" });
    }

    const classData = await Class.findOne({
      _id: classId,
      $or: [{ classTeacher: req.user.id }, { "subjects.teacher": req.user.id }],
    });

    if (!classData) {
      await session.abortTransaction();
      return res.status(403).json({ message: "Not authorized for this class" });
    }

    const canMarkSubject =
      classData.classTeacher?.toString() === req.user.id.toString() ||
      (classData.subjects || []).some(
        (item) => item.name === subject && item.teacher?.toString() === req.user.id.toString()
      );

    if (!canMarkSubject) {
      await session.abortTransaction();
      return res.status(403).json({ message: "Not authorized for this subject" });
    }

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    const targetEnd = new Date(date);
    targetEnd.setHours(23, 59, 59, 999);

    await Attendance.deleteMany({
      class: classId,
      subject,
      date: { $gte: targetDate, $lte: targetEnd },
    }).session(session);

    const docs = attendance.map((entry) => ({
      student: entry.studentId,
      class: classId,
      subject,
      date: targetDate,
      status: entry.status,
      markedBy: req.user.id,
      period: entry.period || null,
      remarks: entry.remarks || "",
    }));

    await Attendance.insertMany(docs, { session });
    await session.commitTransaction();

    const subjectRow = classData.subjects.find((item) => item.name === subject);
    if (subjectRow) {
      subjectRow.totalClasses = (subjectRow.totalClasses || 0) + 1;
      await classData.save();
    }

    return res.json({
      success: true,
      message: "Attendance marked successfully",
      count: docs.length,
    });
  } catch (error) {
    await session.abortTransaction();
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  } finally {
    session.endSession();
  }
};

exports.getClassAttendance = async (req, res) => {
  try {
    const { classId } = req.params;
    const { subject, date, month } = req.query;

    const classData = await Class.findOne({
      _id: classId,
      $or: [{ classTeacher: req.user.id }, { "subjects.teacher": req.user.id }],
    });

    if (!classData) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const query = { class: classId };
    if (subject) query.subject = subject;

    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    } else if (month) {
      const [year, monthNo] = month.split("-");
      query.date = {
        $gte: new Date(Number(year), Number(monthNo) - 1, 1),
        $lte: new Date(Number(year), Number(monthNo), 0, 23, 59, 59, 999),
      };
    }

    const attendance = await Attendance.find(query).populate("student", "name rollNumber").sort("date student");

    const grouped = {};
    attendance.forEach((record) => {
      const key = record.date.toISOString().slice(0, 10);
      if (!grouped[key]) {
        grouped[key] = {
          date: record.date,
          subject: record.subject,
          records: [],
          summary: { total: 0, present: 0, absent: 0, late: 0, leave: 0, holiday: 0 },
        };
      }
      grouped[key].records.push(record);
      grouped[key].summary.total += 1;
      grouped[key].summary[record.status] = (grouped[key].summary[record.status] || 0) + 1;
    });

    const students = await User.find({ _id: { $in: classData.students }, role: "student" }).select(
      "name rollNumber"
    );

    return res.json({
      success: true,
      attendance: grouped,
      students,
      class: {
        id: classData._id,
        name: classData.name,
        branch: classData.branch,
        semester: classData.semester,
        section: classData.section,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.createAssignment = async (req, res) => {
  try {
    const { title, description, subject, class: classId, dueDate, totalMarks, attachments } = req.body;

    if (!title || !description || !subject || !classId || !dueDate) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const classData = await Class.findOne({
      _id: classId,
      $or: [{ classTeacher: req.user.id }, { "subjects.teacher": req.user.id }],
    });

    if (!classData) {
      return res.status(403).json({ message: "Not authorized for this class" });
    }

    const canUseSubject =
      classData.classTeacher?.toString() === req.user.id.toString() ||
      (classData.subjects || []).some(
        (item) => item.name === subject && item.teacher?.toString() === req.user.id.toString()
      );

    if (!canUseSubject) {
      return res.status(403).json({ message: "You do not teach this subject" });
    }

    let normalizedAttachments = [];
    if (Array.isArray(attachments)) normalizedAttachments = attachments;
    if (typeof attachments === "string" && attachments.trim()) {
      try {
        const parsed = JSON.parse(attachments);
        normalizedAttachments = Array.isArray(parsed) ? parsed : [attachments];
      } catch (_error) {
        normalizedAttachments = [attachments];
      }
    }

    const assignment = await Assignment.create({
      title,
      description,
      subject,
      class: classId,
      teacher: req.user.id,
      dueDate: new Date(dueDate),
      totalMarks: Number(totalMarks) || 100,
      attachments: normalizedAttachments,
    });

    return res.status(201).json({
      success: true,
      message: "Assignment created successfully",
      assignment,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getAssignments = async (req, res) => {
  try {
    const { status, classId, subject, page = 1, limit = 10 } = req.query;
    const query = { teacher: req.user.id };
    if (classId) query.class = classId;
    if (subject) query.subject = subject;

    const now = new Date();
    if (status === "active") query.dueDate = { $gte: now };
    if (status === "expired") query.dueDate = { $lt: now };

    const pageNo = Number(page) || 1;
    const pageSize = Number(limit) || 10;

    const [rows, total] = await Promise.all([
      Assignment.find(query)
        .populate("class", "name branch semester section students")
        .populate("teacher", "name")
        .sort("-createdAt")
        .skip((pageNo - 1) * pageSize)
        .limit(pageSize),
      Assignment.countDocuments(query),
    ]);

    const assignments = rows.map((assignment) => {
      const totalStudents = assignment.class?.students?.length || 0;
      const submitted = assignment.submissions?.length || 0;
      const graded = assignment.submissions?.filter((item) => item.status === "graded").length || 0;
      return {
        ...assignment.toObject(),
        stats: {
          totalStudents,
          submitted,
          pending: Math.max(totalStudents - submitted, 0),
          graded,
          submissionRate: totalStudents ? Math.round((submitted / totalStudents) * 100) : 0,
        },
      };
    });

    return res.json({
      success: true,
      assignments,
      pagination: {
        total,
        page: pageNo,
        pages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getAssignmentDetails = async (req, res) => {
  try {
    const assignment = await Assignment.findOne({
      _id: req.params.assignmentId,
      teacher: req.user.id,
    })
      .populate("class", "name branch semester section students")
      .populate("teacher", "name")
      .populate("submissions.student", "name rollNumber email");

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    const students = await User.find({ _id: { $in: assignment.class.students }, role: "student" }).select(
      "name rollNumber email"
    );

    const submissionMap = {};
    assignment.submissions.forEach((item) => {
      submissionMap[item.student._id.toString()] = item;
    });

    const studentStatus = students.map((student) => {
      const submission = submissionMap[student._id.toString()] || null;
      return {
        ...student.toObject(),
        submission,
        status: submission ? "submitted" : "pending",
      };
    });

    const totalSubmissions = assignment.submissions.length;
    const totalMarks = assignment.submissions.reduce((acc, item) => acc + (item.marks || 0), 0);
    const marks = assignment.submissions.map((item) => item.marks || 0);

    return res.json({
      success: true,
      assignment,
      studentStatus,
      stats: {
        totalStudents: students.length,
        submitted: totalSubmissions,
        pending: students.length - totalSubmissions,
        graded: assignment.submissions.filter((item) => item.status === "graded").length,
        averageMarks: totalSubmissions ? totalMarks / totalSubmissions : 0,
        highestMarks: marks.length ? Math.max(...marks) : 0,
        lowestMarks: marks.length ? Math.min(...marks) : 0,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.gradeAssignment = async (req, res) => {
  try {
    const { assignmentId, submissionId } = req.params;
    const { marks, feedback } = req.body;
    const assignment = await Assignment.findOne({ _id: assignmentId, teacher: req.user.id });

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    const submission = assignment.submissions.id(submissionId);
    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    const numericMarks = Number(marks);
    if (Number.isNaN(numericMarks) || numericMarks < 0 || numericMarks > assignment.totalMarks) {
      return res
        .status(400)
        .json({ message: `Marks must be between 0 and ${assignment.totalMarks}` });
    }

    submission.marks = numericMarks;
    submission.feedback = feedback || "";
    submission.status = "graded";
    submission.gradedAt = new Date();
    await assignment.save();

    await User.findByIdAndUpdate(submission.student, { $inc: { points: 15 } });

    return res.json({ success: true, message: "Assignment graded successfully", submission });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.updateAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findOneAndUpdate(
      { _id: req.params.assignmentId, teacher: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }
    return res.json({ success: true, message: "Assignment updated successfully", assignment });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findOneAndDelete({
      _id: req.params.assignmentId,
      teacher: req.user.id,
    });
    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }
    return res.json({ success: true, message: "Assignment deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.submitLeaveRequest = async (req, res) => {
  try {
    const { startDate, endDate, reason, type = "Leave" } = req.body;
    if (!startDate || !endDate || !reason) {
      return res.status(400).json({ message: "startDate, endDate and reason are required" });
    }

    const notice = await Notice.create({
      title: `Leave Request - ${req.user.name}`,
      content: `Teacher: ${req.user.name}\nType: ${type}\nFrom: ${new Date(startDate).toLocaleDateString()}\nTo: ${new Date(endDate).toLocaleDateString()}\nReason: ${reason}\nStatus: Pending Approval`,
      category: "general",
      targetAudience: ["admin"],
      createdBy: req.user.id,
      isImportant: true,
      ...(req.user.college ? { college: req.user.college } : {}),
    });

    return res.json({
      success: true,
      message: "Leave request submitted successfully",
      notice,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const teacher = await User.findById(req.user.id).select("-password").populate({
      path: "classId",
      populate: { path: "students", select: "name rollNumber" },
    });

    const classTeacherOf = await Class.find({ classTeacher: req.user.id }).select(
      "name branch semester section"
    );
    const subjectRows = await Class.find({ "subjects.teacher": req.user.id }).select(
      "name branch semester subjects"
    );

    const subjectsTaught = [];
    subjectRows.forEach((cls) => {
      (cls.subjects || []).forEach((subject) => {
        if (subject.teacher?.toString() === req.user.id.toString()) {
          subjectsTaught.push({
            subject: subject.name,
            class: cls.name,
            branch: cls.branch,
            semester: cls.semester,
          });
        }
      });
    });

    return res.json({
      success: true,
      profile: {
        ...teacher.toObject(),
        classTeacherOf,
        subjectsTaught,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const allowed = ["name", "phone", "address", "qualification", "experience", "specialization"];
    const updates = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });

    const teacher = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    return res.json({
      success: true,
      message: "Profile updated successfully",
      user: teacher,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getSchedule = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const classes = await getTeacherClasses(teacherId);
    const schedule = getTeacherScheduleMap(classes, teacherId);

    days.forEach((day) => {
      if (!Array.isArray(schedule[day])) schedule[day] = [];
    });

    return res.json({ success: true, schedule });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get fees for teacher
// @route   GET /api/teacher/fees
// @access  Private/Teacher
exports.getFees = async (req, res) => {
  try {
    const query = {
      applicableTo: { $in: ["teacher", "all"] },
      ...(req.user.branchId ? { branchId: req.user.branchId } : { branch: req.user.branch }),
      ...(req.user.collegeId ? { collegeId: req.user.collegeId } : {}),
    };
    const fees = await Fee.find(query).sort("-createdAt");
    return res.json({ success: true, fees });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
