import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { registerPatient } from "../services/patientService";
import Navbar from "../components/Navbar";

const RegisterPatient = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    full_name: "", age: "", gender: "", blood_group: "",
    contact_number: "", email: "", address: "",
    emergency_contact: "", medical_history: "",
    priority: "normal",
    finger_label: "right_thumb",
  });
  const [fingerprintFile, setFingerprintFile] = useState(null);
  const [fingerprintPreview, setFingerprintPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState(null);
  const [queueData, setQueueData] = useState(null);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFingerprintUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFingerprintFile(file);
      setFingerprintPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, val]) => {
        data.append(key, val);
      });
      if (fingerprintFile) data.append("fingerprint", fingerprintFile);

      const response = await registerPatient(data);
      setSuccessData(response);
      if (response?.queue) {
        setQueueData(response.queue);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  if (successData) {
    return (
      <>
        <Navbar />
        <div style={s.page}>
          <div className="arogya-card" style={s.successCard}>
            <div style={{ fontSize: "3rem" }}>✅</div>
            <h2 style={s.successTitle}>Patient Registered &amp; Queued!</h2>
            <div style={s.infoRow}>
              <span style={s.infoLabel}>Patient ID</span>
              <span style={s.infoValue}>{successData.patient_id}</span>
            </div>
            <div style={s.infoRow}>
              <span style={s.infoLabel}>Name</span>
              <span style={s.infoValue}>{successData.full_name || formData.full_name}</span>
            </div>

            {queueData && (
              <>
                <div style={s.infoRow}>
                  <span style={s.infoLabel}>Queue Token</span>
                  <span style={{ ...s.infoValue, color: "#38bdf8", fontSize: "1.15rem" }}>
                    #{queueData.token || "Assigned"}
                  </span>
                </div>
                <div style={s.infoRow}>
                  <span style={s.infoLabel}>Queue Priority</span>
                  <span
                    style={{
                      ...s.infoValue,
                      color: formData.priority === "emergency" ? "#f87171" : "#34d399",
                      textTransform: "capitalize",
                    }}
                  >
                    {formData.priority === "emergency" ? "🚨 Emergency" : "✅ Normal"}
                  </span>
                </div>
              </>
            )}

            <div className="arogya-btn-row" style={s.btnRow}>
              <button className="arogya-btn-primary" style={s.btn} onClick={() => navigate("/queue")}>
                View in Queue
              </button>
              <button
                style={{ ...s.btn, background: "linear-gradient(135deg, #10b981, #059669)" }}
                onClick={() => {
                  setSuccessData(null);
                  setQueueData(null);
                  setFormData({
                    full_name: "", age: "", gender: "", blood_group: "",
                    contact_number: "", email: "", address: "",
                    emergency_contact: "", medical_history: "", priority: "normal",
                    finger_label: "right_thumb",
                  });
                  setFingerprintFile(null);
                  setFingerprintPreview(null);
                }}
              >
                Register Another
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div style={s.page}>
        <div className="arogya-card" style={s.card}>
          <div style={s.liveBadge}>PATIENT ONBOARDING + AUTO QUEUE</div>
          <h2 style={s.pageTitle}>🏥 Patient Registration</h2>
          {error && <div style={s.error}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={s.section}>
              <h3 style={s.sectionTitle}>Personal Information</h3>
              <div className="arogya-grid-2">
                <div style={s.fieldWrap}>
                  <label style={s.label}>Full Name *</label>
                  <input style={s.input} name="full_name" placeholder="Full Name" required value={formData.full_name} onChange={handleChange} />
                </div>
                <div style={s.fieldWrap}>
                  <label style={s.label}>Age *</label>
                  <input style={s.input} name="age" type="number" placeholder="Age" required min="0" max="120" value={formData.age} onChange={handleChange} />
                </div>
                <div style={s.fieldWrap}>
                  <label style={s.label}>Gender *</label>
                  <select style={s.input} name="gender" required value={formData.gender} onChange={handleChange}>
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div style={s.fieldWrap}>
                  <label style={s.label}>Blood Group</label>
                  <select style={s.input} name="blood_group" value={formData.blood_group} onChange={handleChange}>
                    <option value="">Select Blood Group</option>
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Interactive Priority Cards */}
            <div style={s.section}>
              <h3 style={s.sectionTitle}>OPD Queue Priority *</h3>
              <div className="arogya-grid-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, priority: "normal" })}
                  style={{
                    ...s.priorityCard,
                    ...(formData.priority === "normal" ? s.priorityNormalActive : {}),
                  }}
                >
                  <div style={{ fontSize: "1.35rem" }}>✅</div>
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontWeight: 700, color: "#f8fafc" }}>Normal OPD Queue</div>
                    <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Standard consultation turn</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, priority: "emergency" })}
                  style={{
                    ...s.priorityCard,
                    ...(formData.priority === "emergency" ? s.priorityEmergActive : {}),
                  }}
                >
                  <div style={{ fontSize: "1.35rem" }}>🚨</div>
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontWeight: 700, color: "#fca5a5" }}>Emergency Priority</div>
                    <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Moves directly to front of queue</div>
                  </div>
                </button>
              </div>
            </div>

            <div style={s.section}>
              <h3 style={s.sectionTitle}>Contact Details</h3>
              <div className="arogya-grid-2">
                <div style={s.fieldWrap}>
                  <label style={s.label}>Contact Number *</label>
                  <input style={s.input} name="contact_number" placeholder="10-digit number" required value={formData.contact_number} onChange={handleChange} />
                </div>
                <div style={s.fieldWrap}>
                  <label style={s.label}>Email</label>
                  <input style={s.input} name="email" type="email" placeholder="Optional" value={formData.email} onChange={handleChange} />
                </div>
                <div style={s.fieldWrap}>
                  <label style={s.label}>Emergency Contact</label>
                  <input style={s.input} name="emergency_contact" placeholder="Emergency phone" value={formData.emergency_contact} onChange={handleChange} />
                </div>
                <div style={s.fieldWrap}>
                  <label style={s.label}>Address</label>
                  <input style={s.input} name="address" placeholder="Full address" value={formData.address} onChange={handleChange} />
                </div>
              </div>
            </div>

            <div style={s.section}>
              <h3 style={s.sectionTitle}>Medical History</h3>
              <textarea
                style={{ ...s.input, width: "100%", height: "90px", resize: "vertical" }}
                name="medical_history"
                placeholder="Known allergies, chronic conditions, past surgeries…"
                value={formData.medical_history}
                onChange={handleChange}
              />
            </div>

            <div style={s.section}>
              <h3 style={s.sectionTitle}>Biometric Fingerprint Registration</h3>
              <div style={{ marginBottom: "14px" }}>
                <label style={{ ...s.label, display: "block" }}>Finger Selection</label>
                <select
                  style={{ ...s.input, width: "100%" }}
                  name="finger_label"
                  value={formData.finger_label}
                  onChange={handleChange}
                >
                  <option value="right_thumb">Right Thumb</option>
                  <option value="left_thumb">Left Thumb</option>
                  <option value="right_index">Right Index</option>
                  <option value="left_index">Left Index</option>
                  <option value="right_middle">Right Middle</option>
                  <option value="left_middle">Left Middle</option>
                </select>
              </div>
              <div style={s.fpBox} onClick={() => fileInputRef.current.click()}>
                {fingerprintPreview ? (
                  <img src={fingerprintPreview} alt="Fingerprint" style={{ maxHeight: "120px", borderRadius: "10px", border: "2px solid #0ea5e9" }} />
                ) : (
                  <>
                    <div style={{ fontSize: "2.2rem" }}>🖐️</div>
                    <p style={{ color: "#94a3b8", marginTop: "8px", fontSize: "0.9rem" }}>
                      Click to upload fingerprint scan image
                    </p>
                  </>
                )}
              </div>
              <input ref={fileInputRef} type="file" hidden accept="image/*" onChange={handleFingerprintUpload} />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="arogya-btn-primary"
              style={loading ? { ...s.submitBtn, opacity: 0.7 } : s.submitBtn}
            >
              {loading ? "Registering & Adding to Queue…" : "Register & Add to Queue →"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

const s = {
  page: { padding: "32px 16px", minHeight: "100vh" },
  card: { padding: "36px", maxWidth: "820px", margin: "0 auto" },
  liveBadge: {
    display: "inline-block",
    fontSize: "0.7rem",
    fontWeight: 700,
    letterSpacing: "0.1em",
    color: "#38bdf8",
    background: "rgba(14,165,233,0.14)",
    border: "1px solid rgba(14,165,233,0.32)",
    padding: "4px 10px",
    borderRadius: "20px",
    marginBottom: "8px",
  },
  pageTitle: { fontSize: "1.6rem", fontWeight: 800, marginBottom: "24px", color: "#f8fafc" },
  error: {
    background: "rgba(239,68,68,0.14)",
    border: "1px solid rgba(239,68,68,0.4)",
    color: "#fca5a5",
    padding: "10px 14px",
    borderRadius: "10px",
    marginBottom: "20px",
    fontSize: "0.9rem",
  },
  section: { marginBottom: "26px" },
  sectionTitle: {
    fontSize: "0.95rem",
    fontWeight: 700,
    color: "#cbd5e1",
    marginBottom: "14px",
    paddingBottom: "8px",
    borderBottom: "1px solid rgba(148,163,184,0.16)",
  },
  fieldWrap: { display: "flex", flexDirection: "column" },
  label: { fontSize: "0.82rem", fontWeight: 600, color: "#cbd5e1", marginBottom: "5px" },
  input: { padding: "10px 12px", borderRadius: "10px", fontSize: "0.92rem" },
  priorityCard: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "14px 16px",
    borderRadius: "12px",
    background: "rgba(9,14,29,0.7)",
    border: "1px solid rgba(148,163,184,0.2)",
  },
  priorityNormalActive: {
    background: "rgba(16,185,129,0.14)",
    border: "1.5px solid rgba(16,185,129,0.65)",
    boxShadow: "0 0 20px rgba(16,185,129,0.18)",
  },
  priorityEmergActive: {
    background: "rgba(239,68,68,0.16)",
    border: "1.5px solid rgba(239,68,68,0.7)",
    boxShadow: "0 0 20px rgba(239,68,68,0.2)",
  },
  fpBox: {
    border: "2px dashed rgba(14,165,233,0.45)",
    borderRadius: "14px",
    padding: "28px",
    textAlign: "center",
    cursor: "pointer",
    background: "rgba(14,165,233,0.06)",
    minHeight: "110px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtn: {
    width: "100%",
    padding: "13px",
    borderRadius: "10px",
    fontSize: "1rem",
    fontWeight: 700,
    marginTop: "8px",
  },
  successCard: { padding: "44px 36px", maxWidth: "460px", margin: "50px auto", textAlign: "center" },
  successTitle: { fontSize: "1.5rem", fontWeight: 800, color: "#f8fafc", margin: "12px 0 24px" },
  infoRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "11px 0",
    borderBottom: "1px solid rgba(148,163,184,0.14)",
  },
  infoLabel: { color: "#94a3b8", fontSize: "0.9rem" },
  infoValue: { fontWeight: 700, color: "#f8fafc", fontSize: "0.9rem" },
  btnRow: { display: "flex", gap: "12px", marginTop: "24px" },
  btn: {
    flex: 1,
    padding: "11px",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontWeight: 700,
  },
};

export default RegisterPatient;
