import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaClock, FaFileAlt, FaPlus, FaTrash, FaUsers } from "react-icons/fa";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import toast from "react-hot-toast";
import { teacherAPI } from "../../services/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { formatDate, timeAgo } from "../../utils/helpers";

const initialForm = {
  title: "",
  description: "",
  subject: "",
  class: "",
  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  totalMarks: 100,
};

const TeacherAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState(initialForm);

  const loadData = async () => {
    try {
      const [assignmentsRes, classesRes] = await Promise.all([
        teacherAPI.getAssignments(),
        teacherAPI.getClasses(),
      ]);
      setAssignments(assignmentsRes.data.assignments || []);
      setClasses(classesRes.data.classes || []);
    } catch (_error) {
      toast.error("Failed to fetch assignments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedClass = classes.find((item) => item._id === formData.class);
  const availableSubjects = (selectedClass?.mySubjects || []).map((item) => item.name);

  useEffect(() => {
    if (!selectedClass) return;
    if (!availableSubjects.includes(formData.subject)) {
      setFormData((prev) => ({ ...prev, subject: availableSubjects[0] || "" }));
    }
  }, [formData.class]);

  const submitAssignment = async (event) => {
    event.preventDefault();
    if (!formData.title || !formData.description || !formData.class || !formData.subject) {
      toast.error("Please fill all required fields");
      return;
    }
    try {
      await teacherAPI.createAssignment({
        ...formData,
        dueDate: formData.dueDate,
        attachments: [],
      });
      toast.success("Assignment created");
      setShowCreateModal(false);
      setFormData(initialForm);
      await loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create assignment");
    }
  };

  const deleteAssignment = async (id) => {
    if (!window.confirm("Delete this assignment?")) return;
    try {
      await teacherAPI.deleteAssignment(id);
      toast.success("Assignment deleted");
      await loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <FaFileAlt className="text-3xl text-primary-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Assignments</h1>
                <p className="text-gray-600 dark:text-gray-400">Create and manage assignments</p>
              </div>
            </div>
            <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center space-x-2">
              <FaPlus />
              <span>Create Assignment</span>
            </button>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6">
          {assignments.length ? (
            assignments.map((assignment, index) => (
              <motion.div
                key={assignment._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
              >
                <h2 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">{assignment.title}</h2>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-2">
                  {assignment.subject} | {assignment.class?.name}
                </p>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">{assignment.description}</p>
                <div className="flex items-center space-x-2 text-sm mb-3 text-gray-600 dark:text-gray-300">
                  <FaClock />
                  <span>
                    Due: {formatDate(assignment.dueDate)} ({timeAgo(assignment.dueDate)})
                  </span>
                </div>
                <div className="flex justify-between mt-4">
                  <button className="btn-secondary flex items-center space-x-2">
                    <FaUsers />
                    <span>Submissions</span>
                  </button>
                  <button
                    onClick={() => deleteAssignment(assignment._id)}
                    className="bg-red-100 text-red-700 px-3 py-2 rounded-lg dark:bg-red-900/30 dark:text-red-300"
                  >
                    <FaTrash />
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">No assignments found.</p>
          )}
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-xl w-full">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Create Assignment</h2>
            <form onSubmit={submitAssignment} className="space-y-4">
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Title"
                className="input-field"
                required
              />
              <textarea
                name="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Description"
                className="input-field"
                required
              />
              <select
                name="class"
                value={formData.class}
                onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                className="input-field"
                required
              >
                <option value="">Select Class</option>
                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.name} | {cls.branch} Sem {cls.semester}
                  </option>
                ))}
              </select>
              <select
                name="subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="input-field"
                required
                disabled={!formData.class}
              >
                <option value="">Select Subject</option>
                {availableSubjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
              <DatePicker
                selected={formData.dueDate}
                onChange={(date) => setFormData({ ...formData, dueDate: date || new Date() })}
                showTimeSelect
                dateFormat="MMMM d, yyyy h:mm aa"
                className="input-field"
              />
              <input
                type="number"
                name="totalMarks"
                value={formData.totalMarks}
                onChange={(e) => setFormData({ ...formData, totalMarks: e.target.value })}
                className="input-field"
                min="1"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                File attachments are currently not enabled in this form.
              </p>
              <div className="flex justify-end space-x-3">
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherAssignments;
