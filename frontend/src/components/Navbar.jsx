import React, { useContext, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const styles = {
  brand: {
    fontWeight: 800,
    fontSize: "1.2rem",
    color: "#fff",
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    letterSpacing: "-0.02em",
  },
  mobileLink: {
    color: "#e2e8f0",
    textDecoration: "none",
    fontSize: "0.95rem",
    fontWeight: 500,
    padding: "9px 12px",
    borderRadius: "8px",
    background: "rgba(255,255,255,0.06)",
  },
  userPill: {
    fontSize: "0.84rem",
    fontWeight: 600,
    color: "#e2e8f0",
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.12)",
    padding: "5px 11px",
    borderRadius: "20px",
  },
  btn: {
    background: "rgba(255,255,255,0.12)",
    border: "1px solid rgba(255,255,255,0.22)",
    color: "#fff",
    padding: "6px 14px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "0.88rem",
    fontWeight: 600,
  },
  emergencyBtn: {
    background: "linear-gradient(135deg, #dc2626, #b91c1c)",
    border: "1px solid rgba(248,113,113,0.45)",
    color: "#fff",
    padding: "6px 14px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "0.86rem",
    fontWeight: 700,
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "5px",
    boxShadow: "0 2px 10px rgba(220,38,38,0.35)",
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
          🏥 Arogya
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
          <span style={styles.userPill}>👤 {user?.name}</span>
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
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "8px" }}>
            <span style={styles.userPill}>👤 {user?.name}</span>
            <button style={styles.btn} onClick={handleLogout}>Logout</button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
