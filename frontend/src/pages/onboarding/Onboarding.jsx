import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { authAPI } from "../../services/api";
import BranchAdminSignup from "../role-signup/BranchAdminSignup";
import TeacherSignup from "../role-signup/TeacherSignup";
import StudentSignup from "../role-signup/StudentSignup";
import ParentSignup from "../role-signup/ParentSignup";

const Onboarding = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [invite, setInvite] = useState(null);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    branch: "",
    employeeId: "",
    qualification: "",
    experience: "",
    specialization: "",
    enrollmentNumber: "",
    semester: "",
    relationship: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setError("Missing onboarding token.");
        setLoading(false);
        return;
      }

      try {
        const { data } = await authAPI.verifyToken(token);
        setInvite(data.data);
        setFormData((prev) => ({
          ...prev,
          branch: data.data.branchName || prev.branch,
        }));
      } catch (e) {
        setError(e.response?.data?.message || "Invalid or expired invitation link.");
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, [token]);

  const onChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const roleForm = useMemo(() => {
    if (!invite?.role) return null;
    if (invite.role === "branchAdmin") return BranchAdminSignup;
    if (invite.role === "teacher") return TeacherSignup;
    if (invite.role === "student") return StudentSignup;
    if (invite.role === "parent") return ParentSignup;
    return null;
  }, [invite]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await authAPI.activateAccount({
        token,
        ...formData,
      });
      toast.success("Account activated successfully. Please login.");
      navigate("/login");
    } catch (e) {
      toast.error(e.response?.data?.message || "Activation failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Verifying invitation...</div>;
  }

  if (error || !invite || !roleForm) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-xl p-6 shadow">
          <h2 className="text-xl font-semibold mb-2">Invalid Invitation</h2>
          <p className="text-gray-600 dark:text-gray-300">{error || "This onboarding link is not valid."}</p>
        </div>
      </div>
    );
  }

  const FormComponent = roleForm;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 py-12">
      <div className="w-full max-w-lg bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg space-y-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Complete Onboarding</h1>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Email: <strong>{invite.email}</strong>
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Role: <strong>{invite.role}</strong> | College: <strong>{invite.collegeName || "N/A"}</strong> | Branch:{" "}
          <strong>{invite.branchName || "N/A"}</strong>
        </p>

        <FormComponent formData={formData} onChange={onChange} onSubmit={onSubmit} loading={submitting} />
      </div>
    </div>
  );
};

export default Onboarding;
