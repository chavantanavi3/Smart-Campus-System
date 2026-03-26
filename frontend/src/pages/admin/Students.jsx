import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  FaUserGraduate,
  FaSearch,
  FaFilter,
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaDownload,
  FaEnvelope,
  FaPhone,
} from "react-icons/fa";
import { adminAPI } from "../../services/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import toast from "react-hot-toast";
import { branches } from "../../data/branches";

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [classes, setClasses] = useState([]);
  const [filters, setFilters] = useState({
    branch: "",
    semester: "",
    search: "",
  });
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    branch: "",
    classId: "",
    semester: "",
    rollNumber: "",
    phone: "",
    address: "",
  });

  useEffect(() => {
    fetchStudents();
  }, [filters]);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getStudents(filters);
      setStudents(data.students);
    } catch (error) {
      toast.error("Failed to fetch students");
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const { data } = await adminAPI.getClasses({ limit: 500 });
      setClasses(data.classes || []);
    } catch {
      setClasses([]);
    }
  };

  const branchOptions = Array.from(new Set(classes.map((cls) => cls.branch))).sort();
  const classOptions = classes.filter((cls) =>
    formData.branch ? cls.branch === formData.branch : true
  );

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "branch") {
      setFormData({
        ...formData,
        branch: value,
        classId: "",
      });
      return;
    }

    if (name === "classId") {
      const selected = classes.find((cls) => cls._id === value);
      setFormData({
        ...formData,
        classId: value,
        semester: selected?.semester ? String(selected.semester) : formData.semester,
      });
      return;
    }

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingStudent) {
        await adminAPI.updateStudent(editingStudent._id, formData);
        toast.success("Student updated successfully");
      } else {
        await adminAPI.createStudent(formData);
        toast.success("Student added successfully");
      }
      setShowModal(false);
      setEditingStudent(null);
      setFormData({
        name: "",
        email: "",
        password: "",
        branch: "",
        classId: "",
        semester: "",
        rollNumber: "",
        phone: "",
        address: "",
      });
      fetchStudents();
    } catch (error) {
      toast.error(error.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      email: student.email,
      password: "",
      branch: student.branch,
      classId: student.classId?._id || "",
      semester: student.semester,
      rollNumber: student.rollNumber,
      phone: student.phone || "",
      address: student.address || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      try {
        console.log("Attempting to delete student with ID:", id);
        const response = await adminAPI.deleteStudent(id);
        console.log("Delete response:", response);
        toast.success("Student deleted successfully");
        fetchStudents();
      } catch (error) {
        console.error("Delete error:", error);
        console.error("Error response:", error.response);
        toast.error(error.response?.data?.message || "Failed to delete student");
      }
    }
  };

  const handleExport = () => {
    const csv = [
      [
        "Name",
        "Email",
        "Roll Number",
        "Branch",
        "Class",
        "Semester",
        "Phone",
      ],
      ...students.map((s) => [
        s.name,
        s.email,
        s.rollNumber,
        s.branch,
        s.classId?.name || "",
        s.semester,
        s.phone,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `students_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Student Management
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Manage all students, add new ones, or update existing records
              </p>
            </div>
            <div className="mt-4 md:mt-0 flex space-x-3">
              <button
                onClick={handleExport}
                className="btn-secondary flex items-center space-x-2"
              >
                <FaDownload />
                <span>Export</span>
              </button>
              <button
                onClick={() => {
                  setEditingStudent(null);
                  setFormData({
                    name: "",
                    email: "",
                    password: "",
                    branch: "",
                    classId: "",
                    semester: "",
                    rollNumber: "",
                    phone: "",
                    address: "",
                  });
                  setShowModal(true);
                }}
                className="btn-primary flex items-center space-x-2"
              >
                <FaPlus />
                <span>Add Student</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                name="search"
                placeholder="Search students..."
                value={filters.search}
                onChange={handleFilterChange}
                className="input-field pl-10"
              />
            </div>
            <select
              name="branch"
              value={filters.branch}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Branches</option>
              {branches.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
            <select
              name="semester"
              value={filters.semester}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>
            <button
              onClick={() =>
                setFilters({ branch: "", semester: "", search: "" })
              }
              className="btn-secondary flex items-center justify-center space-x-2"
            >
              <FaFilter />
              <span>Clear Filters</span>
            </button>
          </div>
        </motion.div>

        {/* Students Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
        >
          {loading ? (
            <div className="py-20">
              <LoadingSpinner />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="table-header">Student</th>
                    <th className="table-header">Roll No</th>
                    <th className="table-header">Branch</th>
                    <th className="table-header">Class</th>
                    <th className="table-header">Semester</th>
                    <th className="table-header">Contact</th>
                    <th className="table-header">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {students.map((student, index) => (
                    <tr
                      key={student._id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <td className="table-cell">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                            {student.profilePhoto ? (
                              <img
                                src={student.profilePhoto}
                                alt={student.name}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <FaUserGraduate className="text-primary-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{student.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {student.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">{student.rollNumber}</td>
                      <td className="table-cell">{student.branch}</td>
                      <td className="table-cell">{student.classId?.name || "N/A"}</td>
                      <td className="table-cell">Sem {student.semester}</td>
                      <td className="table-cell">
                        <div className="flex space-x-2">
                          <a
                            href={`mailto:${student.email}`}
                            className="text-primary-600 hover:text-primary-700"
                          >
                            <FaEnvelope />
                          </a>
                          {student.phone && (
                            <a
                              href={`tel:${student.phone}`}
                              className="text-primary-600 hover:text-primary-700"
                            >
                              <FaPhone />
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(student)}
                            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => handleDelete(student._id)}
                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          >
                            <FaTrash />
                          </button>
                          <Link
                            to={`/admin/students/${student._id}`}
                            className="p-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                          >
                            <FaEye />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {students.length === 0 && (
                <div className="text-center py-12">
                  <FaUserGraduate className="text-6xl text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No students found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Try adjusting your filters or add a new student
                  </p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {editingStudent ? "Edit Student" : "Add New Student"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                {!editingStudent && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Password *
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="input-field"
                      required={!editingStudent}
                      placeholder="Leave blank to keep current"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Branch *
                  </label>
                  <select
                    name="branch"
                    value={formData.branch}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    <option value="">Select Branch</option>
                    {branchOptions.map((branch) => (
                      <option key={branch} value={branch}>
                        {branch}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Class *
                  </label>
                  <select
                    name="classId"
                    value={formData.classId}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    <option value="">Select Class</option>
                    {classOptions.map((cls) => (
                      <option key={cls._id} value={cls._id}>
                        {cls.name} (Sem {cls.semester}
                        {cls.section ? ` - ${cls.section}` : ""})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Semester *
                  </label>
                  <select
                    name="semester"
                    value={formData.semester}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    <option value="">Select Semester</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Roll Number *
                  </label>
                  <input
                    type="text"
                    name="rollNumber"
                    value={formData.rollNumber}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="input-field"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Address
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    rows="2"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingStudent ? "Update Student" : "Add Student"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminStudents;
