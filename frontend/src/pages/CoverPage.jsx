import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const CoverPage = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const dashboardPath = user?.role === "admin" ? "/admin" : "/doctor";

  const portals = [
    {
      id: "admin",
      icon: "👨‍💼",
      badge: "ADMINISTRATION",
      title: "Admin Portal",
      desc: "Manage patient directory, new registrations, OPD queue priorities, and emergency audit logs.",
      btnLabel: user?.role === "admin" ? "Open Admin Dashboard →" : "Login as Admin →",
      onClick: () =>
        navigate(user?.role === "admin" ? "/admin" : "/login?role=admin"),
      cardStyle: s.cardCyan,
      iconStyle: s.iconCyan,
      badgeColor: "#38bdf8",
      btnClass: "arogya-btn-primary",
      btnStyle: s.portalBtn,
    },
    {
      id: "doctor",
      icon: "🩺",
      badge: "CLINICAL WORKSPACE",
      title: "Doctor Portal",
      desc: "Call next patients from the live queue, inspect medical histories, and record prescriptions.",
      btnLabel: user ? "Open Doctor Workspace →" : "Login as Doctor →",
      onClick: () =>
        navigate(user ? "/doctor" : "/login?role=doctor"),
      cardStyle: s.cardEmerald,
      iconStyle: s.iconEmerald,
      badgeColor: "#34d399",
      btnClass: "",
      btnStyle: s.btnEmerald,
    },
    {
      id: "reception",
      icon: "📋",
      badge: "RECEPTION & QUEUE",
      title: "OPD Queue Desk",
      desc: "Issue daily OPD tokens, monitor live waiting lists, and fast-track urgent arrivals.",
      btnLabel: user ? "Open Live Queue →" : "Staff Queue Login →",
      onClick: () =>
        navigate(user ? "/queue" : "/login?role=reception&next=/queue"),
      cardStyle: s.cardIndigo,
      iconStyle: s.iconIndigo,
      badgeColor: "#a5b4fc",
      btnClass: "",
      btnStyle: s.btnIndigo,
    },
    {
      id: "emergency",
      icon: "🚨",
      badge: "PUBLIC • NO LOGIN",
      title: "Emergency Triage",
      desc: "Instant biometric fingerprint lookup to identify unresponsive patients and view critical history.",
      btnLabel: "Launch Emergency Scan →",
      onClick: () => navigate("/emergency"),
      cardStyle: s.cardRose,
      iconStyle: s.iconRose,
      badgeColor: "#fca5a5",
      btnClass: "",
      btnStyle: s.btnRose,
    },
  ];

  const workflow = [
    { step: "01", title: "Patient Intake", desc: "Demographics + fingerprint enrollment" },
    { step: "02", title: "Smart Queue", desc: "Atomic daily tokens & priority triage" },
    { step: "03", title: "Consultation", desc: "Doctor review & digital prescriptions" },
    { step: "04", title: "Emergency Scan", desc: "Sub-second biometric identification" },
  ];

  return (
    <div className="arogya-auth-page" style={s.page}>
      <div style={s.wrapper}>
        {/* Top Gateway Bar */}
        <header style={s.topBar}>
          <div style={s.brandRow}>
            <span style={s.brandBadge}>🏥</span>
            <div>
              <div style={s.brandName}>Arogya</div>
              <div style={s.brandTag}>Smart OPD Command System</div>
            </div>
          </div>

          <div style={s.topActions}>
            <Link to="/emergency" style={s.emergPill}>
              🚨 Emergency Lookup
            </Link>
            {user ? (
              <>
                <button
                  type="button"
                  className="arogya-btn-primary"
                  style={s.dashboardBtn}
                  onClick={() => navigate(dashboardPath)}
                >
                  <span className="arogya-live-dot" />
                  {user.name} ({user.role}) →
                </button>
                <button type="button" style={s.ghostBtn} onClick={logout}>
                  Logout
                </button>
              </>
            ) : (
              <Link to="/signup" style={s.outlineLink}>
                Staff Sign Up
              </Link>
            )}
          </div>
        </header>

        {/* Main Portal Hub */}
        <section className="arogya-auth-card" style={s.heroCard}>
          <div style={s.statusPill}>
            <span className="arogya-live-dot" />
            <span>Unified Hospital OPD &amp; Biometric Platform</span>
          </div>

          <h1 style={s.heroTitle}>
            One Command Center for Every OPD Role
          </h1>
          <p style={s.heroSubtitle}>
            Select your workspace below to sign in with your username and password,
            manage live patient queues, or launch emergency biometric identification.
          </p>

          {/* 4-Portal Grid */}
          <div className="arogya-grid-2" style={s.portalGrid}>
            {portals.map((p) => (
              <div
                key={p.id}
                className="arogya-portal-card"
                style={{ ...s.portalBase, ...p.cardStyle }}
              >
                <div style={s.portalHeader}>
                  <div style={{ ...s.portalIconBase, ...p.iconStyle }}>{p.icon}</div>
                  <span style={{ ...s.portalBadge, color: p.badgeColor }}>
                    {p.badge}
                  </span>
                </div>
                <h2 style={s.portalTitle}>{p.title}</h2>
                <p style={s.portalDesc}>{p.desc}</p>
                <button
                  type="button"
                  className={p.btnClass}
                  style={p.btnStyle}
                  onClick={p.onClick}
                >
                  {p.btnLabel}
                </button>
              </div>
            ))}
          </div>

          {/* Account Prompt */}
          <div style={s.bottomStrip}>
            <span style={{ color: "#94a3b8", fontSize: "0.86rem" }}>
              Need a Doctor or Admin account?
            </span>
            <Link to="/signup?role=doctor" style={s.stripLink}>
              Register as Doctor
            </Link>
            <span style={{ color: "#475569" }}>•</span>
            <Link to="/signup?role=admin" style={s.stripLink}>
              Register as Admin
            </Link>
            <span style={{ color: "#475569" }}>•</span>
            <Link to="/login" style={s.stripLink}>
              Standard Sign In
            </Link>
          </div>
        </section>

        {/* 4-Step System Architecture Strip */}
        <section className="arogya-grid-4" style={s.workflowGrid}>
          {workflow.map((w) => (
            <div key={w.step} className="arogya-card" style={s.workflowItem}>
              <div style={s.stepNum}>{w.step}</div>
              <div>
                <div style={s.featureTitle}>{w.title}</div>
                <div style={s.featureSub}>{w.desc}</div>
              </div>
            </div>
          ))}
        </section>

        {/* Minimal Footer */}
        <footer style={s.footer}>
          <span>🏥 Arogya OPD System • Role-Based Clinical &amp; Biometric Care</span>
        </footer>
      </div>
    </div>
  );
};

