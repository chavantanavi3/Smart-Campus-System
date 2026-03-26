import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { teacherAPI } from "../../services/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";

const TeacherComplaints = () => {
  const [loading, setLoading] = useState(true);
  const [complaints, setComplaints] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const loadComplaints = async () => {
    try {
      const { data } = await teacherAPI.getComplaints(
        statusFilter ? { status: statusFilter } : undefined
      );
      setComplaints(data.complaints || []);
    } catch (_error) {
      toast.error("Failed to load complaints");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, [statusFilter]);

  const updateStatus = async (id, status) => {
    const actionNote = window.prompt("Add action note (optional):", "");
    try {
      setUpdatingId(id);
      await teacherAPI.updateComplaintStatus(id, { status, actionNote: actionNote || "" });
      toast.success("Complaint updated");
      await loadComplaints();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update complaint");
    } finally {
      setUpdatingId("");
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Student Complaints</h1>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field max-w-48"
          >
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="space-y-4">
          {complaints.length ? (
            complaints.map((item) => (
              <div key={item._id} className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{item.subject}</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      {item.student?.name} ({item.student?.rollNumber || "N/A"}) | {item.branch}
                    </p>
                  </div>
                  <span className="text-xs uppercase px-2 py-1 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
                    {item.status.replace("_", " ")}
                  </span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 mt-3">{item.description}</p>
                {item.actionNote ? (
                  <p className="text-xs mt-2 text-primary-700 dark:text-primary-300">
                    Latest action: {item.actionNote}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-2 mt-4">
                  <button
                    className="btn-secondary"
                    onClick={() => updateStatus(item._id, "in_progress")}
                    disabled={updatingId === item._id}
                  >
                    Mark In Progress
                  </button>
                  <button
                    className="btn-primary"
                    onClick={() => updateStatus(item._id, "resolved")}
                    disabled={updatingId === item._id}
                  >
                    Resolve
                  </button>
                  <button
                    className="px-4 py-2 rounded-lg bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                    onClick={() => updateStatus(item._id, "rejected")}
                    disabled={updatingId === item._id}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">No complaints found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherComplaints;
