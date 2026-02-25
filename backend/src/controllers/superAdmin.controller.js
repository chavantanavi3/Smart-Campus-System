// @desc    Get super admin dashboard stats
// @route   GET /api/super-admin/dashboard
// @access  Private/SuperAdmin
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalColleges,
      totalAdmins,
      totalUsers,
      totalStudents,
      totalTeachers,
      activeToday,
      monthlyGrowth,
      activeSOS
    ] = await Promise.all([
      // Total distinct colleges
      User.distinct('college').then(colleges => colleges.length),
      
      // Total college admins
      User.countDocuments({ role: 'admin', isActive: true }),
      
      // Total users across all colleges
      User.countDocuments({ isActive: true }),
      
      // Total students
      User.countDocuments({ role: 'student', isActive: true }),
      
      // Total teachers
      User.countDocuments({ role: 'teacher', isActive: true }),
      
      // Active today (last 24 hours)
      User.countDocuments({ 
        lastLogin: { $gte: new Date(Date.now() - 24*60*60*1000) }
      }),
      
      // Monthly growth data
      User.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(Date.now() - 180*24*60*60*1000) }
          }
        },
        {
          $group: {
            _id: { 
              month: { $month: '$createdAt' },
              year: { $year: '$createdAt' },
              role: '$role'
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),
      
      // Active SOS alerts
      SOSAlert.countDocuments({ status: 'active' })
    ]);

    res.json({
      success: true,
      stats: {
        totalColleges,
        totalAdmins,
        totalUsers,
        totalStudents,
        totalTeachers,
        activeToday,
        activeSOS,
        monthlyGrowth: formatMonthlyGrowth(monthlyGrowth)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};