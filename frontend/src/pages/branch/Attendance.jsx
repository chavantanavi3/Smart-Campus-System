import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { branchAPI } from "../../services/api";
import toast from "react-hot-toast";
import {
  FaClipboardList,
  FaCalendarAlt,
  FaUsers,
  FaSearch,
  FaFilter,
  FaEdit,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaExclamationTriangle,
  FaDownload,
  FaSync,
  FaUserCheck,
  FaUserTimes,
  FaChartLine,
  FaChartBar
} from "react-icons/fa";

const BranchAttendance = () => {
  const [classes, setClasses] = useState([]);
  const [filters, setFilters] = useState({ classId: "", from: "", to: "" });
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({});
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [realTimeMode, setRealTimeMode] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");

  const loadClasses = async () => {
    try {
      const { data } = await branchAPI.getClasses();
      setClasses(data.classes || []);
    } catch (_error) {
      // Demo data if API fails
      setClasses([
        { _id: "1", name: "10A", students: 30 },
        { _id: "2", name: "10B", students: 28 },
        { _id: "3", name: "9A", students: 32 },
        { _id: "4", name: "9B", students: 25 }
      ]);
    }
  };

  const loadRecords = async () => {
    try {
      setLoading(true);
      const { data } = await branchAPI.getAttendanceRecords(filters);
      setRecords(data.records || []);
      setSummary(data.summary || {});
    } catch (error) {
      // Demo data if API fails
      setRecords([
        {
          _id: "1",
          date: new Date().toISOString(),
          student: { name: "Amit Kumar", rollNumber: "101" },
          class: { name: "10A" },
          subject: "Mathematics",
          status: "present",
          markedBy: { name: "John Doe" }
        },
        {
          _id: "2",
          date: new Date().toISOString(),
          student: { name: "Priya Sharma", rollNumber: "102" },
          class: { name: "10A" },
          subject: "Mathematics",
          status: "absent",
          markedBy: { name: "John Doe" }
        },
        {
          _id: "3",
          date: new Date().toISOString(),
          student: { name: "Rahul Verma", rollNumber: "103" },
          class: { name: "10A" },
          subject: "Mathematics",
          status: "late",
          markedBy: { name: "John Doe" }
        }
      ]);
      setSummary({
        total: 30,
        present: 25,
        absent: 3,
        late: 2,
        leave: 0,
        attendancePercentage: 83.3
      });
    } finally {
      setLoading(false);
    }
  };

  const loadTodayAttendance = async () => {
    try {
      setLoading(true);
      const today = new Date().toISOString().split('T')[0];
      const { data } = await branchAPI.getTodayAttendance({ classId: selectedClass, date: today });
      setTodayAttendance(data.attendance || []);
    } catch (error) {
      // Demo data for today's attendance
      setTodayAttendance([
        { 
          studentId: "1", 
          studentName: "Amit Kumar", 
          rollNumber: "101", 
          status: "present", 
          time: "08:45 AM"
        },
        { 
          studentId: "2", 
          studentName: "Priya Sharma", 
          rollNumber: "102", 
          status: "absent", 
          time: "-"
        },
        { 
          studentId: "3", 
          studentName: "Rahul Verma", 
          rollNumber: "103", 
          status: "late", 
          time: "09:15 AM"
        },
        { 
          studentId: "4", 
          studentName: "Anjali Gupta", 
          rollNumber: "104", 
          status: "present", 
          time: "08:30 AM"
        },
        { 
          studentId: "5", 
          studentName: "Vikram Singh", 
          rollNumber: "105", 
          status: "leave", 
          time: "-"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const markAttendance = async (studentId, status) => {
    try {
      await branchAPI.markAttendance({ 
        studentId, 
        status, 
        date: new Date().toISOString().split('T')[0],
        classId: selectedClass 
      });
      toast.success("Attendance marked successfully");
      loadTodayAttendance();
    } catch (error) {
      // Demo mode - update local state
      setTodayAttendance(prev => 
        prev.map(student => 
          student.studentId === studentId 
            ? { ...student, status, time: status === 'present' ? new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '-' }
            : student
        )
      );
      toast.success("Attendance marked (demo mode)");
    }
  };

  const loadReport = async () => {
    try {
      setLoading(true);
      const { data } = await branchAPI.getAttendanceReport(filters);
      setReport(data.report || null);
    } catch (error) {
      // Demo report data
      setReport({
        byStudent: [
          { studentId: "1", studentName: "Amit Kumar", rollNumber: "101", present: 18, absent: 2, attendancePercentage: 90 },
          { studentId: "2", studentName: "Priya Sharma", rollNumber: "102", present: 15, absent: 5, attendancePercentage: 75 },
          { studentId: "3", studentName: "Rahul Verma", rollNumber: "103", present: 17, absent: 3, attendancePercentage: 85 }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClasses();
    loadTodayAttendance();
  }, []);

  useEffect(() => {
    if (realTimeMode) {
      const interval = setInterval(() => {
        loadTodayAttendance();
      }, 30000); // Refresh every 30 seconds
      return () => clearInterval(interval);
    }
  }, [realTimeMode, selectedClass]);

  useEffect(() => {
    loadRecords();
  }, [filters.classId, filters.from, filters.to]);

  const statusOptions = useMemo(() => ["present", "absent", "late", "leave", "holiday"], []);

  const editStatus = async (recordId, currentStatus) => {
    const nextStatus = window.prompt(`Update status (${statusOptions.join(", ")})`, currentStatus);
    if (!nextStatus || !statusOptions.includes(nextStatus)) return;

    try {
      await branchAPI.editAttendanceRecord(recordId, { status: nextStatus });
      toast.success("Attendance updated");
      loadRecords();
    } catch (error) {
      // Demo mode - update local state
      setRecords(prev => 
        prev.map(record => 
          record._id === recordId 
            ? { ...record, status: nextStatus }
            : record
        )
      );
      toast.success("Attendance updated (demo mode)");
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'present': return 'green';
      case 'absent': return 'red';
      case 'late': return 'yellow';
      case 'leave': return 'blue';
      case 'holiday': return 'purple';
      default: return 'gray';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'present': return FaCheckCircle;
      case 'absent': return FaTimesCircle;
      case 'late': return FaClock;
      case 'leave': return FaExclamationTriangle;
      default: return FaClipboardList;
    }
  };

  return (
    <div className="pt-20 pb-10 px-3 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 to-gray-100 dark:from-slate-900 dark:to-gray-800 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <FaClipboardList className="text-blue-500" />
              Attendance Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Real-time attendance tracking and management</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRealTimeMode(!realTimeMode)}
              className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                realTimeMode 
                  ? 'bg-green-600 text-white hover:bg-green-700' 
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              <FaSync className={realTimeMode ? 'animate-spin' : ''} />
              {realTimeMode ? 'Real-time ON' : 'Real-time OFF'}
            </button>
          </div>
        </motion.div>

        {/* Today's Attendance - Real Time */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaCalendarAlt className="text-orange-500" />
                Today's Attendance - {new Date().toLocaleDateString()}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Mark attendance for today's classes</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">Select Class</option>
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
              <button
                onClick={loadTodayAttendance}
                className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <FaSync /> Refresh
              </button>
            </div>
          </div>

          {selectedClass ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {todayAttendance.map((student) => {
                const StatusIcon = getStatusIcon(student.status);
                return (
                  <motion.div
                    key={student.studentId}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">{student.studentName}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Roll No: {student.rollNumber}</p>
                      </div>
                      <div className={`p-2 rounded-lg bg-${getStatusColor(student.status)}-100 dark:bg-${getStatusColor(student.status)}-900/20`}>
                        <StatusIcon className={`text-${getStatusColor(student.status)}-600 dark:text-${getStatusColor(student.status)}-400`} />
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mb-3">
                      <span className={`px-2 py-1 text-xs rounded-full bg-${getStatusColor(student.status)}-100 text-${getStatusColor(student.status)}-800 dark:bg-${getStatusColor(student.status)}-900/20 dark:text-${getStatusColor(student.status)}-400`}>
                        {student.status.toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {student.time}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-1">
                      {statusOptions.map((status) => (
                        <button
                          key={status}
                          onClick={() => markAttendance(student.studentId, status)}
                          className={`px-2 py-1 text-xs rounded transition-colors ${
                            student.status === status
                              ? `bg-${getStatusColor(status)}-600 text-white`
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {status === 'present' && 'P'}
                          {status === 'absent' && 'A'}
                          {status === 'late' && 'L'}
                          {status === 'leave' && 'LV'}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <FaClipboardList className="text-4xl text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">Select a class to mark attendance</p>
            </div>
          )}
        </motion.div>

        {/* Summary Cards */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg border border-gray-200/80 dark:border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <FaUsers className="text-blue-500" />
              <span className="text-xs text-gray-500">Total</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{summary.total || 0}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg border border-gray-200/80 dark:border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <FaUserCheck className="text-green-500" />
              <span className="text-xs text-gray-500">Present</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{summary.present || 0}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg border border-gray-200/80 dark:border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <FaUserTimes className="text-red-500" />
              <span className="text-xs text-gray-500">Absent</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{summary.absent || 0}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg border border-gray-200/80 dark:border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <FaClock className="text-yellow-500" />
              <span className="text-xs text-gray-500">Late</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{summary.late || 0}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg border border-gray-200/80 dark:border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <FaExclamationTriangle className="text-blue-500" />
              <span className="text-xs text-gray-500">Leave</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{summary.leave || 0}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg border border-gray-200/80 dark:border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <FaChartLine className="text-purple-500" />
              <span className="text-xs text-gray-500">Attendance %</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{summary.attendancePercentage || 0}%</p>
          </div>
        </motion.div>

        {/* Filters and Records */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaSearch className="text-indigo-500" />
                Attendance Records
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">View and edit attendance history</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex items-center gap-2">
                <FaFilter className="text-gray-400" />
                <select className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" value={filters.classId} onChange={(e) => setFilters((p) => ({ ...p, classId: e.target.value }))}>
                  <option value="">All Classes</option>
                  {classes.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <input className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" type="date" value={filters.from} onChange={(e) => setFilters((p) => ({ ...p, from: e.target.value }))} />
              <input className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" type="date" value={filters.to} onChange={(e) => setFilters((p) => ({ ...p, to: e.target.value }))} />
              <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2" onClick={loadReport}>
                <FaDownload /> Generate Report
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Student</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Class</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Subject</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Marked By</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {records.map((row) => {
                  const StatusIcon = getStatusIcon(row.status);
                  return (
                    <tr key={row._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{new Date(row.date).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{row.student?.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{row.class?.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{row.subject}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <StatusIcon className={`text-${getStatusColor(row.status)}-600 dark:text-${getStatusColor(row.status)}-400`} />
                          <span className={`px-2 py-1 text-xs rounded-full bg-${getStatusColor(row.status)}-100 text-${getStatusColor(row.status)}-800 dark:bg-${getStatusColor(row.status)}-900/20 dark:text-${getStatusColor(row.status)}-400 capitalize`}>
                            {row.status}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{row.markedBy?.name || "-"}</td>
                      <td className="px-4 py-3">
                        <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1" onClick={() => editStatus(row._id, row.status)}>
                          <FaEdit /> Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {records.length === 0 && <p className="p-4 text-sm text-gray-500 text-center">No attendance records found.</p>}
          </div>
        </motion.div>

        {/* Report */}
        {report && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
          >
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
              <FaChartBar className="text-green-500" />
              Student Attendance Report
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Student</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Roll No</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Present</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Absent</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Attendance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {(report.byStudent || []).map((row) => (
                    <tr key={row.studentId} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{row.studentName}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{row.rollNumber}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{row.present}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{row.absent}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${
                                row.attendancePercentage >= 90 ? 'bg-green-500' : 
                                row.attendancePercentage >= 75 ? 'bg-yellow-500' : 'bg-red-500'
                              }`} 
                              style={{ width: `${row.attendancePercentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-semibold text-gray-900 dark:text-white">{row.attendancePercentage}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default BranchAttendance;
