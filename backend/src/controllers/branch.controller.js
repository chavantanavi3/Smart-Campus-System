const User = require("../models/User");
const Branch = require("../models/Branch");
const Class = require("../models/Class");
const Attendance = require("../models/Attendance");
const Fee = require("../models/Fee");
const { generateActivationToken } = require("../utils/token");
const { sendInvitationEmail } = require("../utils/email");
const path = require("path");

let XLSX = null;
try {
  XLSX = require("xlsx");
} catch (error) {
  XLSX = null;
}

const getScope = async (user) => {
  const branchId = user.branchId;
  if (!branchId) {
    throw new Error("Branch admin is not assigned to a branch");
  }

  const branch = await Branch.findById(branchId).select("name");
  if (!branch) {
    throw new Error("Branch not found");
  }

  return {
    branchId,
    branchName: branch.name,
    collegeId: user.collegeId || null,
    collegeName: user.college || "Unknown College",
  };
};

const normalizeRole = (value) => {
  if (!value) return "";
  const raw = String(value).trim().toLowerCase();
  if (raw === "teacher") return "teacher";
  if (raw === "student") return "student";
  if (raw === "parent") return "parent";
  return "";
};

const normalizeHeaders = (obj) => {
  const out = {};
  Object.keys(obj || {}).forEach((k) => {
    const key = k.toLowerCase().replace(/[^a-z0-9]/g, "");
    out[key] = obj[k];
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

const buildInviteData = ({ payload, role, scope, createdBy }) => {
  const email = String(payload.email || "").toLowerCase().trim();
  const name = String(payload.name || payload.fullName || "").trim();
  const phone = String(payload.phone || "").trim();
  const customMessage = payload.customMessage ? String(payload.customMessage).trim() : "";

  if (!email || !name || !phone) {
    throw new Error("name, email and phone are required");
  }

  const inviteData = {
    name,
    email,
    role,
    phone,
    collegeId: scope.collegeId,
    college: scope.collegeName,
    branchId: scope.branchId,
    branch: scope.branchName,
    isActive: false,
    status: "pendingActivation",
    createdBy,
  };

  if (role === "teacher") {
    if (!payload.employeeId) throw new Error("employeeId is required for teacher");
    inviteData.employeeId = String(payload.employeeId).trim();
    inviteData.qualification = payload.qualification ? String(payload.qualification).trim() : undefined;
    inviteData.experience = payload.experience !== undefined && payload.experience !== "" ? Number(payload.experience) : undefined;
    inviteData.specialization = payload.specialization ? String(payload.specialization).trim() : undefined;
  }

  if (role === "student") {
    if (!payload.enrollmentNumber) throw new Error("enrollmentNumber is required for student");
    const semesterValue = payload.semester || payload.year;
    if (!semesterValue) throw new Error("semester/year is required for student");
    inviteData.enrollmentNumber = String(payload.enrollmentNumber).trim();
    inviteData.rollNumber = String(payload.enrollmentNumber).trim();
    inviteData.semester = Number(semesterValue);
  }

  if (role === "parent") {
    const studentEnrollmentNumber = payload.studentEnrollmentNumber || payload.enrollmentNumber;
    if (!studentEnrollmentNumber) throw new Error("studentEnrollmentNumber is required for parent");
    if (!payload.relationship) throw new Error("relationship is required for parent");
    inviteData.enrollmentNumber = String(studentEnrollmentNumber).trim();
    inviteData.relationship = String(payload.relationship).trim();
  }

  return { inviteData, customMessage };
};

const sendInvite = async ({ inviteData, scope, customMessage }) => {
  const token = generateActivationToken();
  const existing = await User.findOne({ email: inviteData.email }).select("+activationToken");

  if (existing && existing.status === "active") {
    throw new Error(`User already active with email ${inviteData.email}`);
  }

  const finalData = {
    ...inviteData,
    activationToken: token.hashedToken,
    activationExpires: token.expiresAt,
  };

  let user = existing;
  if (user) {
    Object.assign(user, finalData);
    await user.save({ validateBeforeSave: false });
  } else {
    user = await User.create(finalData);
  }

  const frontendBase = process.env.FRONTEND_URL || "http://localhost:5173";
  const onboardingUrl = `${frontendBase}/onboarding?token=${token.rawToken}`;
  await sendInvitationEmail({
    email: user.email,
    role: user.role,
    collegeName: scope.collegeName,
    branchName: scope.branchName,
    onboardingUrl,
    customMessage,
  });
  return user;
};

const toDateRange = ({ from, to, date }) => {
  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    return { $gte: start, $lte: end };
  }

  if (from || to) {
    const range = {};
    if (from) {
      const start = new Date(from);
      start.setHours(0, 0, 0, 0);
      range.$gte = start;
    }
    if (to) {
      const end = new Date(to);
      end.setHours(23, 59, 59, 999);
      range.$lte = end;
    }
    return range;
  }

  return null;
};

const normalizeTimetable = (rows = []) =>
  (Array.isArray(rows) ? rows : [])
    .map((item) => ({
      day: item?.day,
      period: item?.period !== undefined && item?.period !== "" ? Number(item.period) : undefined,
      startTime: item?.startTime ? String(item.startTime).trim() : "",
      endTime: item?.endTime ? String(item.endTime).trim() : "",
      subject: item?.subject ? String(item.subject).trim() : "",
      room: item?.room ? String(item.room).trim() : "",
      teacher: item?.teacher || undefined,
    }))
    .filter((item) => item.day && item.startTime && item.endTime && item.subject);

const computeAttendancePercentage = (row) => {
  const considered = (row.present || 0) + (row.absent || 0) + (row.late || 0) + (row.leave || 0);
  if (!considered) return 0;
  return Math.round(((row.present || 0) / considered) * 10000) / 100;
};

exports.getDashboardStats = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const baseQuery = {
      branchId: scope.branchId,
      ...(scope.collegeId ? { collegeId: scope.collegeId } : {}),
    };

    const [teachers, students, parents, pendingInvites] = await Promise.all([
      User.countDocuments({ ...baseQuery, role: "teacher", isActive: true }),
      User.countDocuments({ ...baseQuery, role: "student", isActive: true }),
      User.countDocuments({ ...baseQuery, role: "parent", isActive: true }),
      User.countDocuments({ ...baseQuery, status: "pendingActivation" }),
    ]);

    return res.json({
      success: true,
      data: {
        teachers,
        students,
        parents,
        pendingInvites,
        branchName: scope.branchName,
        collegeName: scope.collegeName,
      },
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const { role, search = "" } = req.query;
    if (!["teacher", "student", "parent"].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role filter" });
    }

    const query = {
      role,
      branchId: scope.branchId,
      ...(scope.collegeId ? { collegeId: scope.collegeId } : {}),
    };

    if (search.trim()) {
      query.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
        { employeeId: { $regex: search.trim(), $options: "i" } },
        { rollNumber: { $regex: search.trim(), $options: "i" } },
        { enrollmentNumber: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const users = await User.find(query).select("-password -activationToken").sort("-createdAt");
    return res.json({ success: true, users });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.getInvitations = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const query = {
      branchId: scope.branchId,
      status: "pendingActivation",
      ...(scope.collegeId ? { collegeId: scope.collegeId } : {}),
    };
    const invitations = await User.find(query)
      .select("name email role phone employeeId enrollmentNumber relationship createdAt activationExpires")
      .sort("-createdAt")
      .limit(200);
    return res.json({ success: true, invitations });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.getClasses = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const classes = await Class.find({ branch: scope.branchName, isActive: true })
      .populate("classTeacher", "name email")
      .populate("students", "name email rollNumber enrollmentNumber semester")
      .populate("subjects.teacher", "name email employeeId")
      .sort("semester section");
    return res.json({ success: true, classes });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.inviteUser = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const role = normalizeRole(req.body.role);
    if (!role) {
      return res.status(400).json({ success: false, message: "Branch admin can invite only teacher, student, parent" });
    }

    const { inviteData, customMessage } = buildInviteData({
      payload: req.body,
      role,
      scope,
      createdBy: req.user._id,
    });

    const user = await sendInvite({ inviteData, scope, customMessage });

    return res.status(201).json({
      success: true,
      message: "Invitation sent",
      invited: { email: user.email, role: user.role },
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.inviteBulkUsers = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const customMessage = req.body.customMessage ? String(req.body.customMessage).trim() : "";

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
      rows.map(async (rawRow, idx) => {
        try {
          const row = normalizeHeaders(rawRow);
          const role = normalizeRole(row.role || req.body.role);
          if (!role) throw new Error("role is required");

          const payload = {
            role,
            name: row.fullname || row.name,
            email: row.email,
            phone: row.phone,
            employeeId: row.employeeid,
            qualification: row.qualification,
            experience: row.experience,
            specialization: row.specialization,
            enrollmentNumber: row.enrollmentnumber,
            semester: row.semester || row.year || row.semesteryear,
            relationship: row.relationship,
            studentEnrollmentNumber: row.studentenrollmentnumber || row.childenrollmentnumber,
            customMessage,
          };

          const { inviteData } = buildInviteData({
            payload,
            role,
            scope,
            createdBy: req.user._id,
          });
          const user = await sendInvite({ inviteData, scope, customMessage });
          return { index: idx + 1, email: user.email, role: user.role, status: "sent" };
        } catch (e) {
          return { index: idx + 1, status: "failed", error: e.message };
        }
      }),
    );

    const summary = {
      total: results.length,
      sent: results.filter((r) => r.status === "sent").length,
      failed: results.filter((r) => r.status === "failed").length,
    };

    return res.status(201).json({ success: true, summary, results });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.createClass = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const { name, semester, section, academicYear } = req.body;

    if (!name || !semester || !academicYear) {
      return res.status(400).json({ success: false, message: "name, semester and academicYear are required" });
    }

    const existingClass = await Class.findOne({
      branch: scope.branchName,
      semester: Number(semester),
      section: section ? String(section).trim() : "",
      academicYear: String(academicYear).trim(),
      isActive: true,
    });

    if (existingClass) {
      return res.status(400).json({ success: false, message: "Class already exists for this semester and section" });
    }

    const classDoc = await Class.create({
      name: String(name).trim(),
      branch: scope.branchName,
      semester: Number(semester),
      section: section ? String(section).trim() : "",
      academicYear: String(academicYear).trim(),
    });

    return res.status(201).json({ success: true, message: "Class created successfully", class: classDoc });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateClass = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const updates = { ...req.body };
    delete updates.branch;
    delete updates.students;
    delete updates.subjects;
    delete updates.isActive;

    if (updates.semester !== undefined) {
      updates.semester = Number(updates.semester);
    }

    if (updates.classTeacher) {
      const teacher = await User.findOne({
        _id: updates.classTeacher,
        role: "teacher",
        branchId: scope.branchId,
        ...(scope.collegeId ? { collegeId: scope.collegeId } : {}),
        isActive: true,
      }).select("_id");
      if (!teacher) {
        return res.status(400).json({ success: false, message: "Selected class teacher is invalid" });
      }
    }

    if (updates.timetable !== undefined) {
      updates.timetable = normalizeTimetable(updates.timetable);
    }

    const classDoc = await Class.findOneAndUpdate(
      { _id: req.params.id, branch: scope.branchName, isActive: true },
      updates,
      { new: true, runValidators: true },
    )
      .populate("classTeacher", "name email")
      .populate("students", "name rollNumber enrollmentNumber");

    if (!classDoc) {
      return res.status(404).json({ success: false, message: "Class not found" });
    }

    return res.json({ success: true, message: "Class updated successfully", class: classDoc });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteClass = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const classDoc = await Class.findOneAndUpdate(
      { _id: req.params.id, branch: scope.branchName, isActive: true },
      { isActive: false },
      { new: true },
    );

    if (!classDoc) {
      return res.status(404).json({ success: false, message: "Class not found" });
    }

    await User.updateMany({ classId: classDoc._id }, { $unset: { classId: 1 } });
    return res.json({ success: true, message: "Class deleted successfully" });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.addStudentsToClass = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const { studentIds } = req.body;
    if (!Array.isArray(studentIds) || !studentIds.length) {
      return res.status(400).json({ success: false, message: "studentIds array is required" });
    }

    const classDoc = await Class.findOne({ _id: req.params.id, branch: scope.branchName, isActive: true });
    if (!classDoc) {
      return res.status(404).json({ success: false, message: "Class not found" });
    }

    const students = await User.find({
      _id: { $in: studentIds },
      role: "student",
      branchId: scope.branchId,
      ...(scope.collegeId ? { collegeId: scope.collegeId } : {}),
      isActive: true,
    }).select("_id");

    if (students.length !== studentIds.length) {
      return res.status(400).json({ success: false, message: "One or more students are invalid for this branch" });
    }

    await Class.updateMany(
      { _id: { $ne: classDoc._id }, students: { $in: studentIds }, isActive: true },
      { $pull: { students: { $in: studentIds } } },
    );

    await Class.findByIdAndUpdate(classDoc._id, { $addToSet: { students: { $each: studentIds } } });

    await User.updateMany(
      { _id: { $in: studentIds } },
      {
        $set: {
          classId: classDoc._id,
          semester: classDoc.semester,
          branch: classDoc.branch,
        },
      },
    );

    return res.json({ success: true, message: "Students assigned to class successfully" });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.removeStudentFromClass = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const { id, studentId } = req.params;

    const classDoc = await Class.findOne({ _id: id, branch: scope.branchName, isActive: true });
    if (!classDoc) {
      return res.status(404).json({ success: false, message: "Class not found" });
    }

    await Class.findByIdAndUpdate(id, { $pull: { students: studentId } });
    await User.updateOne({ _id: studentId, classId: id }, { $unset: { classId: 1 } });

    return res.json({ success: true, message: "Student removed from class successfully" });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.assignTeacherToClassOrSubject = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const { teacherId } = req.params;
    const { classId, subjectId, subjectName, makeClassTeacher = false } = req.body;

    if (!classId) {
      return res.status(400).json({ success: false, message: "classId is required" });
    }

    const teacher = await User.findOne({
      _id: teacherId,
      role: "teacher",
      branchId: scope.branchId,
      ...(scope.collegeId ? { collegeId: scope.collegeId } : {}),
      isActive: true,
    }).select("_id name");
    if (!teacher) {
      return res.status(404).json({ success: false, message: "Teacher not found" });
    }

    const classDoc = await Class.findOne({ _id: classId, branch: scope.branchName, isActive: true });
    if (!classDoc) {
      return res.status(404).json({ success: false, message: "Class not found" });
    }

    if (makeClassTeacher || (!subjectId && !subjectName)) {
      classDoc.classTeacher = teacher._id;
    }

    if (subjectId || subjectName) {
      const branch = await Branch.findById(scope.branchId).select("subjects");
      const branchSubject = subjectId
        ? (branch?.subjects || []).find((item) => item._id.toString() === String(subjectId) && item.isActive)
        : (branch?.subjects || []).find(
            (item) => item.name.toLowerCase() === String(subjectName).trim().toLowerCase() && item.isActive,
          );

      const resolvedSubjectName = branchSubject?.name || String(subjectName || "").trim();
      if (!resolvedSubjectName) {
        return res.status(400).json({ success: false, message: "Valid subject is required" });
      }

      const index = (classDoc.subjects || []).findIndex(
        (item) =>
          (branchSubject && item.code && item.code.toUpperCase() === branchSubject.code.toUpperCase()) ||
          item.name.toLowerCase() === resolvedSubjectName.toLowerCase(),
      );

      if (index >= 0) {
        classDoc.subjects[index].teacher = teacher._id;
        classDoc.subjects[index].name = resolvedSubjectName;
        if (branchSubject?.code) classDoc.subjects[index].code = branchSubject.code;
        if (branchSubject?.credits !== undefined) classDoc.subjects[index].credits = branchSubject.credits;
      } else {
        classDoc.subjects.push({
          name: resolvedSubjectName,
          code: branchSubject?.code || `${resolvedSubjectName.slice(0, 3).toUpperCase()}${classDoc.semester}`,
          credits: branchSubject?.credits || 0,
          teacher: teacher._id,
        });
      }
    }

    await classDoc.save();
    await User.findByIdAndUpdate(teacher._id, { classId: classDoc._id, branch: classDoc.branch });

    return res.json({ success: true, message: "Teacher assignment updated successfully" });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.assignStudentToClass = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const { studentId } = req.params;
    const { classId } = req.body;

    if (!classId) {
      return res.status(400).json({ success: false, message: "classId is required" });
    }

    const student = await User.findOne({
      _id: studentId,
      role: "student",
      branchId: scope.branchId,
      ...(scope.collegeId ? { collegeId: scope.collegeId } : {}),
      isActive: true,
    }).select("_id");
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    const classDoc = await Class.findOne({ _id: classId, branch: scope.branchName, isActive: true });
    if (!classDoc) {
      return res.status(404).json({ success: false, message: "Class not found" });
    }

    await Class.updateMany({ students: student._id, _id: { $ne: classDoc._id }, isActive: true }, { $pull: { students: student._id } });
    await Class.findByIdAndUpdate(classDoc._id, { $addToSet: { students: student._id } });
    await User.findByIdAndUpdate(student._id, {
      classId: classDoc._id,
      semester: classDoc.semester,
      branch: classDoc.branch,
    });

    return res.json({ success: true, message: "Student assigned to class successfully" });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSubjects = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const branch = await Branch.findById(scope.branchId).select("subjects");
    return res.json({
      success: true,
      subjects: (branch?.subjects || []).filter((item) => item.isActive !== false),
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.createSubject = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const { name, code, credits } = req.body;
    if (!name || !code) {
      return res.status(400).json({ success: false, message: "name and code are required" });
    }

    const branch = await Branch.findById(scope.branchId);
    if (!branch) {
      return res.status(404).json({ success: false, message: "Branch not found" });
    }

    const duplicate = (branch.subjects || []).find(
      (item) => item.isActive !== false && (item.name.toLowerCase() === String(name).trim().toLowerCase() || item.code.toUpperCase() === String(code).trim().toUpperCase()),
    );
    if (duplicate) {
      return res.status(400).json({ success: false, message: "Subject with same name/code already exists" });
    }

    branch.subjects.push({
      name: String(name).trim(),
      code: String(code).trim().toUpperCase(),
      credits: credits !== undefined && credits !== "" ? Number(credits) : 0,
      isActive: true,
    });
    await branch.save();

    return res.status(201).json({
      success: true,
      message: "Subject added successfully",
      subject: branch.subjects[branch.subjects.length - 1],
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateSubject = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const { subjectId } = req.params;
    const { name, code, credits } = req.body;

    const branch = await Branch.findById(scope.branchId);
    if (!branch) {
      return res.status(404).json({ success: false, message: "Branch not found" });
    }

    const subject = branch.subjects.id(subjectId);
    if (!subject || subject.isActive === false) {
      return res.status(404).json({ success: false, message: "Subject not found" });
    }

    const previousName = subject.name;
    const previousCode = subject.code;
    const nextName = name !== undefined ? String(name).trim() : subject.name;
    const nextCode = code !== undefined ? String(code).trim().toUpperCase() : subject.code;

    const duplicate = (branch.subjects || []).find(
      (item) =>
        item._id.toString() !== subjectId &&
        item.isActive !== false &&
        (item.name.toLowerCase() === nextName.toLowerCase() || item.code.toUpperCase() === nextCode.toUpperCase()),
    );
    if (duplicate) {
      return res.status(400).json({ success: false, message: "Another subject with same name/code already exists" });
    }

    subject.name = nextName;
    subject.code = nextCode;
    if (credits !== undefined) subject.credits = Number(credits) || 0;
    await branch.save();

    await Class.updateMany(
      {
        branch: scope.branchName,
        isActive: true,
        $or: [{ "subjects.code": previousCode }, { "subjects.name": previousName }],
      },
      {
        $set: {
          "subjects.$[item].name": subject.name,
          "subjects.$[item].code": subject.code,
          "subjects.$[item].credits": subject.credits,
        },
      },
      {
        arrayFilters: [
          {
            $or: [{ "item.code": previousCode }, { "item.name": previousName }],
          },
        ],
      },
    );

    return res.json({ success: true, message: "Subject updated successfully", subject });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteSubject = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const { subjectId } = req.params;

    const branch = await Branch.findById(scope.branchId);
    if (!branch) {
      return res.status(404).json({ success: false, message: "Branch not found" });
    }

    const subject = branch.subjects.id(subjectId);
    if (!subject || subject.isActive === false) {
      return res.status(404).json({ success: false, message: "Subject not found" });
    }

    subject.isActive = false;
    await branch.save();

    await Class.updateMany(
      { branch: scope.branchName, isActive: true },
      { $pull: { subjects: { $or: [{ code: subject.code }, { name: subject.name }] } } },
    );

    return res.json({ success: true, message: "Subject deleted successfully" });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.linkSubjectToClassAndTeacher = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const { subjectId } = req.params;
    const { classId, teacherId } = req.body;

    if (!classId) {
      return res.status(400).json({ success: false, message: "classId is required" });
    }

    const branch = await Branch.findById(scope.branchId).select("subjects");
    const subject = branch?.subjects?.id(subjectId);
    if (!subject || subject.isActive === false) {
      return res.status(404).json({ success: false, message: "Subject not found" });
    }

    const classDoc = await Class.findOne({ _id: classId, branch: scope.branchName, isActive: true });
    if (!classDoc) {
      return res.status(404).json({ success: false, message: "Class not found" });
    }

    let teacher = null;
    if (teacherId) {
      teacher = await User.findOne({
        _id: teacherId,
        role: "teacher",
        branchId: scope.branchId,
        ...(scope.collegeId ? { collegeId: scope.collegeId } : {}),
        isActive: true,
      }).select("_id");
      if (!teacher) {
        return res.status(400).json({ success: false, message: "Teacher not found in branch" });
      }
    }

    const rowIndex = (classDoc.subjects || []).findIndex(
      (item) =>
        (item.code && item.code.toUpperCase() === subject.code.toUpperCase()) ||
        item.name.toLowerCase() === subject.name.toLowerCase(),
    );

    if (rowIndex >= 0) {
      classDoc.subjects[rowIndex].name = subject.name;
      classDoc.subjects[rowIndex].code = subject.code;
      classDoc.subjects[rowIndex].credits = subject.credits;
      if (teacher) classDoc.subjects[rowIndex].teacher = teacher._id;
    } else {
      classDoc.subjects.push({
        name: subject.name,
        code: subject.code,
        credits: subject.credits,
        teacher: teacher?._id,
      });
    }

    await classDoc.save();

    if (teacher) {
      await User.findByIdAndUpdate(teacher._id, { classId: classDoc._id, branch: classDoc.branch });
    }

    return res.json({ success: true, message: "Subject linked successfully" });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAttendanceRecords = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const { classId, studentId, subject, status, from, to, date } = req.query;

    const classFilter = { branch: scope.branchName, isActive: true };
    if (classId) classFilter._id = classId;
    const classDocs = await Class.find(classFilter).select("_id name semester section");
    const classIds = classDocs.map((item) => item._id);

    const query = { class: { $in: classIds } };
    if (studentId) query.student = studentId;
    if (subject) query.subject = subject;
    if (status) query.status = status;
    const dateRange = toDateRange({ from, to, date });
    if (dateRange) query.date = dateRange;

    const records = await Attendance.find(query)
      .populate("student", "name rollNumber enrollmentNumber")
      .populate("class", "name semester section")
      .populate("markedBy", "name role")
      .sort("-date");

    const summary = records.reduce(
      (acc, row) => {
        acc.total += 1;
        acc[row.status] = (acc[row.status] || 0) + 1;
        return acc;
      },
      { total: 0, present: 0, absent: 0, late: 0, leave: 0, holiday: 0 },
    );

    return res.json({
      success: true,
      records,
      summary: {
        ...summary,
        attendancePercentage: computeAttendancePercentage(summary),
      },
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAttendanceReport = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const { classId, from, to, month } = req.query;

    const classFilter = { branch: scope.branchName, isActive: true };
    if (classId) classFilter._id = classId;
    const classDocs = await Class.find(classFilter).select("_id name semester section");
    const classIds = classDocs.map((item) => item._id);

    let dateRange = null;
    if (month) {
      const [y, m] = String(month).split("-");
      dateRange = {
        $gte: new Date(Number(y), Number(m) - 1, 1),
        $lte: new Date(Number(y), Number(m), 0, 23, 59, 59, 999),
      };
    } else {
      dateRange = toDateRange({ from, to }) || undefined;
    }

    const query = { class: { $in: classIds } };
    if (dateRange) query.date = dateRange;

    const records = await Attendance.find(query)
      .populate("student", "name rollNumber")
      .populate("class", "name semester section")
      .sort("-date");

    const byStudentMap = {};
    records.forEach((row) => {
      const key = row.student?._id?.toString();
      if (!key) return;
      if (!byStudentMap[key]) {
        byStudentMap[key] = {
          studentId: key,
          studentName: row.student.name,
          rollNumber: row.student.rollNumber || "-",
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          leave: 0,
          holiday: 0,
        };
      }
      byStudentMap[key].total += 1;
      byStudentMap[key][row.status] = (byStudentMap[key][row.status] || 0) + 1;
    });

    const studentReport = Object.values(byStudentMap).map((row) => ({
      ...row,
      attendancePercentage: computeAttendancePercentage(row),
    }));

    const classReport = classDocs.map((classDoc) => {
      const classRecords = records.filter((row) => row.class?._id?.toString() === classDoc._id.toString());
      const stats = classRecords.reduce(
        (acc, row) => {
          acc.total += 1;
          acc[row.status] = (acc[row.status] || 0) + 1;
          return acc;
        },
        { total: 0, present: 0, absent: 0, late: 0, leave: 0, holiday: 0 },
      );
      return {
        classId: classDoc._id,
        className: classDoc.name,
        semester: classDoc.semester,
        section: classDoc.section,
        ...stats,
        attendancePercentage: computeAttendancePercentage(stats),
      };
    });

    return res.json({
      success: true,
      report: {
        generatedAt: new Date(),
        totalRecords: records.length,
        byClass: classReport,
        byStudent: studentReport,
      },
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.editAttendanceRecord = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const allowed = ["status", "remarks", "subject", "period", "date"];
    const updates = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });
    updates.markedBy = req.user._id;

    const record = await Attendance.findById(req.params.id).populate("class", "branch");
    if (!record) {
      return res.status(404).json({ success: false, message: "Attendance record not found" });
    }
    if (record.class?.branch !== scope.branchName) {
      return res.status(403).json({ success: false, message: "Not authorized to edit this record" });
    }

    Object.assign(record, updates);
    await record.save();
    return res.json({ success: true, message: "Attendance record updated successfully", record });
  } catch (error) {
    const isDuplicate = error?.code === 11000;
    return res.status(400).json({
      success: false,
      message: isDuplicate ? "Duplicate attendance entry for same student/date/subject" : error.message,
    });
  }
};

exports.getFees = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const query = {
      branchId: scope.branchId,
      ...(scope.collegeId ? { collegeId: scope.collegeId } : {}),
    };
    const fees = await Fee.find(query).sort("-createdAt");
    return res.json({ success: true, data: fees });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.createFee = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const { title, amount, type, description, applicableTo, dueDate } = req.body;

    if (!title || amount === undefined || amount === "") {
      return res.status(400).json({ success: false, message: "title and amount are required" });
    }

    const fee = await Fee.create({
      title: String(title).trim(),
      amount: Number(amount),
      type: type || "other",
      description: description ? String(description).trim() : "",
      applicableTo: applicableTo || "student",
      dueDate: dueDate ? new Date(dueDate) : undefined,
      branchId: scope.branchId,
      branch: scope.branchName,
      collegeId: scope.collegeId || undefined,
      college: scope.collegeName,
      createdBy: req.user._id,
      status: "pending",
    });

    return res.status(201).json({ success: true, data: fee });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteFee = async (req, res) => {
  try {
    const scope = await getScope(req.user);
    const fee = await Fee.findOneAndDelete({
      _id: req.params.id,
      branchId: scope.branchId,
      ...(scope.collegeId ? { collegeId: scope.collegeId } : {}),
    });
    if (!fee) {
      return res.status(404).json({ success: false, message: "Fee not found" });
    }
    return res.json({ success: true, message: "Fee deleted" });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};
