import React, { useContext, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const styles = {
  brand: {
    fontWeight: 800,
    fontSize: "1.22rem",
    color: "#fff",
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    gap: "10px",
    letterSpacing: "-0.02em",
  },
  brandBadge: {
    width: "34px",
    height: "34px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.05rem",
    boxShadow: "0 4px 14px rgba(14, 165, 233, 0.35)",
  },
  mobileLink: {
    color: "#e2e8f0",
    textDecoration: "none",
    fontSize: "0.95rem",
    fontWeight: 500,
    padding: "10px 12px",
    borderRadius: "10px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(148,163,184,0.12)",
  },
  userPill: {
    fontSize: "0.82rem",
    fontWeight: 600,
    color: "#e2e8f0",
    background: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(148,163,184,0.2)",
    padding: "6px 12px",
    borderRadius: "20px",
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
  },
  roleTag: {
    fontSize: "0.68rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "#38bdf8",
    background: "rgba(14, 165, 233, 0.16)",
    padding: "2px 7px",
    borderRadius: "999px",
  },
  btn: {
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(148,163,184,0.25)",
    color: "#f8fafc",
    padding: "6px 14px",
    borderRadius: "9px",
    cursor: "pointer",
    fontSize: "0.86rem",
    fontWeight: 600,
  },
  emergencyBtn: {
    background: "linear-gradient(135deg, #ef4444, #b91c1c)",
    border: "1px solid rgba(248,113,113,0.45)",
    color: "#fff",
    padding: "7px 14px",
    borderRadius: "9px",
    cursor: "pointer",
    fontSize: "0.85rem",
    fontWeight: 700,
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    boxShadow: "0 4px 14px rgba(239,68,68,0.35)",
  },
};

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/");
  };

  const closeMenu = () => setMenuOpen(false);
  const navClass = (path) =>
    `arogya-nav-link ${location.pathname === path ? "active" : ""}`;

  return (
    <nav className="arogya-nav">
      <div className="arogya-nav-bar">
        <Link
          to={user?.role === "admin" ? "/admin" : "/doctor"}
          style={styles.brand}
          onClick={closeMenu}
        >
          <span style={styles.brandBadge}>🏥</span>
          <span>Arogya</span>
        </Link>

        {/* Desktop Links */}
        <div className="arogya-nav-links">
          {user?.role === "admin" && (
            <>
              <Link to="/admin" className={navClass("/admin")}>Dashboard</Link>
              <Link to="/register-patient" className={navClass("/register-patient")}>Register Patient</Link>
            </>
          )}
          {user && <Link to="/queue" className={navClass("/queue")}>Queue</Link>}
          {user?.role === "doctor" && (
            <Link to="/doctor" className={navClass("/doctor")}>Consultations</Link>
          )}
          <Link to="/emergency" style={styles.emergencyBtn}>🚨 Emergency</Link>
          <Link to="/profile" style={{ ...styles.userPill, textDecoration: "none" }} title="My Profile">
            <span className="arogya-live-dot" />
            <span>{user?.name}</span>
            <span style={styles.roleTag}>{user?.role}</span>
          </Link>
          <button style={styles.btn} onClick={handleLogout}>Logout</button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          className="arogya-nav-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="arogya-nav-mobile">
          {user?.role === "admin" && (
            <>
              <Link to="/admin" style={styles.mobileLink} onClick={closeMenu}>Dashboard</Link>
              <Link to="/register-patient" style={styles.mobileLink} onClick={closeMenu}>Register Patient</Link>
            </>
          )}
          {user && (
            <Link to="/queue" style={styles.mobileLink} onClick={closeMenu}>Queue</Link>
          )}
          {user?.role === "doctor" && (
            <Link to="/doctor" style={styles.mobileLink} onClick={closeMenu}>Consultations</Link>
          )}
          <Link to="/emergency" style={styles.emergencyBtn} onClick={closeMenu}>🚨 Emergency</Link>
          <Link to="/profile" style={styles.mobileLink} onClick={closeMenu}>👤 My Profile</Link>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "8px" }}>
            <span style={styles.userPill}>
              <span className="arogya-live-dot" />
              {user?.name}
            </span>
            <button style={styles.btn} onClick={handleLogout}>Logout</button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
