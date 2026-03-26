import { useEffect, useMemo, useState } from "react";
import { branchAPI } from "../../services/api";
import toast from "react-hot-toast";

const initialClassForm = {
  name: "",
  semester: "",
  section: "",
  academicYear: String(new Date().getFullYear()),
};

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const BranchClasses = () => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [classForm, setClassForm] = useState(initialClassForm);
  const [scheduleDraft, setScheduleDraft] = useState({});
  const [selectedStudents, setSelectedStudents] = useState({});

  const teacherOptions = useMemo(
    () => teachers.map((item) => ({ value: item._id, label: `${item.name}${item.employeeId ? ` (${item.employeeId})` : ""}` })),
    [teachers],
  );

  const loadAll = async () => {
    try {
      const [classesRes, studentRes, teacherRes] = await Promise.all([
        branchAPI.getClasses(),
        branchAPI.getUsers({ role: "student" }),
        branchAPI.getUsers({ role: "teacher" }),
      ]);
      setClasses(classesRes.data.classes || []);
      setStudents(studentRes.data.users || []);
      setTeachers(teacherRes.data.users || []);
    } catch (_error) {
      toast.error("Failed to load class data");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const createClass = async (e) => {
    e.preventDefault();
    try {
      await branchAPI.createClass(classForm);
      toast.success("Class created");
      setClassForm(initialClassForm);
      loadAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create class");
    }
  };

  const updateClass = async (classId, updates) => {
    try {
      await branchAPI.updateClass(classId, updates);
      toast.success("Class updated");
      loadAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update class");
    }
  };

  const deleteClass = async (classId) => {
    if (!window.confirm("Delete this class?")) return;
    try {
      await branchAPI.deleteClass(classId);
      toast.success("Class deleted");
      loadAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete class");
    }
  };

  const addStudents = async (classId) => {
    const selected = selectedStudents[classId] || [];
    if (!selected.length) {
      toast.error("Select students first");
      return;
    }
    try {
      await branchAPI.addStudentsToClass(classId, { studentIds: selected });
      toast.success("Students added");
      setSelectedStudents((prev) => ({ ...prev, [classId]: [] }));
      loadAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add students");
    }
  };

  const removeStudent = async (classId, studentId) => {
    try {
      await branchAPI.removeStudentFromClass(classId, studentId);
      toast.success("Student removed");
      loadAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to remove student");
    }
  };

  const addScheduleEntry = async (cls) => {
    const draft = scheduleDraft[cls._id] || {};
    if (!draft.day || !draft.startTime || !draft.endTime || !draft.subject) {
      toast.error("day, time and subject required");
      return;
    }

    const nextTimetable = [...(cls.timetable || []), draft];
    await updateClass(cls._id, { timetable: nextTimetable });
    setScheduleDraft((prev) => ({ ...prev, [cls._id]: {} }));
  };

  const removeScheduleEntry = async (cls, index) => {
    const nextTimetable = (cls.timetable || []).filter((_, i) => i !== index);
    await updateClass(cls._id, { timetable: nextTimetable });
  };

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Class Management</h1>
          <p className="text-sm text-gray-500 mt-1">Create/update/delete classes, set schedule and manage students.</p>
          <form className="mt-4 grid grid-cols-1 md:grid-cols-5 gap-3" onSubmit={createClass}>
            <input className="input-field" placeholder="Class name" value={classForm.name} onChange={(e) => setClassForm((p) => ({ ...p, name: e.target.value }))} required />
            <input className="input-field" type="number" min="1" max="8" placeholder="Semester" value={classForm.semester} onChange={(e) => setClassForm((p) => ({ ...p, semester: e.target.value }))} required />
            <input className="input-field" placeholder="Section" value={classForm.section} onChange={(e) => setClassForm((p) => ({ ...p, section: e.target.value }))} />
            <input className="input-field" placeholder="Academic Year" value={classForm.academicYear} onChange={(e) => setClassForm((p) => ({ ...p, academicYear: e.target.value }))} required />
            <button className="btn-primary" type="submit">Create Class</button>
          </form>
        </div>

        {classes.map((cls) => (
          <div key={cls._id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow space-y-4">
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{cls.name}</h2>
                <p className="text-sm text-gray-500">
                  Semester {cls.semester} {cls.section ? `| ${cls.section}` : ""} | AY {cls.academicYear}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  className="btn-secondary"
                  onClick={() => {
                    const nextName = window.prompt("Class name", cls.name);
                    if (!nextName) return;
                    updateClass(cls._id, { name: nextName });
                  }}
                >
                  Update
                </button>
                <button className="px-4 py-2 rounded-lg bg-red-100 text-red-700" onClick={() => deleteClass(cls._id)}>
                  Delete
                </button>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Students in class ({cls.students?.length || 0})</p>
              <div className="flex flex-wrap gap-2 mb-2">
                {(cls.students || []).map((s) => (
                  <button
                    key={s._id}
                    className="px-2 py-1 text-xs rounded bg-gray-100 dark:bg-gray-700"
                    onClick={() => removeStudent(cls._id, s._id)}
                    title="Click to remove"
                  >
                    {s.name} x
                  </button>
                ))}
                {!cls.students?.length && <p className="text-sm text-gray-500">No students assigned.</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  multiple
                  className="input-field min-h-28 min-w-72"
                  value={selectedStudents[cls._id] || []}
                  onChange={(e) =>
                    setSelectedStudents((prev) => ({
                      ...prev,
                      [cls._id]: Array.from(e.target.selectedOptions).map((opt) => opt.value),
                    }))
                  }
                >
                  {students.map((student) => (
                    <option key={student._id} value={student._id}>
                      {student.name} ({student.rollNumber || student.enrollmentNumber || "N/A"})
                    </option>
                  ))}
                </select>
                <button className="btn-primary" onClick={() => addStudents(cls._id)}>
                  Add Students
                </button>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Class Schedule</p>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="table-header">Day</th>
                      <th className="table-header">Time</th>
                      <th className="table-header">Subject</th>
                      <th className="table-header">Room</th>
                      <th className="table-header">Teacher</th>
                      <th className="table-header">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {(cls.timetable || []).map((row, index) => (
                      <tr key={`${row.day}-${row.startTime}-${index}`}>
                        <td className="table-cell">{row.day}</td>
                        <td className="table-cell">{row.startTime} - {row.endTime}</td>
                        <td className="table-cell">{row.subject}</td>
                        <td className="table-cell">{row.room || "-"}</td>
                        <td className="table-cell">{teachers.find((t) => t._id === row.teacher)?.name || "-"}</td>
                        <td className="table-cell">
                          <button className="text-red-600" onClick={() => removeScheduleEntry(cls, index)}>Remove</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-6 gap-2 mt-3">
                <select className="input-field" value={scheduleDraft[cls._id]?.day || ""} onChange={(e) => setScheduleDraft((p) => ({ ...p, [cls._id]: { ...(p[cls._id] || {}), day: e.target.value } }))}>
                  <option value="">Day</option>
                  {days.map((day) => <option key={day} value={day}>{day}</option>)}
                </select>
                <input className="input-field" type="time" value={scheduleDraft[cls._id]?.startTime || ""} onChange={(e) => setScheduleDraft((p) => ({ ...p, [cls._id]: { ...(p[cls._id] || {}), startTime: e.target.value } }))} />
                <input className="input-field" type="time" value={scheduleDraft[cls._id]?.endTime || ""} onChange={(e) => setScheduleDraft((p) => ({ ...p, [cls._id]: { ...(p[cls._id] || {}), endTime: e.target.value } }))} />
                <input className="input-field" placeholder="Subject" value={scheduleDraft[cls._id]?.subject || ""} onChange={(e) => setScheduleDraft((p) => ({ ...p, [cls._id]: { ...(p[cls._id] || {}), subject: e.target.value } }))} />
                <input className="input-field" placeholder="Room" value={scheduleDraft[cls._id]?.room || ""} onChange={(e) => setScheduleDraft((p) => ({ ...p, [cls._id]: { ...(p[cls._id] || {}), room: e.target.value } }))} />
                <select className="input-field" value={scheduleDraft[cls._id]?.teacher || ""} onChange={(e) => setScheduleDraft((p) => ({ ...p, [cls._id]: { ...(p[cls._id] || {}), teacher: e.target.value } }))}>
                  <option value="">Teacher (optional)</option>
                  {teacherOptions.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <button className="btn-primary mt-2" onClick={() => addScheduleEntry(cls)}>Add Schedule Row</button>
            </div>
          </div>
        ))}

        {classes.length === 0 && <p className="text-gray-500">No classes found.</p>}
      </div>
    </div>
  );
};

export default BranchClasses;
