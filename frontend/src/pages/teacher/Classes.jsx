import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  FaBook,
  FaCalendarAlt,
  FaChartLine,
  FaClipboardList,
  FaEye,
  FaUserGraduate,
  FaUsers,
} from "react-icons/fa";
import toast from "react-hot-toast";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { teacherAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const TeacherClasses = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        console.log("Loading classes...");
        const response = await teacherAPI.getClasses();
        console.log("Classes response:", response);
        
        if (response.data && response.data.classes) {
          setClasses(response.data.classes);
        } else if (response.data) {
          setClasses(response.data);
        } else {
          // Fallback to mock data for demo
          console.log("Using mock data");
          setClasses([
            {
              _id: '1',
              name: 'Computer Science 101',
              branch: 'CS',
              semester: 1,
              section: 'A',
              classTeacher: { _id: user?.id },
              stats: {
                totalStudents: 45,
                pendingAssignments: 3,
                todayAttendance: 42
              },
              mySubjects: [
                { name: 'Data Structures' },
                { name: 'Algorithms' }
              ],
              students: Array(45).fill(null).map((_, i) => ({
                _id: `student-${i}`,
                name: `Student ${i + 1}`
              }))
            },
            {
              _id: '2',
              name: 'Web Development',
              branch: 'CS',
              semester: 3,
              section: 'B',
              classTeacher: { _id: user?.id },
              stats: {
                totalStudents: 38,
                pendingAssignments: 5,
                todayAttendance: 35
              },
              mySubjects: [
                { name: 'React.js' },
                { name: 'Node.js' }
              ],
              students: Array(38).fill(null).map((_, i) => ({
                _id: `student-${i}`,
                name: `Student ${i + 1}`
              }))
            }
          ]);
        }
      } catch (error) {
        console.error("Failed to fetch classes:", error);
        toast.error("Failed to load classes, showing demo data");
        
        // Fallback to mock data for demo
        setClasses([
          {
            _id: '1',
            name: 'Computer Science 101',
            branch: 'CS',
            semester: 1,
            section: 'A',
            classTeacher: { _id: user?.id },
            stats: {
              totalStudents: 45,
              pendingAssignments: 3,
              todayAttendance: 42
            },
            mySubjects: [
              { name: 'Data Structures' },
              { name: 'Algorithms' }
            ],
            students: Array(45).fill(null).map((_, i) => ({
              _id: `student-${i}`,
              name: `Student ${i + 1}`
            }))
          },
          {
            _id: '2',
            name: 'Web Development',
            branch: 'CS',
            semester: 3,
            section: 'B',
            classTeacher: { _id: user?.id },
            stats: {
              totalStudents: 38,
              pendingAssignments: 5,
              todayAttendance: 35
            },
            mySubjects: [
              { name: 'React.js' },
              { name: 'Node.js' }
            ],
            students: Array(38).fill(null).map((_, i) => ({
              _id: `student-${i}`,
              name: `Student ${i + 1}`
            }))
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user?.id]);

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Classes</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">View and manage your assigned classes</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {classes.length ? (
            classes.map((cls, index) => (
              <motion.div
                key={cls._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
                        <FaBook className="text-2xl text-primary-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{cls.name}</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {cls.branch} | Semester {cls.semester}
                          {cls.section ? ` | Section ${cls.section}` : ""}
                        </p>
                      </div>
                    </div>
                    {cls.classTeacher?._id === user?.id && (
                      <span className="px-2 py-1 rounded bg-green-100 text-green-700 text-xs dark:bg-green-900/30 dark:text-green-300">
                        Class Teacher
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <Stat icon={FaUsers} label="Students" value={cls.stats?.totalStudents || 0} />
                    <Stat
                      icon={FaClipboardList}
                      label="Assignments"
                      value={cls.stats?.pendingAssignments || 0}
                    />
                    <Stat icon={FaCalendarAlt} label="Today" value={cls.stats?.todayAttendance || 0} />
                  </div>

                  {cls.mySubjects?.length ? (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Subjects You Teach</p>
                      <div className="flex flex-wrap gap-2">
                        {cls.mySubjects.map((subject, idx) => (
                          <span
                            key={`${subject.name}-${idx}`}
                            className="px-3 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 text-sm rounded-full"
                          >
                            {subject.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <div className="flex space-x-2">
                    <Link
                      to={`/teacher/classes/${cls._id}`}
                      className="flex-1 btn-primary flex items-center justify-center space-x-2"
                    >
                      <FaEye />
                      <span>View Details</span>
                    </Link>
                    <Link
                      to={`/teacher/attendance?class=${cls._id}`}
                      className="flex-1 btn-secondary flex items-center justify-center space-x-2"
                    >
                      <FaChartLine />
                      <span>Attendance</span>
                    </Link>
                  </div>

                  {cls.students?.length ? (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Students ({cls.students.length})
                        </span>
                      </div>
                      <div className="flex -space-x-2 overflow-hidden">
                        {cls.students.slice(0, 5).map((student) => (
                          <div
                            key={student._id}
                            className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 border-2 border-white dark:border-gray-800 flex items-center justify-center"
                            title={student.name}
                          >
                            {student.profilePhoto ? (
                              <img
                                src={student.profilePhoto}
                                alt={student.name}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <FaUserGraduate className="text-primary-600 text-xs" />
                            )}
                          </div>
                        ))}
                        {cls.students.length > 5 && (
                          <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 border-2 border-white dark:border-gray-800 flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-300">
                            +{cls.students.length - 5}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : null}
                </div>
              </motion.div>
            ))
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">No classes assigned yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

const Stat = ({ icon: Icon, label, value }) => (
  <div className="text-center">
    <div className="flex items-center justify-center space-x-1 text-gray-600 dark:text-gray-400 mb-1">
      <Icon />
      <span className="text-xs">{label}</span>
    </div>
    <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
  </div>
);

export default TeacherClasses;
