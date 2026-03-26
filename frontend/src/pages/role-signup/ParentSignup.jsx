const ParentSignup = ({ formData, onChange, onSubmit, loading }) => (
  <form className="space-y-4" onSubmit={onSubmit}>
    <input className="input-field" name="name" placeholder="Full Name" value={formData.name} onChange={onChange} required />
    <input className="input-field" name="phone" placeholder="Phone" value={formData.phone} onChange={onChange} required />
    <input className="input-field" name="enrollmentNumber" placeholder="Student Enrollment Number" value={formData.enrollmentNumber} onChange={onChange} required />
    <input className="input-field" name="relationship" placeholder="Relationship" value={formData.relationship} onChange={onChange} required />
    <input className="input-field" type="password" name="password" placeholder="Set Password" value={formData.password} onChange={onChange} required minLength={6} />
    <input className="input-field" type="password" name="confirmPassword" placeholder="Confirm Password" value={formData.confirmPassword} onChange={onChange} required minLength={6} />
    <button type="submit" disabled={loading} className="btn-primary w-full">
      {loading ? "Activating..." : "Activate Account"}
    </button>
  </form>
);

export default ParentSignup;
