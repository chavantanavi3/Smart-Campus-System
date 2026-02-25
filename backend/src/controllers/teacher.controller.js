// backend/src/controllers/teacher.controller.js
const User = require('../models/User');
const Class = require('../models/Class');
const Attendance = require('../models/Attendance');
const Assignment = require('../models/Assignment');
const Notice = require('../models/Notice');
const Event = require('../models/Event');
const Feedback = require('../models/Feedback');
const mongoose = require('mongoose');

// @desc    Get teacher dashboard
// @route   GET /api/teacher/dashboard
// @access  Private/Teacher
exports.getDashboard = async (req, res) => {
  try {
    const teacherId = req.user.id;

    // Get classes taught by teacher
    const classes = await Class.find({
      $or: [
        { classTeacher: teacherId },
        { 'subjects.teacher': teacherId }
      ]
    }).select('name branch semester section subjects timetable');

    // Get today's schedule
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const todaySchedule = [];

    classes.forEach(cls => {
      const timetable = cls.timetable?.filter(t => 
        t.day === today && t.teacher?.toString() === teacherId
      );
      
      if (timetable?.length) {
        timetable.forEach(t => {
          todaySchedule.push({
            ...t.toObject(),
            className: cls.name,
            branch: cls.branch,
            semester: cls.semester,
            section: cls.section
          });
        });
      }
    });

    // Sort schedule by period
    todaySchedule.sort((a, b) => a.period - b.period);

    // Get counts
    const [
      totalStudents,
      pendingAssignments,
      upcomingClasses,
      recentNotices,
      pendingGrading
    ] = await Promise.all([
      // Total students in teacher's classes
      Class.aggregate([
        {
          $match: {
            $or: [
              { classTeacher: teacherId },
              { 'subjects.teacher': teacherId }
            ]
          }
        },
        { $unwind: '$students' },
        { $group: { _id: null, count: { $sum: 1 } } }
      ]),

      // Pending assignments
      Assignment.countDocuments({
        teacher: teacherId,
        dueDate: { $gt: new Date() }
      }),

      // Classes today
      todaySchedule.length,

      // Recent notices by teacher
      Notice.find({ createdBy: teacherId })
        .sort('-createdAt')
        .limit(5),

      // Pending grading
      Assignment.aggregate([
        { $match: { teacher: teacherId } },
        { $unwind: '$submissions' },
        {
          $match: {
            'submissions.status': { $in: ['submitted', 'late'] }
          }
        },
        { $count: 'count' }
      ])
    ]);

    res.json({
      success: true,
      data: {
        totalClasses: classes.length,
        totalStudents: totalStudents[0]?.count || 0,
        pendingAssignments,
        upcomingClasses,
        pendingGrading: pendingGrading[0]?.count || 0,
        todaySchedule,
        recentNotices,
        classes: classes.map(c => ({
          id: c._id,
          name: c.name,
          branch: c.branch,
          semester: c.semester,
          section: c.section,
          subjects: c.subjects?.filter(s => s.teacher?.toString() === teacherId)
        }))
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get teacher's classes
// @route   GET /api/teacher/classes
// @access  Private/Teacher
exports.getClasses = async (req, res) => {
  try {
    const teacherId = req.user.id;

    const classes = await Class.find({
      $or: [
        { classTeacher: teacherId },
        { 'subjects.teacher': teacherId }
      ]
    })
      .populate('students', 'name rollNumber email profilePhoto')
      .populate('classTeacher', 'name email')
      .populate('subjects.teacher', 'name')
      .select('name branch semester section students subjects classTeacher');

    // Enhance with additional data
    const enhancedClasses = await Promise.all(classes.map(async (cls) => {
      // Get today's attendance count
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const todayAttendance = await Attendance.countDocuments({
        class: cls._id,
        date: { $gte: today }
      });

      // Get pending assignments for this class
      const pendingAssignments = await Assignment.countDocuments({
        class: cls._id,
        teacher: teacherId,
        dueDate: { $gt: new Date() }
      });

      // Get subjects taught by this teacher
      const mySubjects = cls.subjects?.filter(
        s => s.teacher?.toString() === teacherId
      ) || [];

      return {
        ...cls.toObject(),
        stats: {
          totalStudents: cls.students?.length || 0,
          todayAttendance,
          pendingAssignments,
          subjectsTaught: mySubjects.length
        },
        mySubjects
      };
    }));

    res.json({
      success: true,
      classes: enhancedClasses
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get class details
// @route   GET /api/teacher/classes/:classId
// @access  Private/Teacher
exports.getClassDetails = async (req, res) => {
  try {
    const { classId } = req.params;
    const teacherId = req.user.id;

    const classData = await Class.findOne({
      _id: classId,
      $or: [
        { classTeacher: teacherId },
        { 'subjects.teacher': teacherId }
      ]
    })
      .populate('students', 'name rollNumber email profilePhoto')
      .populate('classTeacher', 'name email')
      .populate('subjects.teacher', 'name');

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Get attendance statistics for this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    const endOfMonth = new Date();
    endOfMonth.setMonth(endOfMonth.getMonth() + 1);
    endOfMonth.setDate(0);
    endOfMonth.setHours(23, 59, 59, 999);

    const attendanceStats = await Attendance.aggregate([
      {
        $match: {
          class: classData._id,
          date: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get subject-wise attendance
    const subjectAttendance = await Attendance.aggregate([
      {
        $match: {
          class: classData._id,
          date: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      {
        $group: {
          _id: {
            subject: '$subject',
            status: '$status'
          },
          count: { $sum: 1 }
        }
      }
    ]);

    // Format subject attendance
    const subjectWise = {};
    subjectAttendance.forEach(item => {
      if (!subjectWise[item._id.subject]) {
        subjectWise[item._id.subject] = {
          total: 0,
          present: 0,
          absent: 0,
          late: 0
        };
      }
      subjectWise[item._id.subject].total += item.count;
      subjectWise[item._id.subject][item._id.status] = item.count;
    });

    res.json({
      success: true,
      class: classData,
      stats: {
        totalStudents: classData.students.length,
        attendanceSummary: attendanceStats,
        subjectWiseAttendance: subjectWise
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Mark attendance
// @route   POST /api/teacher/attendance
// @access  Private/Teacher
exports.markAttendance = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { classId, subject, date, attendance } = req.body;

    // Verify teacher teaches this subject
    const classData = await Class.findOne({
      _id: classId,
      $or: [
        { classTeacher: req.user.id },
        { 'subjects.teacher': req.user.id }
      ]
    });

    if (!classData) {
      await session.abortTransaction();
      return res.status(403).json({ message: 'Not authorized to mark attendance for this class' });
    }

    // Verify subject
    const teachesSubject = classData.subjects?.some(
      s => s.name === subject && s.teacher?.toString() === req.user.id
    );

    if (!teachesSubject && classData.classTeacher?.toString() !== req.user.id) {
      await session.abortTransaction();
      return res.status(403).json({ message: 'You do not teach this subject' });
    }

    // Delete existing attendance for same date and subject
    await Attendance.deleteMany({
      class: classId,
      subject,
      date: new Date(date)
    }).session(session);

    // Create new attendance records
    const attendanceRecords = attendance.map(record => ({
      student: record.studentId,
      class: classId,
      subject,
      date: new Date(date),
      status: record.status,
      markedBy: req.user.id,
      period: record.period,
      remarks: record.remarks
    }));

    await Attendance.insertMany(attendanceRecords, { session });

    await session.commitTransaction();

    // Update subject total classes count
    const subjectIndex = classData.subjects.findIndex(s => s.name === subject);
    if (subjectIndex !== -1) {
      classData.subjects[subjectIndex].totalClasses += 1;
      await classData.save();
    }

    res.json({
      success: true,
      message: 'Attendance marked successfully',
      count: attendanceRecords.length
    });
  } catch (error) {
    await session.abortTransaction();
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  } finally {
    session.endSession();
  }
};

// @desc    Get attendance for a class
// @route   GET /api/teacher/attendance/:classId
// @access  Private/Teacher
exports.getClassAttendance = async (req, res) => {
  try {
    const { classId } = req.params;
    const { subject, date, month } = req.query;

    // Verify teacher access
    const classData = await Class.findOne({
      _id: classId,
      $or: [
        { classTeacher: req.user.id },
        { 'subjects.teacher': req.user.id }
      ]
    });

    if (!classData) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    let query = { class: classId };

    if (subject) query.subject = subject;
    
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    } else if (month) {
      const [year, monthNum] = month.split('-');
      const startDate = new Date(year, monthNum - 1, 1);
      const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const attendance = await Attendance.find(query)
      .populate('student', 'name rollNumber')
      .sort('date student');

    // Group by date
    const groupedByDate = {};
    attendance.forEach(record => {
      const dateKey = record.date.toISOString().split('T')[0];
      if (!groupedByDate[dateKey]) {
        groupedByDate[dateKey] = {
          date: record.date,
          subject: record.subject,
          records: [],
          summary: {
            total: 0,
            present: 0,
            absent: 0,
            late: 0,
            leave: 0
          }
        };
      }
      groupedByDate[dateKey].records.push(record);
      groupedByDate[dateKey].summary.total++;
      groupedByDate[dateKey].summary[record.status]++;
    });

    // Get students list
    const students = await User.find({ 
      _id: { $in: classData.students },
      role: 'student'
    }).select('name rollNumber');

    res.json({
      success: true,
      attendance: groupedByDate,
      students,
      class: {
        name: classData.name,
        branch: classData.branch,
        semester: classData.semester,
        section: classData.section
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create assignment
// @route   POST /api/teacher/assignments
// @access  Private/Teacher
exports.createAssignment = async (req, res) => {
  try {
    const { title, description, subject, class: classId, dueDate, totalMarks, attachments } = req.body;

    // Verify teacher teaches this subject in this class
    const classData = await Class.findOne({
      _id: classId,
      $or: [
        { classTeacher: req.user.id },
        { 'subjects.teacher': req.user.id }
      ]
    });

    if (!classData) {
      return res.status(403).json({ message: 'Not authorized to create assignment for this class' });
    }

    // Verify subject
    if (classData.classTeacher?.toString() !== req.user.id) {
      const teachesSubject = classData.subjects?.some(
        s => s.name === subject && s.teacher?.toString() === req.user.id
      );
      if (!teachesSubject) {
        return res.status(403).json({ message: 'You do not teach this subject' });
      }
    }

    const assignment = await Assignment.create({
      title,
      description,
      subject,
      class: classId,
      teacher: req.user.id,
      dueDate: new Date(dueDate),
      totalMarks,
      attachments: attachments || []
    });

    res.status(201).json({
      success: true,
      message: 'Assignment created successfully',
      assignment
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get teacher's assignments
// @route   GET /api/teacher/assignments
// @access  Private/Teacher
exports.getAssignments = async (req, res) => {
  try {
    const { status, classId, subject, page = 1, limit = 10 } = req.query;

    let query = { teacher: req.user.id };

    if (classId) query.class = classId;
    if (subject) query.subject = subject;

    const now = new Date();
    if (status === 'active') {
      query.dueDate = { $gte: now };
    } else if (status === 'expired') {
      query.dueDate = { $lt: now };
    }

    const assignments = await Assignment.find(query)
      .populate('class', 'name branch semester section')
      .populate('teacher', 'name')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Assignment.countDocuments(query);

    // Enhance with submission stats
    const enhancedAssignments = assignments.map(assignment => {
      const totalStudents = assignment.class?.students?.length || 0;
      const submittedCount = assignment.submissions?.length || 0;
      const gradedCount = assignment.submissions?.filter(s => s.status === 'graded').length || 0;

      return {
        ...assignment.toObject(),
        stats: {
          totalStudents,
          submitted: submittedCount,
          pending: totalStudents - submittedCount,
          graded: gradedCount,
          submissionRate: totalStudents > 0 
            ? Math.round((submittedCount / totalStudents) * 100) 
            : 0
        }
      };
    });

    res.json({
      success: true,
      assignments: enhancedAssignments,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get assignment details
// @route   GET /api/teacher/assignments/:assignmentId
// @access  Private/Teacher
exports.getAssignmentDetails = async (req, res) => {
  try {
    const assignment = await Assignment.findOne({
      _id: req.params.assignmentId,
      teacher: req.user.id
    })
      .populate('class', 'name branch semester section students')
      .populate('teacher', 'name')
      .populate('submissions.student', 'name rollNumber email');

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Get student list with submission status
    const students = await User.find({
      _id: { $in: assignment.class.students },
      role: 'student'
    }).select('name rollNumber email');

    const submissionsMap = {};
    assignment.submissions.forEach(sub => {
      submissionsMap[sub.student._id.toString()] = sub;
    });

    const studentStatus = students.map(student => ({
      ...student.toObject(),
      submission: submissionsMap[student._id.toString()] || null,
      status: submissionsMap[student._id.toString()] ? 'submitted' : 'pending'
    }));

    // Calculate statistics
    const stats = {
      totalStudents: students.length,
      submitted: assignment.submissions.length,
      pending: students.length - assignment.submissions.length,
      graded: assignment.submissions.filter(s => s.status === 'graded').length,
      averageMarks: assignment.submissions.length > 0
        ? assignment.submissions.reduce((sum, s) => sum + (s.marks || 0), 0) / assignment.submissions.length
        : 0,
      highestMarks: assignment.submissions.length > 0
        ? Math.max(...assignment.submissions.map(s => s.marks || 0))
        : 0,
      lowestMarks: assignment.submissions.length > 0
        ? Math.min(...assignment.submissions.map(s => s.marks || 0))
        : 0
    };

    res.json({
      success: true,
      assignment,
      studentStatus,
      stats
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Grade assignment submission
// @route   PUT /api/teacher/assignments/:assignmentId/grade/:submissionId
// @access  Private/Teacher
exports.gradeAssignment = async (req, res) => {
  try {
    const { assignmentId, submissionId } = req.params;
    const { marks, feedback } = req.body;

    const assignment = await Assignment.findOne({
      _id: assignmentId,
      teacher: req.user.id
    });

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    const submission = assignment.submissions.id(submissionId);
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Validate marks
    if (marks < 0 || marks > assignment.totalMarks) {
      return res.status(400).json({ 
        message: `Marks must be between 0 and ${assignment.totalMarks}` 
      });
    }

    submission.marks = marks;
    submission.feedback = feedback;
    submission.status = 'graded';
    submission.gradedAt = new Date();

    await assignment.save();

    // Award points to student (optional)
    await User.findByIdAndUpdate(submission.student, {
      $inc: { points: 15 }
    });

    res.json({
      success: true,
      message: 'Assignment graded successfully',
      submission
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update assignment
// @route   PUT /api/teacher/assignments/:assignmentId
// @access  Private/Teacher
exports.updateAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findOneAndUpdate(
      { _id: req.params.assignmentId, teacher: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.json({
      success: true,
      message: 'Assignment updated successfully',
      assignment
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete assignment
// @route   DELETE /api/teacher/assignments/:assignmentId
// @access  Private/Teacher
exports.deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findOneAndDelete({
      _id: req.params.assignmentId,
      teacher: req.user.id
    });
    if(!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
      res.json({
        success: true,
        message: 'Assignment deleted successfully'
      });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Submit leave request
// @route POST /api/teacher/leave
// @access Private/Teacher
exports.submitLeaveRequest = async (req, res) => {
  try {
    const { startDate, endDate, reason } = req.body;

// Create notice for admin
    const notice = await Notice.create({
      title: `Leave Request ${req.user.name}`,
      content: `<strong>Teacher: </strong> ${req.user.name} <br>
                <strong>Type:</strong> ${type || 'Leave'}<br>
                <strong>From:</strong> ${new Date(startDate).toLocaleDateString()}<br
                <strong>To:</strong> ${new Date(endDate).toLocaleDateString()}<br>
                <strong>Reason:</strong> ${reason}<br>
                <strong>Status:</strong> Pending Approval`,

                category: 'general',
                targetAudience: ['admin'],
                createdBy: req.user.id,
                isImportant: true,
                });

// TODO: Send email to admin
res.json({
success: true,
message: 'Leave request submitted successfully',
notice
});
} catch (error) {
console.error(error);
res.status(500).json({ message: 'Server error', error: error.message });
};
}
// @desc Get teacher profile
// @route GET /api/teacher/profile
// @access Private/Teacher
  exports.getProfile = async (req, res) => {
  try {
    const teacher = await User.findById(req.user.id).select('-password').populate({
      path: 'classId',
      populate: {
           path: 'students',
           select: 'name rollNumber'
      }
    });
    //get classes where teacher is class teacher
    const classTeacherOf = await Class.find({ classTeacher: req.user.id }).select('name branch semester section');
     //Get subjects taught
     const subjectsTaught = await Class.find({
             'subjects.teacher': req.user.id}).select('name branch semester subjects');

             const subjects = [];
              subjectsTaught.forEach(cls => {
                cls.subjects.forEach(sub => {
                if(sub.teacher?.toString() === req.user.id) {
                  subjects.push({
                    subject: sub.name,
                    class: cls.name,
                    branch: cls.branch,
                    semester: cls.semester
                });
               }
              });
            });
    res.json({
      success: true,
      profile: {
        ...teacher.toObject(),
        classTeacherOf,
        subjectsTaught: subjects
      }
    });
  }catch(error){
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Update teacher profile
// @route PUT/api/teacher/profile
// @access Private/Teacher
exports.updateProfile = async (req, res) => {
  try {
    const allowedUpdates = ['name', 'phone', 'address', 'qualification', 'experience'];
    const updates = {};

    allowedUpdates.forEach(field => {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    });
    const teacher = await User.findByIdAndUpdate(
       req.user.id,
       updates,
      {new: true, runValidators: true }
         ).select('-password');
            res.json({
            success: true,
            message: 'Profile updated successfully',
            user: teacher
            });
            } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error', error: error.message }); }

// @desc Get teacher's schedule
// @route GET /api/teacher/schedule
// @access Private/Teacher
   exports.getSchedule = async (req, res) => {
     try {
const { week } = req.query;
const teacherId = req.user.id;
const classes = await Class.find({
         $or: [
    { classTeacher: teacherId},
    { 'subjects.teacher': teacherId }
         ]
     }).select('name branch semester section timetable');

        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const schedule = {};
        
        days.forEach(day => {
          schedule[day] = []; 
        }); 
        classes.forEach(cls => {
          cls.timetable?.forEach(period => {
            if (period.teacher?.toString() === teacherId) {
              schedule[period.day].push({
                ...period.toObject(),
                 className: cls.name, 
                 branch: cls.branch, 
                 semester: cls.semester,
                  section: cls.section 
                });
               }
           });
        });
        //Sort periods by period number
        Object.keys(schedule).forEach(day => {
          schedule[day].sort((a, b) => a.period - b.period);
        });
        res.json({
          success: true,
          schedule
        });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
      }
    }
  };

  // Add this at the end of teacher.controller.js

// @desc    Get teacher schedule
// @route   GET /api/teacher/schedule
// @access  Private/Teacher
exports.getSchedule = async (req, res) => {
  try {
    const teacherId = req.user.id;

    const classes = await Class.find({
      $or: [
        { classTeacher: teacherId },
        { 'subjects.teacher': teacherId }
      ]
    }).select('name branch semester section timetable subjects');

    const schedule = {
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
      Saturday: []
    };

    classes.forEach(cls => {
      if (cls.timetable && cls.timetable.length > 0) {
        cls.timetable.forEach(period => {
          if (period.teacher && period.teacher.toString() === teacherId) {
            schedule[period.day].push({
              ...period.toObject(),
              className: cls.name,
              branch: cls.branch,
              semester: cls.semester,
              section: cls.section
            });
          }
        });
      }
    });

    // Sort by period
    Object.keys(schedule).forEach(day => {
      schedule[day].sort((a, b) => a.period - b.period);
    });

    res.json({
      success: true,
      schedule
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get class details
// @route   GET /api/teacher/classes/:classId
// @access  Private/Teacher
exports.getClassDetails = async (req, res) => {
  try {
    const { classId } = req.params;
    const teacherId = req.user.id;

    const classData = await Class.findOne({
      _id: classId,
      $or: [
        { classTeacher: teacherId },
        { 'subjects.teacher': teacherId }
      ]
    }).populate('students', 'name email rollNumber profilePhoto');

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    res.json({
      success: true,
      class: classData
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update assignment
// @route   PUT /api/teacher/assignments/:assignmentId
// @access  Private/Teacher
exports.updateAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findOneAndUpdate(
      { _id: req.params.assignmentId, teacher: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.json({
      success: true,
      message: 'Assignment updated successfully',
      assignment
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete assignment
// @route   DELETE /api/teacher/assignments/:assignmentId
// @access  Private/Teacher
exports.deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findOneAndDelete({
      _id: req.params.assignmentId,
      teacher: req.user.id
    });

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.json({
      success: true,
      message: 'Assignment deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};