const s = {
  page: {
    alignItems: "flex-start",
    paddingTop: "24px",
    paddingBottom: "36px",
  },
  wrapper: {
    width: "100%",
    maxWidth: "1020px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  topBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    flexWrap: "wrap",
    padding: "4px",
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
    flexWrap: "wrap",
  },
  emergPill: {
    color: "#fca5a5",
    textDecoration: "none",
    fontSize: "0.84rem",
    fontWeight: 700,
    padding: "8px 14px",
    borderRadius: "10px",
    background: "rgba(239, 68, 68, 0.14)",
    border: "1px solid rgba(239, 68, 68, 0.38)",
  },
  dashboardBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 15px",
    borderRadius: "10px",
    fontSize: "0.86rem",
    fontWeight: 700,
  },
  ghostBtn: {
    color: "#cbd5e1",
    fontSize: "0.84rem",
    fontWeight: 600,
    padding: "8px 14px",
    borderRadius: "10px",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(148,163,184,0.22)",
  },
  outlineLink: {
    color: "#e2e8f0",
    textDecoration: "none",
    fontSize: "0.85rem",
    fontWeight: 600,
    padding: "8px 15px",
    borderRadius: "10px",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(148,163,184,0.25)",
  },
  heroCard: {
    padding: "34px 30px",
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
    marginBottom: "16px",
  },
  heroTitle: {
    fontSize: "clamp(1.65rem, 3.2vw, 2.35rem)",
    fontWeight: 800,
    lineHeight: 1.18,
    background: "linear-gradient(135deg, #f8fafc 0%, #7dd3fc 55%, #a5b4fc 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    marginBottom: "10px",
  },
  heroSubtitle: {
    color: "#94a3b8",
    fontSize: "0.95rem",
    maxWidth: "650px",
    margin: "0 auto 26px",
    lineHeight: 1.55,
  },
  portalGrid: {
    gap: "16px",
    textAlign: "left",
    marginBottom: "22px",
  },
  portalBase: {
    borderRadius: "18px",
    padding: "22px",
    display: "flex",
    flexDirection: "column",
  },
  cardCyan: {
    background: "linear-gradient(155deg, rgba(14, 165, 233, 0.13), rgba(15, 23, 42, 0.76))",
    border: "1px solid rgba(56, 189, 248, 0.3)",
  },
  cardEmerald: {
    background: "linear-gradient(155deg, rgba(16, 185, 129, 0.12), rgba(15, 23, 42, 0.76))",
    border: "1px solid rgba(52, 211, 153, 0.3)",
  },
  cardIndigo: {
    background: "linear-gradient(155deg, rgba(99, 102, 241, 0.13), rgba(15, 23, 42, 0.76))",
    border: "1px solid rgba(129, 140, 248, 0.3)",
  },
  cardRose: {
    background: "linear-gradient(155deg, rgba(239, 68, 68, 0.13), rgba(15, 23, 42, 0.76))",
    border: "1px solid rgba(248, 113, 113, 0.34)",
  },
  portalHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    marginBottom: "12px",
  },
  portalIconBase: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.4rem",
  },
  iconCyan: {
    background: "rgba(14, 165, 233, 0.18)",
    border: "1px solid rgba(56, 189, 248, 0.35)",
  },
  iconEmerald: {
    background: "rgba(16, 185, 129, 0.18)",
    border: "1px solid rgba(52, 211, 153, 0.35)",
  },
  iconIndigo: {
    background: "rgba(99, 102, 241, 0.2)",
    border: "1px solid rgba(129, 140, 248, 0.35)",
  },
  iconRose: {
    background: "rgba(239, 68, 68, 0.18)",
    border: "1px solid rgba(248, 113, 113, 0.38)",
  },
  portalBadge: {
    fontSize: "0.7rem",
    fontWeight: 700,
    letterSpacing: "0.08em",
  },
  portalTitle: {
    fontSize: "1.2rem",
    fontWeight: 700,
    color: "#f8fafc",
    marginBottom: "6px",
  },
  portalDesc: {
    fontSize: "0.86rem",
    color: "#94a3b8",
    lineHeight: 1.5,
    marginBottom: "18px",
    flex: 1,
  },
  portalBtn: {
    width: "100%",
    padding: "11px 16px",
    borderRadius: "11px",
    fontSize: "0.92rem",
    fontWeight: 700,
  },
  btnEmerald: {
    width: "100%",
    padding: "11px 16px",
    borderRadius: "11px",
    fontSize: "0.92rem",
    fontWeight: 700,
    border: "none",
    color: "#fff",
    background: "linear-gradient(135deg, #10b981 0%, #0ea5e9 100%)",
    boxShadow: "0 8px 22px rgba(16, 185, 129, 0.26)",
  },
  btnIndigo: {
    width: "100%",
    padding: "11px 16px",
    borderRadius: "11px",
    fontSize: "0.92rem",
    fontWeight: 700,
    border: "none",
    color: "#fff",
    background: "linear-gradient(135deg, #6366f1 0%, #3b82f6 100%)",
    boxShadow: "0 8px 22px rgba(99, 102, 241, 0.28)",
  },
  btnRose: {
    width: "100%",
    padding: "11px 16px",
    borderRadius: "11px",
    fontSize: "0.92rem",
    fontWeight: 700,
    border: "none",
    color: "#fff",
    background: "linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)",
    boxShadow: "0 8px 22px rgba(239, 68, 68, 0.28)",
  },
  bottomStrip: {
    borderTop: "1px solid rgba(148, 163, 184, 0.15)",
    paddingTop: "18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  stripLink: {
    color: "#38bdf8",
    fontSize: "0.85rem",
    fontWeight: 600,
    textDecoration: "none",
  },
  workflowGrid: {
    gap: "12px",
  },
  workflowItem: {
    padding: "14px 16px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  stepNum: {
    fontSize: "0.82rem",
    fontWeight: 800,
    color: "#38bdf8",
    background: "rgba(14, 165, 233, 0.14)",
    border: "1px solid rgba(56, 189, 248, 0.28)",
    borderRadius: "9px",
    padding: "6px 9px",
    flexShrink: 0,
  },
  featureTitle: {
    fontSize: "0.88rem",
    fontWeight: 700,
    color: "#f8fafc",
  },
  featureSub: {
    fontSize: "0.76rem",
    color: "#94a3b8",
  },
  footer: {
    textAlign: "center",
    color: "#64748b",
    fontSize: "0.8rem",
    paddingTop: "4px",
  },
};

export default CoverPage;
