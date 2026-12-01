import React, { useState, useContext, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Login = () => {
  const { login, googleLogin } = useContext(AuthContext);
  const navigate = useNavigate();

  // ✅ use username instead of email
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const GOOGLE_CLIENT_ID =
    process.env.REACT_APP_GOOGLE_CLIENT_ID ||
    "142429608222-nb86ur924btt1b4vkukjgd7rg2f4uki1.apps.googleusercontent.com";

  const handleGoogleResponse = useCallback(async (response) => {
    setLoading(true);
    setError("");
    try {
      const data = await googleLogin(response.credential);
      if (data && data.token) {
        navigate(data.role === "admin" ? "/admin" : "/doctor");
      } else {
        setError(data?.message || "Google sign-in failed.");
      }
    } catch {
      setError("Unable to connect with server for Google Sign-In.");
    } finally {
      setLoading(false);
    }
  }, [googleLogin, navigate]);

  useEffect(() => {
    /* global google */
    const initGoogle = () => {
      const btnEl = document.getElementById("googleSignInBtn");
      if (!window.google?.accounts?.id || !btnEl) return false;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      btnEl.innerHTML = "";
      window.google.accounts.id.renderButton(btnEl, {
        theme: "outline",
        size: "large",
        width: 320,
        text: "continue_with",
        shape: "rectangular",
        logo_alignment: "left",
      });
      return true;
    };

    if (!initGoogle()) {
      const timer = setInterval(() => {
        if (initGoogle()) clearInterval(timer);
      }, 200);
      return () => clearInterval(timer);
    }
  }, [GOOGLE_CLIENT_ID, handleGoogleResponse]);


  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // ✅ send username instead of email
      const response = await login(username, password);

      if (response && response.token) {
        navigate(response.role === "admin" ? "/admin" : "/doctor");
      } else {
        setError(response.message || "Login failed. Please try again.");
      }
    } catch {
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="arogya-auth-page">
      <div className="arogya-auth-card" style={{ maxWidth: "400px" }}>
        <div style={s.logo}>🏥</div>
        <h1 style={s.title}>Arogya — Smart OPD System</h1>
        <p style={s.subtitle}>Sign in to your account</p>

        {error && <div style={s.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={s.form}>

          {/* ✅ Username Field */}
          <label style={s.label}>Username</label>
          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={s.input}
          />

          {/* ✅ Password Field */}
          <label style={s.label}>Password</label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={s.input}
            autoComplete="current-password"
          />

          <button
            type="submit"
            disabled={loading}
            className="arogya-btn-primary"
            style={loading ? { ...s.btn, opacity: 0.7 } : s.btn}
          >
            {loading ? "Signing in…" : "Sign In"}
          </button>
          <p style={{ marginTop: "16px", fontSize: "0.88rem", color: "#718096" }}>
            Don't have an account?{" "}
            <Link to="/signup" style={{ color: "#1a73e8", fontWeight: 600, textDecoration: "none" }}>
              Sign Up here
            </Link>
          </p>
        </form>
        <div style={{ display: "flex", alignItems: "center", margin: "20px 0" }}>
          <div style={{ flex: 1, height: "1px", background: "#e2e8f0" }}></div>
          <span style={{ padding: "0 10px", color: "#a0aec0", fontSize: "0.82rem" }}>OR</span>
          <div style={{ flex: 1, height: "1px", background: "#e2e8f0" }}></div>
        </div>
        <div id="googleSignInBtn" style={{ display: "flex", justifyContent: "center", maxWidth: "100%", overflow: "hidden" }}></div>
        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <Link
            to="/emergency"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              background: "rgba(220,38,38,0.08)",
              border: "1.5px solid rgba(220,38,38,0.3)",
              color: "#dc2626",
              padding: "10px 20px",
              borderRadius: "8px",
              fontWeight: 700,
              fontSize: "0.9rem",
              textDecoration: "none",
            }}
          >
            🚨 Emergency Patient Identification
          </Link>
          <p style={{ color: "#718096", fontSize: "0.78rem", marginTop: "8px" }}>
            No login required for emergency access
          </p>
        </div>
      </div>
    </div>
  );
};

const s = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #1a73e8 0%, #0d47a1 100%)",
  },
  card: {
    background: "#fff",
    borderRadius: "16px",
    padding: "48px 40px",
    width: "100%",
    maxWidth: "400px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
    textAlign: "center",
  },
  logo: { fontSize: "3rem", marginBottom: "12px" },
  title: {
    fontSize: "1.6rem",
    fontWeight: 700,
    color: "#1a202c",
    marginBottom: "6px",
  },
  subtitle: {
    color: "#718096",
    marginBottom: "28px",
    fontSize: "0.95rem",
  },
  error: {
    background: "#fff5f5",
    border: "1px solid #fc8181",
    color: "#c53030",
    padding: "10px 14px",
    borderRadius: "8px",
    marginBottom: "20px",
    fontSize: "0.9rem",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    textAlign: "left",
  },
  label: {
    fontSize: "0.85rem",
    fontWeight: 600,
    color: "#4a5568",
    marginBottom: "6px",
    marginTop: "14px",
  },
  input: {
    padding: "10px 14px",
    border: "1.5px solid #e2e8f0",
    borderRadius: "8px",
    fontSize: "0.95rem",
    outline: "none",
    transition: "border-color 0.2s",
  },
  btn: {
    marginTop: "24px",
    padding: "12px",
    background: "#1a73e8",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "1rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s",
  },
};

export default Login;