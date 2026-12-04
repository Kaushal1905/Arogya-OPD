import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const CoverPage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const dashboardPath = user?.role === "admin" ? "/admin" : "/doctor";

  return (
    <div className="arogya-auth-page" style={s.page}>
      <div style={s.wrapper}>
        {/* Top Brand / Status Bar */}
        <div style={s.topBar}>
          <div style={s.brandRow}>
            <span style={s.brandBadge}>🏥</span>
            <div>
              <div style={s.brandName}>Arogya</div>
              <div style={s.brandTag}>Smart OPD Command System</div>
            </div>
          </div>

          <div style={s.topActions}>
            {user ? (
              <button
                type="button"
                className="arogya-btn-primary"
                style={s.dashboardBtn}
                onClick={() => navigate(dashboardPath)}
              >
                <span className="arogya-live-dot" />
                Go to {user.role === "admin" ? "Admin" : "Doctor"} Dashboard →
              </button>
            ) : (
              <Link to="/signup" style={s.outlineLink}>
                Create Account
              </Link>
            )}
          </div>
        </div>

        {/* Hero Section */}
        <div className="arogya-auth-card" style={s.heroCard}>
          <div style={s.statusPill}>
            <span className="arogya-live-dot" />
            <span>Hospital OPD &amp; Biometric Triage Platform</span>
          </div>

          <h1 style={s.heroTitle}>
            Streamlined Care From Registration to Consultation
          </h1>
          <p style={s.heroSubtitle}>
            Choose your workspace portal below to sign in with your username and password,
            or launch instant biometric identification for emergency arrivals.
          </p>

          {/* Portal Selection Cards */}
          <div className="arogya-grid-2" style={s.portalGrid}>
            {/* Admin Portal */}
            <div style={s.portalCardAdmin}>
              <div style={s.portalIconAdmin}>👨‍💼</div>
              <div style={s.portalBadgeAdmin}>ADMINISTRATION</div>
              <h2 style={s.portalTitle}>Login for Admin</h2>
              <p style={s.portalDesc}>
                Register patients, manage live OPD token queues, configure triage priorities,
                and review emergency audit logs.
              </p>
              <button
                type="button"
                className="arogya-btn-primary"
                style={s.portalBtn}
                onClick={() => navigate("/login?role=admin")}
              >
                Admin Login →
              </button>
            </div>

            {/* Doctor Portal */}
            <div style={s.portalCardDoctor}>
              <div style={s.portalIconDoctor}>🩺</div>
              <div style={s.portalBadgeDoctor}>CLINICAL WORKSPACE</div>
              <h2 style={s.portalTitle}>Login for Doctor</h2>
              <p style={s.portalDesc}>
                Call next patients from your department queue, view medical histories,
                and record diagnoses and prescriptions.
              </p>
              <button
                type="button"
                style={s.doctorBtn}
                onClick={() => navigate("/login?role=doctor")}
              >
                Doctor Login →
              </button>
            </div>
          </div>

          {/* Emergency & Quick Links */}
          <div style={s.bottomBar}>
            <Link to="/emergency" style={s.emergencyBtn}>
              🚨 Emergency Patient Identification
            </Link>
            <div style={s.bottomLinks}>
              <span style={{ color: "#94a3b8", fontSize: "0.84rem" }}>
                Instant biometric lookup • No login required
              </span>
              <span style={{ color: "#475569" }}>•</span>
              <Link to="/signup" style={s.signupLink}>
                New Staff? Register Here
              </Link>
            </div>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="arogya-grid-3" style={s.featuresGrid}>
          <div className="arogya-card" style={s.featureItem}>
            <span style={s.featureIcon}>⚡</span>
            <div>
              <div style={s.featureTitle}>Priority OPD Queue</div>
              <div style={s.featureSub}>Atomic daily tokens &amp; live status</div>
            </div>
          </div>
          <div className="arogya-card" style={s.featureItem}>
            <span style={s.featureIcon}>🧬</span>
            <div>
              <div style={s.featureTitle}>Biometric Triage</div>
              <div style={s.featureSub}>Sub-second fingerprint matching</div>
            </div>
          </div>
          <div className="arogya-card" style={s.featureItem}>
            <span style={s.featureIcon}>🔐</span>
            <div>
              <div style={s.featureTitle}>Role-Based Access</div>
              <div style={s.featureSub}>Dedicated Admin &amp; Doctor portals</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const s = {
  page: {
    alignItems: "flex-start",
    paddingTop: "28px",
    paddingBottom: "36px",
  },
  wrapper: {
    width: "100%",
    maxWidth: "960px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  topBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    flexWrap: "wrap",
    padding: "4px 4px",
  },
  brandRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  brandBadge: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.3rem",
    boxShadow: "0 6px 20px rgba(14, 165, 233, 0.35)",
  },
  brandName: {
    fontSize: "1.25rem",
    fontWeight: 800,
    color: "#f8fafc",
    lineHeight: 1.1,
  },
  brandTag: {
    fontSize: "0.78rem",
    color: "#94a3b8",
  },
  topActions: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  dashboardBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "9px 16px",
    borderRadius: "10px",
    fontSize: "0.88rem",
    fontWeight: 700,
  },
  outlineLink: {
    color: "#e2e8f0",
    textDecoration: "none",
    fontSize: "0.86rem",
    fontWeight: 600,
    padding: "8px 16px",
    borderRadius: "10px",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(148,163,184,0.25)",
  },
  heroCard: {
    padding: "36px 32px",
    textAlign: "center",
  },
  statusPill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "6px 14px",
    borderRadius: "999px",
    background: "rgba(14, 165, 233, 0.12)",
    border: "1px solid rgba(56, 189, 248, 0.28)",
    color: "#7dd3fc",
    fontSize: "0.78rem",
    fontWeight: 600,
    marginBottom: "18px",
  },
  heroTitle: {
    fontSize: "clamp(1.65rem, 3.2vw, 2.35rem)",
    fontWeight: 800,
    lineHeight: 1.18,
    background: "linear-gradient(135deg, #f8fafc 0%, #7dd3fc 55%, #a5b4fc 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    marginBottom: "12px",
  },
  heroSubtitle: {
    color: "#94a3b8",
    fontSize: "0.96rem",
    maxWidth: "620px",
    margin: "0 auto 28px",
    lineHeight: 1.55,
  },
  portalGrid: {
    gap: "18px",
    textAlign: "left",
    marginBottom: "26px",
  },
  portalCardAdmin: {
    background: "linear-gradient(155deg, rgba(14, 165, 233, 0.12), rgba(15, 23, 42, 0.72))",
    border: "1px solid rgba(56, 189, 248, 0.3)",
    borderRadius: "18px",
    padding: "24px",
    display: "flex",
    flexDirection: "column",
  },
  portalCardDoctor: {
    background: "linear-gradient(155deg, rgba(16, 185, 129, 0.11), rgba(15, 23, 42, 0.72))",
    border: "1px solid rgba(52, 211, 153, 0.3)",
    borderRadius: "18px",
    padding: "24px",
    display: "flex",
    flexDirection: "column",
  },
  portalIconAdmin: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    background: "rgba(14, 165, 233, 0.18)",
    border: "1px solid rgba(56, 189, 248, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.5rem",
    marginBottom: "14px",
  },
  portalIconDoctor: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    background: "rgba(16, 185, 129, 0.18)",
    border: "1px solid rgba(52, 211, 153, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.5rem",
    marginBottom: "14px",
  },
  portalBadgeAdmin: {
    fontSize: "0.7rem",
    fontWeight: 700,
    letterSpacing: "0.08em",
    color: "#38bdf8",
    marginBottom: "6px",
  },
  portalBadgeDoctor: {
    fontSize: "0.7rem",
    fontWeight: 700,
    letterSpacing: "0.08em",
    color: "#34d399",
    marginBottom: "6px",
  },
  portalTitle: {
    fontSize: "1.25rem",
    fontWeight: 700,
    color: "#f8fafc",
    marginBottom: "8px",
  },
  portalDesc: {
    fontSize: "0.88rem",
    color: "#94a3b8",
    lineHeight: 1.5,
    marginBottom: "20px",
    flex: 1,
  },
  portalBtn: {
    width: "100%",
    padding: "12px 16px",
    borderRadius: "11px",
    fontSize: "0.95rem",
    fontWeight: 700,
  },
  doctorBtn: {
    width: "100%",
    padding: "12px 16px",
    borderRadius: "11px",
    fontSize: "0.95rem",
    fontWeight: 700,
    border: "none",
    color: "#fff",
    background: "linear-gradient(135deg, #10b981 0%, #0ea5e9 100%)",
    boxShadow: "0 8px 24px rgba(16, 185, 129, 0.28)",
  },
  bottomBar: {
    borderTop: "1px solid rgba(148, 163, 184, 0.15)",
    paddingTop: "22px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
  },
  emergencyBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(239, 68, 68, 0.14)",
    border: "1px solid rgba(239, 68, 68, 0.45)",
    color: "#fca5a5",
    padding: "10px 20px",
    borderRadius: "11px",
    fontWeight: 700,
    fontSize: "0.9rem",
    textDecoration: "none",
  },
  bottomLinks: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  signupLink: {
    color: "#38bdf8",
    fontSize: "0.84rem",
    fontWeight: 600,
    textDecoration: "none",
  },
  featuresGrid: {
    gap: "14px",
  },
  featureItem: {
    padding: "16px 18px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  featureIcon: {
    fontSize: "1.35rem",
  },
  featureTitle: {
    fontSize: "0.9rem",
    fontWeight: 700,
    color: "#f8fafc",
  },
  featureSub: {
    fontSize: "0.78rem",
    color: "#94a3b8",
  },
};

export default CoverPage;
