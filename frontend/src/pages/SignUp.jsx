import React, { useState, useContext } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { registerUser } from "../services/authService";
import { AuthContext } from "../context/AuthContext";

const SignUp = () => {
  const navigate = useNavigate();
  const { setAuthSession } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") === "admin" ? "admin" : "doctor";

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    role: initialRole,
    department: initialRole === "admin" ? "OPD Reception" : "General Medicine",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name.trim(),
        username: formData.username.trim(),
        email: formData.email.trim(),
        role: formData.role,
        department: formData.department,
        password: formData.password,
      };

      const response = await registerUser(payload);

      if (response && response.token) {
        setAuthSession(response);
        navigate(response.role === "admin" ? "/admin" : "/doctor");
      } else if (response && response.message) {
        setError(response.message);
      } else {
        setError("Registration failed. Please try again.");
      }
    } catch {
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="arogya-auth-page">
      <div className="arogya-auth-card" style={{ maxWidth: "480px" }}>
        <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "12px" }}>
          <Link to="/" style={s.backLink}>
            ← Back to Home
          </Link>
        </div>
        <div style={s.logoBadge}>🏥</div>
        <h1 style={s.title}>Create Account</h1>
        <p style={s.subtitle}>Join Arogya — Smart OPD Command System</p>

        {error && <div style={s.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={s.form} autoComplete="off">
          <label style={s.label}>Full Name *</label>
          <input
            type="text"
            name="name"
            placeholder="e.g. Dr. Jane Doe"
            value={formData.name}
            onChange={handleChange}
            autoComplete="off"
            required
            style={s.input}
          />

          <div className="arogya-grid-2" style={{ gap: "12px", marginBottom: "4px" }}>
            <div style={s.col}>
              <label style={s.label}>Username *</label>
              <input
                type="text"
                name="username"
                placeholder="Choose username"
                value={formData.username}
                onChange={handleChange}
                autoComplete="off"
                required
                style={s.input}
              />
            </div>
            <div style={s.col}>
              <label style={s.label}>Role *</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                autoComplete="new-password"
                style={s.input}
              >
                <option value="doctor">🩺 Doctor</option>
                <option value="admin">👨‍💼 Hospital Admin</option>
              </select>
            </div>
          </div>

          <div className="arogya-grid-2" style={{ gap: "12px", marginBottom: "4px" }}>
            <div style={s.col}>
              <label style={s.label}>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="email@hospital.com"
                value={formData.email}
                onChange={handleChange}
                style={s.input}
              />
            </div>
            <div style={s.col}>
              <label style={s.label}>Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                style={s.input}
              >
                <option value="General Medicine">General Medicine</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="Emergency & Trauma">Emergency &amp; Trauma</option>
                <option value="OPD Reception">OPD Reception</option>
              </select>
            </div>
          </div>

          <label style={s.label}>Password (min 6 characters) *</label>
          <div style={s.passwordWrap}>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create password"
              value={formData.password}
              onChange={handleChange}
              required
              style={{ ...s.input, paddingRight: "42px" }}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
              style={s.eyeBtn}
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          </div>

          <label style={s.label}>Confirm Password *</label>
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            style={s.input}
          />

          <button
            type="submit"
            disabled={loading}
            className="arogya-btn-primary"
            style={loading ? { ...s.btn, opacity: 0.7 } : s.btn}
          >
            {loading ? "Creating Account…" : "Create Account →"}
          </button>
        </form>

        <div style={s.footer}>
          Already have an account?{" "}
          <Link to="/login" style={s.link}>
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
};

const s = {
  backLink: {
    color: "#94a3b8",
    fontSize: "0.8rem",
    fontWeight: 600,
    textDecoration: "none",
    padding: "5px 10px",
    borderRadius: "8px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(148,163,184,0.16)",
  },
  passwordWrap: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  eyeBtn: {
    position: "absolute",
    right: "10px",
    background: "transparent",
    border: "none",
    color: "#94a3b8",
    padding: "4px",
    fontSize: "0.95rem",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  logoBadge: {
    width: "56px",
    height: "56px",
    margin: "0 auto 12px",
    borderRadius: "16px",
    background: "linear-gradient(135deg, rgba(14,165,233,0.22), rgba(99,102,241,0.25))",
    border: "1px solid rgba(56,189,248,0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.8rem",
  },
  title: {
    fontSize: "1.6rem",
    fontWeight: 800,
    background: "linear-gradient(135deg, #f8fafc 0%, #38bdf8 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    marginBottom: "4px",
  },
  subtitle: {
    color: "#94a3b8",
    marginBottom: "20px",
    fontSize: "0.9rem",
  },
  error: {
    background: "rgba(239,68,68,0.14)",
    border: "1px solid rgba(239,68,68,0.45)",
    color: "#fca5a5",
    padding: "10px 14px",
    borderRadius: "10px",
    marginBottom: "16px",
    fontSize: "0.88rem",
    textAlign: "left",
  },
  form: { textAlign: "left" },
  col: { flex: 1 },
  label: {
    display: "block",
    fontSize: "0.8rem",
    fontWeight: 600,
    color: "#cbd5e1",
    marginBottom: "5px",
    marginTop: "12px",
  },
  input: {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "10px",
    fontSize: "0.92rem",
  },
  btn: {
    width: "100%",
    padding: "12px",
    borderRadius: "10px",
    fontWeight: 700,
    fontSize: "0.98rem",
    marginTop: "20px",
  },
  footer: {
    marginTop: "20px",
    fontSize: "0.88rem",
    color: "#94a3b8",
  },
  link: {
    color: "#38bdf8",
    fontWeight: 600,
    textDecoration: "none",
  },
};

export default SignUp;
