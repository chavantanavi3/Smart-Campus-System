const TeacherSignup = ({ formData, onChange, onSubmit, loading }) => (
  <form className="space-y-4" onSubmit={onSubmit}>
    <input className="input-field" name="name" placeholder="Full Name" value={formData.name} onChange={onChange} required />
    <input className="input-field" name="phone" placeholder="Phone" value={formData.phone} onChange={onChange} required />
    <input className="input-field" name="branch" placeholder="Branch" value={formData.branch} onChange={onChange} />
    <input className="input-field" name="employeeId" placeholder="Employee ID" value={formData.employeeId} onChange={onChange} required />
    <input className="input-field" name="qualification" placeholder="Qualification" value={formData.qualification || ""} onChange={onChange} />
    <input className="input-field" type="number" min="0" name="experience" placeholder="Experience (years)" value={formData.experience || ""} onChange={onChange} />
    <input className="input-field" name="specialization" placeholder="Specialization" value={formData.specialization || ""} onChange={onChange} />
    <input className="input-field" type="password" name="password" placeholder="Set Password" value={formData.password} onChange={onChange} required minLength={6} />
    <input className="input-field" type="password" name="confirmPassword" placeholder="Confirm Password" value={formData.confirmPassword} onChange={onChange} required minLength={6} />
    <button type="submit" disabled={loading} className="btn-primary w-full">
      {loading ? "Activating..." : "Activate Account"}
    </button>
  </form>
);

export default TeacherSignup;
