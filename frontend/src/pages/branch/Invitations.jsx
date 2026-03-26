import { useEffect, useMemo, useState } from "react";
import { branchAPI } from "../../services/api";
import toast from "react-hot-toast";

const initialManual = {
  role: "teacher",
  name: "",
  email: "",
  phone: "",
  employeeId: "",
  qualification: "",
  experience: "",
  specialization: "",
  enrollmentNumber: "",
  semester: "",
  studentEnrollmentNumber: "",
  relationship: "",
  customMessage: "",
};

const BranchInvitations = () => {
  const [manual, setManual] = useState(initialManual);
  const [manualLoading, setManualLoading] = useState(false);
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkRole, setBulkRole] = useState("");
  const [bulkMessage, setBulkMessage] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkResult, setBulkResult] = useState(null);
  const [invitations, setInvitations] = useState([]);
  const [tableLoading, setTableLoading] = useState(false);

  function handleManualChange(e) {
    setManual((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  const roleSpecificFields = useMemo(() => {
    if (manual.role === "teacher") {
      return (
        <>
          <input className="input-field" name="employeeId" placeholder="Employee ID" value={manual.employeeId} onChange={handleManualChange} required />
          <input className="input-field" name="qualification" placeholder="Qualification" value={manual.qualification} onChange={handleManualChange} />
          <input className="input-field" type="number" min="0" name="experience" placeholder="Experience (years)" value={manual.experience} onChange={handleManualChange} />
          <input className="input-field" name="specialization" placeholder="Specialization" value={manual.specialization} onChange={handleManualChange} />
        </>
      );
    }

    if (manual.role === "student") {
      return (
        <>
          <input className="input-field" name="enrollmentNumber" placeholder="Enrollment Number" value={manual.enrollmentNumber} onChange={handleManualChange} required />
          <input className="input-field" type="number" min="1" max="8" name="semester" placeholder="Semester / Year" value={manual.semester} onChange={handleManualChange} required />
        </>
      );
    }

    return (
      <>
        <input className="input-field" name="studentEnrollmentNumber" placeholder="Student Enrollment Number" value={manual.studentEnrollmentNumber} onChange={handleManualChange} required />
        <input className="input-field" name="relationship" placeholder="Relationship" value={manual.relationship} onChange={handleManualChange} required />
      </>
    );
  }, [manual]);

  const fetchInvitations = async () => {
    setTableLoading(true);
    try {
      const { data } = await branchAPI.getInvitations();
      setInvitations(data.invitations || []);
    } catch (error) {
      toast.error("Failed to load invitation status");
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    fetchInvitations();
  }, []);

  const submitManual = async (e) => {
    e.preventDefault();
    setManualLoading(true);
    try {
      await branchAPI.inviteUser(manual);
      toast.success("Invitation sent");
      setManual((prev) => ({ ...initialManual, role: prev.role }));
      fetchInvitations();
    } catch (error) {
      toast.error(error.response?.data?.message || "Manual invite failed");
    } finally {
      setManualLoading(false);
    }
  };

  const submitBulk = async (e) => {
    e.preventDefault();
    if (!bulkFile) {
      toast.error("Please select CSV/Excel file");
      return;
    }

    setBulkLoading(true);
    setBulkResult(null);
    try {
      const formData = new FormData();
      formData.append("file", bulkFile);
      if (bulkRole) formData.append("role", bulkRole);
      if (bulkMessage.trim()) formData.append("customMessage", bulkMessage.trim());

      const { data } = await branchAPI.inviteBulk(formData);
      setBulkResult(data);
      toast.success(`Bulk invite complete. Sent: ${data.summary?.sent || 0}`);
      setBulkFile(null);
      setBulkRole("");
      setBulkMessage("");
      fetchInvitations();
    } catch (error) {
      toast.error(error.response?.data?.message || "Bulk invite failed");
    } finally {
      setBulkLoading(false);
    }
  };

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Branch Admin Invitations</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Invite Teacher, Student, Parent manually or in bulk. Links expire in 24 hours.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Manual Invite</h2>
            <form className="space-y-3" onSubmit={submitManual}>
              <select className="input-field" name="role" value={manual.role} onChange={handleManualChange}>
                <option value="teacher">Teacher</option>
                <option value="student">Student</option>
                <option value="parent">Parent</option>
              </select>
              <input className="input-field" name="name" placeholder="Full Name" value={manual.name} onChange={handleManualChange} required />
              <input className="input-field" type="email" name="email" placeholder="Email" value={manual.email} onChange={handleManualChange} required />
              <input className="input-field" name="phone" placeholder="Phone" value={manual.phone} onChange={handleManualChange} required />

              {roleSpecificFields}

              <textarea
                className="input-field"
                name="customMessage"
                rows={3}
                placeholder="Optional custom message"
                value={manual.customMessage}
                onChange={handleManualChange}
              />

              <button type="submit" disabled={manualLoading} className="btn-primary w-full">
                {manualLoading ? "Sending..." : "Send Invitation"}
              </button>
            </form>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Bulk Invite (CSV/Excel)</h2>
            <form className="space-y-3" onSubmit={submitBulk}>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                className="input-field"
                onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
                required
              />
              <select className="input-field" value={bulkRole} onChange={(e) => setBulkRole(e.target.value)}>
                <option value="">Role from file (recommended)</option>
                <option value="teacher">All Teacher</option>
                <option value="student">All Student</option>
                <option value="parent">All Parent</option>
              </select>
              <textarea
                className="input-field"
                rows={3}
                placeholder="Optional custom message for all users"
                value={bulkMessage}
                onChange={(e) => setBulkMessage(e.target.value)}
              />
              <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                Required columns: role, fullName/name, email, phone + role-specific fields.
              </div>
              <button type="submit" disabled={bulkLoading} className="btn-primary w-full">
                {bulkLoading ? "Processing..." : "Upload & Invite"}
              </button>
            </form>

            {bulkResult && (
              <div className="mt-4 rounded-lg border border-gray-200 dark:border-gray-700 p-3 text-sm">
                <p>Total: {bulkResult.summary?.total || 0}</p>
                <p className="text-green-600">Sent: {bulkResult.summary?.sent || 0}</p>
                <p className="text-red-600">Failed: {bulkResult.summary?.failed || 0}</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Pending Activation Status</h2>
          {tableLoading ? (
            <p className="text-gray-500">Loading...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="table-header">Name</th>
                    <th className="table-header">Email</th>
                    <th className="table-header">Role</th>
                    <th className="table-header">Invited At</th>
                    <th className="table-header">Expires</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {invitations.map((inv) => (
                    <tr key={inv._id}>
                      <td className="table-cell">{inv.name}</td>
                      <td className="table-cell">{inv.email}</td>
                      <td className="table-cell capitalize">{inv.role}</td>
                      <td className="table-cell">{new Date(inv.createdAt).toLocaleString()}</td>
                      <td className="table-cell">{inv.activationExpires ? new Date(inv.activationExpires).toLocaleString() : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!invitations.length && <p className="p-4 text-gray-500">No pending invitations.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BranchInvitations;
