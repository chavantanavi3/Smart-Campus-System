import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaPaperPlane } from "react-icons/fa";
import { studentAPI } from "../../services/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";

const initialForm = {
  subject: "",
  category: "other",
  description: "",
};

const StudentComplaints = () => {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [complaints, setComplaints] = useState([]);

  const loadComplaints = async () => {
    try {
      const { data } = await studentAPI.getComplaints();
      setComplaints(data.complaints || []);
    } catch (_error) {
      toast.error("Failed to load complaints");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const submitComplaint = async (event) => {
    event.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) {
      toast.error("Subject and description are required");
      return;
    }

    try {
      setSaving(true);
      await studentAPI.createComplaint(form);
      toast.success("Complaint submitted");
      setForm(initialForm);
      await loadComplaints();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit complaint");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Complaints</h1>

        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Submit Complaint</h2>
            <form className="space-y-4" onSubmit={submitComplaint}>
              <input
                type="text"
                name="subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="input-field"
                placeholder="Subject"
                required
              />

              <select
                name="category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                <option value="other">Other</option>
                <option value="academic">Academic</option>
                <option value="attendance">Attendance</option>
                <option value="discipline">Discipline</option>
                <option value="infrastructure">Infrastructure</option>
              </select>

              <textarea
                name="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-field min-h-28"
                placeholder="Describe your issue"
                required
              />

              <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2" disabled={saving}>
                <FaPaperPlane />
                <span>{saving ? "Submitting..." : "Submit Complaint"}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-3 bg-white dark:bg-gray-800 rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">My Complaints</h2>
            <div className="space-y-3">
              {complaints.length ? (
                complaints.map((item) => (
                  <div key={item._id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-gray-900 dark:text-white">{item.subject}</p>
                      <span className="text-xs uppercase px-2 py-1 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
                        {item.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">{item.description}</p>
                    {item.actionNote ? (
                      <p className="text-xs mt-2 text-primary-700 dark:text-primary-300">
                        Action: {item.actionNote}
                      </p>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">No complaints submitted yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentComplaints;
