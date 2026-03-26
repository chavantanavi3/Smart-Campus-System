const Complaint = require("../models/Complaint");
const Class = require("../models/Class");

const buildTeacherClassScope = async (teacherId) => {
  const classes = await Class.find({
    $or: [{ classTeacher: teacherId }, { "subjects.teacher": teacherId }],
  }).select("_id");
  return classes.map((item) => item._id);
};

exports.createComplaint = async (req, res) => {
  try {
    const { subject, description, category = "other" } = req.body;

    if (!subject || !description) {
      return res
        .status(400)
        .json({ success: false, message: "Subject and description are required" });
    }

    const complaint = await Complaint.create({
      student: req.user.id,
      classId: req.user.classId || null,
      college: req.user.college,
      branch: req.user.branch,
      subject,
      description,
      category,
    });

    return res.status(201).json({
      success: true,
      message: "Complaint submitted successfully",
      complaint,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ student: req.user.id })
      .sort("-createdAt")
      .populate("actionBy", "name role");

    return res.json({ success: true, complaints });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getTeacherComplaints = async (req, res) => {
  try {
    const classIds = await buildTeacherClassScope(req.user.id);
    const query = {
      college: req.user.college,
      $or: [{ classId: { $in: classIds } }, { branch: req.user.branch }],
    };

    if (req.query.status) {
      query.status = req.query.status;
    }

    const complaints = await Complaint.find(query)
      .sort("-createdAt")
      .populate("student", "name email rollNumber")
      .populate("classId", "name semester section branch")
      .populate("actionBy", "name role");

    return res.json({ success: true, complaints });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getBranchComplaints = async (req, res) => {
  try {
    const query = { college: req.user.college, branch: req.user.branch };
    if (req.query.status) {
      query.status = req.query.status;
    }

    const complaints = await Complaint.find(query)
      .sort("-createdAt")
      .populate("student", "name email rollNumber")
      .populate("classId", "name semester section branch")
      .populate("actionBy", "name role");

    return res.json({ success: true, complaints });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, actionNote = "" } = req.body;

    if (!["open", "in_progress", "resolved", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const complaint = await Complaint.findById(id).populate("classId", "_id");
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    const sameCollege = complaint.college === req.user.college;
    const sameBranch = complaint.branch === req.user.branch;
    let allowed = false;

    if (req.user.role === "branchAdmin") {
      allowed = sameCollege && sameBranch;
    } else if (req.user.role === "teacher") {
      const classIds = await buildTeacherClassScope(req.user.id);
      const complaintClassId = complaint.classId?._id?.toString();
      const inTeacherClass = complaintClassId
        ? classIds.some((item) => item.toString() === complaintClassId)
        : false;
      allowed = sameCollege && (sameBranch || inTeacherClass);
    }

    if (!allowed) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    complaint.status = status;
    complaint.actionNote = actionNote;
    complaint.actionBy = req.user.id;
    complaint.actionAt = new Date();
    await complaint.save();

    return res.json({
      success: true,
      message: "Complaint updated successfully",
      complaint,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
