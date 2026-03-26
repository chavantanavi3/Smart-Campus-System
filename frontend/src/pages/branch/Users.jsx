import { useEffect, useState } from "react";
import { branchAPI } from "../../services/api";
import toast from "react-hot-toast";

const roleTitle = {
  teacher: "Teachers",
  student: "Students",
  parent: "Parents",
};

const BranchUsers = ({ role }) => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [assignmentMap, setAssignmentMap] = useState({});

  const load = async (s = "") => {
    try {
      const res = await branchAPI.getUsers({ role, search: s });
      setUsers(res.data.users || []);
    } catch (error) {
      toast.error(`Failed to load ${roleTitle[role].toLowerCase()}`);
    }
  };

  const loadMeta = async () => {
    try {
      const [classesRes, subjectsRes] = await Promise.all([branchAPI.getClasses(), branchAPI.getSubjects()]);
      setClasses(classesRes.data.classes || []);
      setSubjects(subjectsRes.data.subjects || []);
    } catch (_error) {
      setClasses([]);
      setSubjects([]);
    }
  };

  useEffect(() => {
    load();
    if (role === "teacher" || role === "student") {
      loadMeta();
    }
  }, [role]);

  const setAssignmentField = (userId, key, value) => {
    setAssignmentMap((prev) => ({ ...prev, [userId]: { ...(prev[userId] || {}), [key]: value } }));
  };

  const assignTeacher = async (teacherId) => {
    const payload = assignmentMap[teacherId] || {};
    if (!payload.classId) {
      toast.error("Please select class");
      return;
    }

    try {
      await branchAPI.assignTeacherToClassOrSubject(teacherId, {
        classId: payload.classId,
        subjectId: payload.subjectId || undefined,
        makeClassTeacher: Boolean(payload.makeClassTeacher),
      });
      toast.success("Teacher assignment updated");
      load(search);
    } catch (error) {
      toast.error(error.response?.data?.message || "Assignment failed");
    }
  };

  const assignStudent = async (studentId) => {
    const payload = assignmentMap[studentId] || {};
    if (!payload.classId) {
      toast.error("Please select class");
      return;
    }

    try {
      await branchAPI.assignStudentToClass(studentId, { classId: payload.classId });
      toast.success("Student assigned to class");
      load(search);
    } catch (error) {
      toast.error(error.response?.data?.message || "Assignment failed");
    }
  };

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{roleTitle[role]}</h1>
        <div className="mt-4">
          <input
            className="input-field max-w-md"
            placeholder={`Search ${roleTitle[role]}`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load(search)}
          />
        </div>
        <div className="mt-6 bg-white dark:bg-gray-800 rounded-xl shadow overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="table-header">Name</th>
                <th className="table-header">Email</th>
                <th className="table-header">Phone</th>
                <th className="table-header">Status</th>
                {(role === "teacher" || role === "student") && <th className="table-header">Assign</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="table-cell">{u.name}</td>
                  <td className="table-cell">{u.email}</td>
                  <td className="table-cell">{u.phone || "-"}</td>
                  <td className="table-cell">{u.status}</td>
                  {(role === "teacher" || role === "student") && (
                    <td className="table-cell">
                      <div className="flex flex-wrap gap-2 items-center">
                        <select
                          className="input-field min-w-40"
                          value={assignmentMap[u._id]?.classId || u.classId?._id || ""}
                          onChange={(e) => setAssignmentField(u._id, "classId", e.target.value)}
                        >
                          <option value="">Select class</option>
                          {classes.map((c) => (
                            <option key={c._id} value={c._id}>
                              {c.name}
                            </option>
                          ))}
                        </select>

                        {role === "teacher" && (
                          <>
                            <select
                              className="input-field min-w-40"
                              value={assignmentMap[u._id]?.subjectId || ""}
                              onChange={(e) => setAssignmentField(u._id, "subjectId", e.target.value)}
                            >
                              <option value="">Class Teacher</option>
                              {subjects.map((s) => (
                                <option key={s._id} value={s._id}>
                                  {s.name} ({s.code})
                                </option>
                              ))}
                            </select>
                            <button className="btn-primary" onClick={() => assignTeacher(u._id)}>
                              Save
                            </button>
                          </>
                        )}

                        {role === "student" && (
                          <button className="btn-primary" onClick={() => assignStudent(u._id)}>
                            Save
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && <p className="p-6 text-gray-500">No records found.</p>}
        </div>
      </div>
    </div>
  );
};

export default BranchUsers;
