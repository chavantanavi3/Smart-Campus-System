import { useEffect, useState } from "react";
import { branchAPI } from "../../services/api";
import toast from "react-hot-toast";

const initialForm = { name: "", code: "", credits: "" };

const BranchSubjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [linkMap, setLinkMap] = useState({});

  const load = async () => {
    try {
      const [subRes, classRes, teacherRes] = await Promise.all([
        branchAPI.getSubjects(),
        branchAPI.getClasses(),
        branchAPI.getUsers({ role: "teacher" }),
      ]);
      setSubjects(subRes.data.subjects || []);
      setClasses(classRes.data.classes || []);
      setTeachers(teacherRes.data.users || []);
    } catch (_error) {
      toast.error("Failed to load subject data");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createSubject = async (e) => {
    e.preventDefault();
    try {
      await branchAPI.createSubject(form);
      toast.success("Subject created");
      setForm(initialForm);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create subject");
    }
  };

  const updateSubject = async (subject) => {
    const name = window.prompt("Subject name", subject.name);
    if (!name) return;
    const code = window.prompt("Subject code", subject.code);
    if (!code) return;
    const credits = window.prompt("Credits", subject.credits ?? 0);
    try {
      await branchAPI.updateSubject(subject._id, { name, code, credits });
      toast.success("Subject updated");
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update subject");
    }
  };

  const deleteSubject = async (subjectId) => {
    if (!window.confirm("Delete this subject?")) return;
    try {
      await branchAPI.deleteSubject(subjectId);
      toast.success("Subject deleted");
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete subject");
    }
  };

  const linkSubject = async (subjectId) => {
    const link = linkMap[subjectId] || {};
    if (!link.classId) {
      toast.error("Select class");
      return;
    }
    try {
      await branchAPI.linkSubjectToClassAndTeacher(subjectId, {
        classId: link.classId,
        teacherId: link.teacherId || undefined,
      });
      toast.success("Subject linked");
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Link failed");
    }
  };

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Subject Management</h1>
          <p className="text-sm text-gray-500 mt-1">Add, update, delete subjects and link subject with class + teacher.</p>
          <form className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-3" onSubmit={createSubject}>
            <input className="input-field" placeholder="Subject name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
            <input className="input-field" placeholder="Code" value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))} required />
            <input className="input-field" type="number" min="0" placeholder="Credits" value={form.credits} onChange={(e) => setForm((p) => ({ ...p, credits: e.target.value }))} />
            <button className="btn-primary" type="submit">Add Subject</button>
          </form>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="table-header">Subject</th>
                <th className="table-header">Code</th>
                <th className="table-header">Credits</th>
                <th className="table-header">Link With Class/Teacher</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {subjects.map((s) => (
                <tr key={s._id}>
                  <td className="table-cell">{s.name}</td>
                  <td className="table-cell">{s.code}</td>
                  <td className="table-cell">{s.credits || 0}</td>
                  <td className="table-cell">
                    <div className="flex flex-wrap gap-2">
                      <select
                        className="input-field min-w-40"
                        value={linkMap[s._id]?.classId || ""}
                        onChange={(e) => setLinkMap((p) => ({ ...p, [s._id]: { ...(p[s._id] || {}), classId: e.target.value } }))}
                      >
                        <option value="">Select class</option>
                        {classes.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <select
                        className="input-field min-w-40"
                        value={linkMap[s._id]?.teacherId || ""}
                        onChange={(e) => setLinkMap((p) => ({ ...p, [s._id]: { ...(p[s._id] || {}), teacherId: e.target.value } }))}
                      >
                        <option value="">Teacher (optional)</option>
                        {teachers.map((t) => (
                          <option key={t._id} value={t._id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                      <button className="btn-primary" onClick={() => linkSubject(s._id)}>Link</button>
                    </div>
                  </td>
                  <td className="table-cell">
                    <div className="flex gap-2">
                      <button className="btn-secondary" onClick={() => updateSubject(s)}>Update</button>
                      <button className="px-3 py-2 rounded-lg bg-red-100 text-red-700" onClick={() => deleteSubject(s._id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {subjects.length === 0 && <p className="p-4 text-sm text-gray-500">No subjects found.</p>}
        </div>
      </div>
    </div>
  );
};

export default BranchSubjects;
