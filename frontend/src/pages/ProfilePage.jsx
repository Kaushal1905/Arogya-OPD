import React, { useState, useEffect, useContext } from "react";
import Navbar from "../components/Navbar";
import { AuthContext } from "../context/AuthContext";
import { getProfile, updateProfile, changePassword } from "../services/authService";

const DEPARTMENTS = [
  "General Medicine",
  "Pediatrics",
  "Cardiology",
  "Orthopedics",
  "Emergency & Trauma",
  "OPD Reception",
];

const ProfilePage = () => {
  const { user, setAuthSession } = useContext(AuthContext);

  const [profile, setProfile] = useState({
    username: "",
    name: user?.name || "",
    email: "",
    role: user?.role || "doctor",
    department: "General Medicine",
    phone: "",
    bio: "",
    auth_provider: "password",
    has_password: true,
    created_at: null,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });

  const [pwdForm, setPwdForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [showPwd, setShowPwd] = useState({ current: false, next: false, confirm: false });
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await getProfile();
        if (res?.profile) {
          setProfile(res.profile);
        }
      } catch (err) {
        setProfileMsg({ type: "error", text: err.message || "Failed to load profile." });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleProfileChange = (e) => {
    setProfile((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setProfileMsg({ type: "", text: "" });
    try {
      const res = await updateProfile({
        name: profile.name,
        email: profile.email,
        department: profile.department,
        phone: profile.phone,
        bio: profile.bio,
      });
      if (res?.profile) setProfile(res.profile);
      if (res?.token) setAuthSession(res);
      setProfileMsg({ type: "success", text: res?.message || "Profile updated successfully." });
    } catch (err) {
      setProfileMsg({ type: "error", text: err.message || "Failed to update profile." });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setPwdMsg({ type: "", text: "" });

    if (pwdForm.new_password.length < 6) {
      setPwdMsg({ type: "error", text: "New password must be at least 6 characters long." });
      return;
    }
    if (pwdForm.new_password !== pwdForm.confirm_password) {
      setPwdMsg({ type: "error", text: "New passwords do not match." });
      return;
    }

    setSavingPwd(true);
    try {
      const res = await changePassword({
        current_password: pwdForm.current_password,
        new_password: pwdForm.new_password,
      });
      setPwdMsg({ type: "success", text: res?.message || "Password updated successfully." });
      setPwdForm({ current_password: "", new_password: "", confirm_password: "" });
      setProfile((prev) => ({ ...prev, has_password: true }));
    } catch (err) {
      setPwdMsg({ type: "error", text: err.message || "Failed to update password." });
    } finally {
      setSavingPwd(false);
    }
  };

  const initials = (profile.name || profile.username || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  const joinedDate = profile.created_at
    ? new Date(profile.created_at).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

  return (
    <>
      <Navbar />
      <div style={s.page}>
        <div style={s.container}>
          {/* Header Banner */}
          <div className="arogya-card" style={s.headerCard}>
            <div style={s.headerLeft}>
              <div style={s.avatar}>{initials}</div>
              <div>
                <div style={s.badgeRow}>
                  <span style={s.roleBadge}>
                    {profile.role === "admin" ? "👨‍💼 Admin" : "🩺 Doctor"}
                  </span>
                  <span style={s.providerBadge}>
                    {profile.auth_provider === "google" ? "Google Account" : "Password Account"}
                  </span>
                </div>
                <h2 style={s.name}>{profile.name || "User Profile"}</h2>
                <div style={s.metaText}>
                  @{profile.username || "user"} • {profile.department} • Joined {joinedDate}
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="arogya-card" style={{ padding: "32px", textAlign: "center", color: "#94a3b8" }}>
              Loading your profile…
            </div>
          ) : (
            <div className="arogya-grid-2" style={s.grid}>
              {/* Personal & Department Details */}
              <div className="arogya-card" style={s.card}>
                <h3 style={s.cardTitle}>👤 Personal &amp; Role Details</h3>
                <p style={s.cardSub}>Update your display name, contact info, and department.</p>

                {profileMsg.text && (
                  <div style={profileMsg.type === "success" ? s.success : s.error}>
                    {profileMsg.text}
                  </div>
                )}

                <form onSubmit={handleProfileSave} style={s.form}>
                  <label style={s.label}>Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleProfileChange}
                    required
                    style={s.input}
                  />

                  <div className="arogya-grid-2" style={{ gap: "12px" }}>
                    <div>
                      <label style={s.label}>Username</label>
                      <input
                        type="text"
                        value={profile.username}
                        disabled
                        style={{ ...s.input, opacity: 0.65, cursor: "not-allowed" }}
                      />
                    </div>
                    <div>
                      <label style={s.label}>Role</label>
                      <input
                        type="text"
                        value={profile.role === "admin" ? "Hospital Admin" : "Doctor"}
                        disabled
                        style={{ ...s.input, opacity: 0.65, cursor: "not-allowed" }}
                      />
                    </div>
                  </div>

                  <div className="arogya-grid-2" style={{ gap: "12px" }}>
                    <div>
                      <label style={s.label}>Email Address</label>
                      <input
                        type="email"
                        name="email"
                        placeholder="email@hospital.com"
                        value={profile.email}
                        onChange={handleProfileChange}
                        style={s.input}
                      />
                    </div>
                    <div>
                      <label style={s.label}>Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        placeholder="+91 98765 43210"
                        value={profile.phone}
                        onChange={handleProfileChange}
                        style={s.input}
                      />
                    </div>
                  </div>

                  <label style={s.label}>Department</label>
                  <select
                    name="department"
                    value={profile.department}
                    onChange={handleProfileChange}
                    style={s.input}
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>

                  <label style={s.label}>Bio / Specialization Notes</label>
                  <textarea
                    name="bio"
                    rows={3}
                    placeholder="Short clinical specialization or admin responsibilities…"
                    value={profile.bio}
                    onChange={handleProfileChange}
                    style={{ ...s.input, resize: "vertical" }}
                  />

                  <button
                    type="submit"
                    disabled={saving}
                    className="arogya-btn-primary"
                    style={saving ? { ...s.btn, opacity: 0.7 } : s.btn}
                  >
                    {saving ? "Saving Changes…" : "Save Profile"}
                  </button>
                </form>
              </div>

              {/* Security & Password */}
              <div className="arogya-card" style={s.card}>
                <h3 style={s.cardTitle}>🔐 Security &amp; Password</h3>
                <p style={s.cardSub}>
                  {profile.has_password
                    ? "Change your account password anytime."
                    : "You signed in with Google. You can optionally set a local password below."}
                </p>

                {pwdMsg.text && (
                  <div style={pwdMsg.type === "success" ? s.success : s.error}>
                    {pwdMsg.text}
                  </div>
                )}

                <form onSubmit={handlePasswordSave} style={s.form}>
                  {profile.has_password && (
                    <>
                      <label style={s.label}>Current Password *</label>
                      <div style={s.pwdWrap}>
                        <input
                          type={showPwd.current ? "text" : "password"}
                          placeholder="Enter current password"
                          value={pwdForm.current_password}
                          onChange={(e) =>
                            setPwdForm({ ...pwdForm, current_password: e.target.value })
                          }
                          required
                          style={{ ...s.input, paddingRight: "42px" }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPwd((p) => ({ ...p, current: !p.current }))}
                          style={s.eyeBtn}
                          aria-label="Toggle current password"
                        >
                          {showPwd.current ? "🙈" : "👁️"}
                        </button>
                      </div>
                    </>
                  )}

                  <label style={s.label}>New Password (min 6 characters) *</label>
                  <div style={s.pwdWrap}>
                    <input
                      type={showPwd.next ? "text" : "password"}
                      placeholder="Enter new password"
                      value={pwdForm.new_password}
                      onChange={(e) => setPwdForm({ ...pwdForm, new_password: e.target.value })}
                      required
                      style={{ ...s.input, paddingRight: "42px" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd((p) => ({ ...p, next: !p.next }))}
                      style={s.eyeBtn}
                      aria-label="Toggle new password"
                    >
                      {showPwd.next ? "🙈" : "👁️"}
                    </button>
                  </div>

                  <label style={s.label}>Confirm New Password *</label>
                  <div style={s.pwdWrap}>
                    <input
                      type={showPwd.confirm ? "text" : "password"}
                      placeholder="Re-enter new password"
                      value={pwdForm.confirm_password}
                      onChange={(e) =>
                        setPwdForm({ ...pwdForm, confirm_password: e.target.value })
                      }
                      required
                      style={{ ...s.input, paddingRight: "42px" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd((p) => ({ ...p, confirm: !p.confirm }))}
                      style={s.eyeBtn}
                      aria-label="Toggle confirm password"
                    >
                      {showPwd.confirm ? "🙈" : "👁️"}
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={savingPwd}
                    style={savingPwd ? { ...s.secBtn, opacity: 0.7 } : s.secBtn}
                  >
                    {savingPwd ? "Updating Password…" : "Update Password"}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

const s = {
  page: {
    padding: "28px 18px 48px",
  },
  container: {
    maxWidth: "1100px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  headerCard: {
    padding: "24px 28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "16px",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
    flexWrap: "wrap",
  },
  avatar: {
    width: "68px",
    height: "68px",
    borderRadius: "18px",
    background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.55rem",
    fontWeight: 800,
    color: "#fff",
    boxShadow: "0 10px 26px rgba(14, 165, 233, 0.35)",
    flexShrink: 0,
  },
  badgeRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
    marginBottom: "6px",
  },
  roleBadge: {
    fontSize: "0.75rem",
    fontWeight: 700,
    padding: "3px 10px",
    borderRadius: "999px",
    background: "rgba(14, 165, 233, 0.16)",
    border: "1px solid rgba(56, 189, 248, 0.35)",
    color: "#38bdf8",
  },
  providerBadge: {
    fontSize: "0.74rem",
    fontWeight: 600,
    padding: "3px 10px",
    borderRadius: "999px",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(148,163,184,0.2)",
    color: "#cbd5e1",
  },
  name: {
    fontSize: "1.55rem",
    fontWeight: 800,
    marginBottom: "3px",
  },
  metaText: {
    fontSize: "0.86rem",
    color: "#94a3b8",
  },
  grid: {
    gap: "20px",
    alignItems: "start",
  },
  card: {
    padding: "26px",
  },
  cardTitle: {
    fontSize: "1.12rem",
    fontWeight: 700,
    marginBottom: "4px",
  },
  cardSub: {
    fontSize: "0.85rem",
    color: "#94a3b8",
    marginBottom: "18px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    fontSize: "0.8rem",
    fontWeight: 600,
    color: "#cbd5e1",
    marginBottom: "6px",
    marginTop: "12px",
  },
  input: {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "10px",
    fontSize: "0.92rem",
  },
  pwdWrap: {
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
  },
  btn: {
    marginTop: "20px",
    padding: "12px",
    borderRadius: "10px",
    fontSize: "0.95rem",
    fontWeight: 700,
  },
  secBtn: {
    marginTop: "20px",
    padding: "12px",
    borderRadius: "10px",
    fontSize: "0.95rem",
    fontWeight: 700,
    border: "1px solid rgba(56, 189, 248, 0.4)",
    background: "rgba(14, 165, 233, 0.16)",
    color: "#7dd3fc",
  },
  success: {
    background: "rgba(16, 185, 129, 0.14)",
    border: "1px solid rgba(16, 185, 129, 0.45)",
    color: "#6ee7b7",
    padding: "10px 14px",
    borderRadius: "10px",
    marginBottom: "8px",
    fontSize: "0.86rem",
  },
  error: {
    background: "rgba(239, 68, 68, 0.14)",
    border: "1px solid rgba(239, 68, 68, 0.45)",
    color: "#fca5a5",
    padding: "10px 14px",
    borderRadius: "10px",
    marginBottom: "8px",
    fontSize: "0.86rem",
  },
};

export default ProfilePage;
