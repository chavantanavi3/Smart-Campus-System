import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  FaCheckCircle,
  FaClock,
  FaSave,
  FaTimesCircle,
  FaUserGraduate,
} from "react-icons/fa";
import { teacherAPI } from "../../services/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";

const statusOptions = ["present", "absent", "late"];

const TeacherAttendance = () => {
  const [searchParams] = useSearchParams();
  const initialClassId = searchParams.get("class") || "";

  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(initialClassId);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadingRecords, setLoadingRecords] = useState(false);

  const selectedClassDetails = useMemo(
    () => classes.find((item) => item._id === selectedClass),
    [classes, selectedClass]
  );

  const subjectList = useMemo(() => {
    if (!selectedClassDetails) return [];
    const fromMySubjects = (selectedClassDetails.mySubjects || []).map((s) => s.name).filter(Boolean);
    return Array.from(new Set(fromMySubjects));
  }, [selectedClassDetails]);

  useEffect(() => {
    const init = async () => {
      try {
        const { data } = await teacherAPI.getClasses();
        const rows = data.classes || [];
        setClasses(rows);
        if (!selectedClass && rows.length) {
          setSelectedClass(rows[0]._id);
        }
      } catch (_error) {
        toast.error("Failed to load classes");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (!subjectList.length) {
      setSelectedSubject("");
      return;
    }
    if (!selectedSubject || !subjectList.includes(selectedSubject)) {
      setSelectedSubject(subjectList[0]);
    }
  }, [subjectList, selectedSubject]);

  useEffect(() => {
    if (!selectedClass || !selectedSubject) {
      setStudents([]);
      setAttendance({});
      return;
    }
    loadClassAttendance();
  }, [selectedClass, selectedSubject, selectedDate]);

  const loadClassAttendance = async () => {
    try {
      setLoadingRecords(true);
      const date = selectedDate.toISOString().slice(0, 10);
      const { data } = await teacherAPI.getClassAttendance(selectedClass, {
        subject: selectedSubject,
        date,
      });

      const studentRows = data.students || [];
      setStudents(studentRows);

      const dayRow = data.attendance?.[date];
      const existing = {};

      studentRows.forEach((student) => {
        existing[student._id] = "present";
      });

      if (dayRow?.records?.length) {
        dayRow.records.forEach((record) => {
          if (record.student?._id) {
            existing[record.student._id] = record.status;
          }
        });
      }
      setAttendance(existing);
    } catch (_error) {
      toast.error("Failed to load attendance records");
    } finally {
      setLoadingRecords(false);
    }
  };

  const updateStatus = (studentId, status) => {
    setAttendance((prev) => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status) => {
    const next = {};
    students.forEach((student) => {
      next[student._id] = status;
    });
    setAttendance(next);
  };

  const submitAttendance = async () => {
    if (!selectedClass || !selectedSubject || !students.length) {
      toast.error("Please select class and subject");
      return;
    }
    const payload = students.map((student) => ({
      studentId: student._id,
      status: attendance[student._id] || "present",
    }));

    try {
      setSaving(true);
      await teacherAPI.markAttendance({
        classId: selectedClass,
        subject: selectedSubject,
        date: selectedDate.toISOString().slice(0, 10),
        attendance: payload,
      });
      toast.success("Attendance saved");
      await loadClassAttendance();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save attendance");
    } finally {
      setSaving(false);
    }
  };

  const counts = Object.values(attendance).reduce(
    (acc, status) => {
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    },
    { present: 0, absent: 0, late: 0 }
  );

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Mark Attendance</h1>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg mb-8">
          <div className="grid md:grid-cols-4 gap-4">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="input-field"
            >
              <option value="">Select Class</option>
              {classes.map((cls) => (
                <option key={cls._id} value={cls._id}>
                  {cls.name} | {cls.branch} Sem {cls.semester}
                </option>
              ))}
            </select>

            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="input-field"
              disabled={!selectedClass}
            >
              <option value="">Select Subject</option>
              {subjectList.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>

            <DatePicker
              selected={selectedDate}
              onChange={(date) => setSelectedDate(date || new Date())}
              className="input-field"
              maxDate={new Date()}
            />

            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setSelectedDate(new Date());
                loadClassAttendance();
              }}
            >
              Refresh
            </button>
          </div>
        </div>

        {loadingRecords ? (
          <LoadingSpinner fullScreen={false} />
        ) : students.length ? (
          <>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg mb-6">
              <div className="flex flex-wrap gap-8">
                <Stat title="Present" value={counts.present} tone="text-green-600" />
                <Stat title="Absent" value={counts.absent} tone="text-red-600" />
                <Stat title="Late" value={counts.late} tone="text-yellow-600" />
              </div>
              <div className="mt-4 flex gap-3">
                <button onClick={() => markAll("present")} className="btn-secondary">
                  Mark All Present
                </button>
                <button
                  onClick={() => markAll("absent")}
                  className="px-4 py-2 rounded-lg bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                >
                  Mark All Absent
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-100 dark:bg-gray-700">
                  <tr>
                    <th className="p-4 text-left">Student</th>
                    <th className="p-4 text-left">Roll No</th>
                    <th className="p-4 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student._id} className="border-t border-gray-200 dark:border-gray-700">
                      <td className="p-4 flex items-center gap-2">
                        <FaUserGraduate />
                        {student.name}
                      </td>
                      <td className="p-4">{student.rollNumber || "-"}</td>
                      <td className="p-4 flex gap-3">
                        {statusOptions.map((status) => (
                          <button
                            key={status}
                            onClick={() => updateStatus(student._id, status)}
                            className={`p-2 rounded ${
                              attendance[student._id] === status ? "bg-gray-200 dark:bg-gray-600" : ""
                            }`}
                            title={status}
                          >
                            {status === "present" ? (
                              <FaCheckCircle className="text-green-600" />
                            ) : status === "absent" ? (
                              <FaTimesCircle className="text-red-600" />
                            ) : (
                              <FaClock className="text-yellow-600" />
                            )}
                          </button>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="p-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={submitAttendance}
                  disabled={saving}
                  className="w-full btn-primary flex justify-center items-center gap-2"
                >
                  <FaSave />
                  <span>{saving ? "Saving..." : "Save Attendance"}</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Select class and subject to view students.
          </p>
        )}
      </div>
    </div>
  );
};

const Stat = ({ title, value, tone }) => (
  <div>
    <p className={`font-bold text-xl ${tone}`}>{value}</p>
    <span className="text-sm text-gray-600 dark:text-gray-300">{title}</span>
  </div>
);

export default TeacherAttendance;
