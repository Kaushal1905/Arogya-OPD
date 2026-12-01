import React, { useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const styles = {
  brand: {
    fontWeight: 700,
    fontSize: "1.2rem",
    color: "#fff",
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
  },
  link: { color: "#fff", textDecoration: "none", fontSize: "0.95rem", opacity: 0.92 },
  mobileLink: {
    color: "#fff",
    textDecoration: "none",
    fontSize: "0.98rem",
    padding: "8px 10px",
    borderRadius: "6px",
    background: "rgba(255,255,255,0.08)",
  },
  btn: {
    background: "rgba(255,255,255,0.2)",
    border: "1px solid rgba(255,255,255,0.4)",
    color: "#fff",
    padding: "6px 14px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "0.9rem",
  },
  emergencyBtn: {
    background: "rgba(220,38,38,0.88)",
    border: "1px solid rgba(255,100,100,0.5)",
    color: "#fff",
    padding: "6px 14px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "0.88rem",
    fontWeight: 700,
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "5px",
  },
};

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/");
  };

  const closeMenu = () => setMenuOpen(false);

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
              <Link to="/admin" style={styles.link}>Dashboard</Link>
              <Link to="/register-patient" style={styles.link}>Register Patient</Link>
            </>
          )}
          {user && <Link to="/queue" style={styles.link}>Queue</Link>}
          {user?.role === "doctor" && (
            <Link to="/doctor" style={styles.link}>Consultations</Link>
          )}
          <Link to="/emergency" style={styles.emergencyBtn}>🚨 Emergency</Link>
          <span style={{ fontSize: "0.9rem", opacity: 0.9 }}>👤 {user?.name}</span>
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
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "6px" }}>
            <span style={{ fontSize: "0.9rem", opacity: 0.9 }}>👤 {user?.name}</span>
            <button style={styles.btn} onClick={handleLogout}>Logout</button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
