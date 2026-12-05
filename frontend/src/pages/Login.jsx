import React, { useState, useContext, useEffect, useCallback } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Login = () => {
  const { login, googleLogin } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const roleParam = (searchParams.get("role") || "").toLowerCase();
  const nextParam = searchParams.get("next") || "";
  const safeNextPaths = ["/admin", "/doctor", "/queue", "/register-patient"];

  const getPostLoginPath = useCallback(
    (userRole) => {
      if (safeNextPaths.includes(nextParam)) {
        if (nextParam === "/admin" && userRole !== "admin") return "/doctor";
        return nextParam;
      }
      return userRole === "admin" ? "/admin" : "/doctor";
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nextParam]
  );

  const isAdminPortal = roleParam === "admin";
  const isDoctorPortal = roleParam === "doctor";
  const isReceptionPortal = roleParam === "reception";

  const portalMeta = isAdminPortal
    ? {
        icon: "👨‍💼",
        badge: "ADMIN PORTAL",
        title: "Admin Sign In",
        subtitle: "Enter your administrator username and password",
        switchLabel: "Switch to Doctor Login",
        switchTo: "/login?role=doctor",
        accent: "#38bdf8",
      }
    : isDoctorPortal
      ? {
          icon: "🩺",
          badge: "DOCTOR PORTAL",
          title: "Doctor Sign In",
          subtitle: "Enter your doctor username and password",
          switchLabel: "Switch to Admin Login",
          switchTo: "/login?role=admin",
          accent: "#34d399",
        }
      : isReceptionPortal
        ? {
            icon: "📋",
            badge: "OPD QUEUE DESK",
            title: "Queue Staff Sign In",
            subtitle: "Sign in to manage live OPD tokens & patient check-in",
            switchLabel: "Switch to Doctor Login",
            switchTo: "/login?role=doctor",
            accent: "#a5b4fc",
          }
        : {
            icon: "🏥",
            badge: "AROGYA PORTAL",
            title: "Arogya",
            subtitle: "Next-Gen Smart OPD Command System",
            switchLabel: "Admin / Doctor Cover",
            switchTo: "/",
            accent: "#38bdf8",
          };

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
        navigate(getPostLoginPath(data.role));
      } else {
        setError(data?.message || "Google sign-in failed.");
      }
    } catch {
      setError("Unable to connect with server for Google Sign-In.");
    } finally {
      setLoading(false);
    }
  }, [googleLogin, navigate, getPostLoginPath]);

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
        theme: "filled_black",
        size: "large",
        width: 320,
        text: "continue_with",
        shape: "pill",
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
      const response = await login(username, password);
      if (response && response.token) {
        navigate(getPostLoginPath(response.role));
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
      <div className="arogya-auth-card" style={{ maxWidth: "430px" }}>
        <div style={s.topNavRow}>
          <Link to="/" style={s.backLink}>
            ← Back to Home
          </Link>
          {(isAdminPortal || isDoctorPortal || isReceptionPortal) && (
            <Link to={portalMeta.switchTo} style={s.switchLink}>
              {portalMeta.switchLabel}
            </Link>
          )}
        </div>

        <div style={s.logoBadge}>{portalMeta.icon}</div>
        <div style={{ ...s.portalPill, color: portalMeta.accent }}>
          {portalMeta.badge}
        </div>
        <h1 style={s.title}>{portalMeta.title}</h1>
        <p style={s.subtitle}>{portalMeta.subtitle}</p>

        {error && <div style={s.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={s.form}>
          <label style={s.label}>Username</label>
          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={s.input}
          />

          <label style={s.label}>Password</label>
          <div style={s.passwordWrap}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ ...s.input, width: "100%", paddingRight: "42px" }}
              autoComplete="current-password"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
              style={s.eyeBtn}
            >
              {showPassword ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="arogya-btn-primary"
            style={loading ? { ...s.btn, opacity: 0.7 } : s.btn}
          >
            {loading ? "Authenticating…" : "Sign In →"}
          </button>

          <p style={s.signupPrompt}>
            Don&apos;t have an account?{" "}
            <Link to="/signup" style={s.link}>
              Create Account
            </Link>
          </p>
        </form>

        <div style={s.dividerRow}>
          <div style={s.dividerLine} />
          <span style={s.dividerText}>OR</span>
          <div style={s.dividerLine} />
        </div>

        <div id="googleSignInBtn" style={{ display: "flex", justifyContent: "center", maxWidth: "100%", overflow: "hidden" }} />

        <div style={{ textAlign: "center", marginTop: "22px" }}>
          <Link to="/emergency" style={s.emergencyBtn}>
            🚨 Emergency Patient Identification
          </Link>
          <p style={{ color: "#94a3b8", fontSize: "0.76rem", marginTop: "8px" }}>
            Instant biometric lookup • No login required
          </p>
        </div>
      </div>
    </div>
  );
};

const s = {
  topNavRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    marginBottom: "18px",
  },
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
  switchLink: {
    color: "#38bdf8",
    fontSize: "0.78rem",
    fontWeight: 600,
    textDecoration: "none",
  },
  portalPill: {
    fontSize: "0.72rem",
    fontWeight: 700,
    letterSpacing: "0.09em",
    marginBottom: "6px",
  },
  logoBadge: {
    width: "60px",
    height: "60px",
    margin: "0 auto 14px",
    borderRadius: "16px",
    background: "linear-gradient(135deg, rgba(14,165,233,0.22), rgba(99,102,241,0.25))",
    border: "1px solid rgba(56,189,248,0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "2rem",
    boxShadow: "0 8px 25px rgba(14,165,233,0.22)",
  },
  title: {
    fontSize: "1.75rem",
    fontWeight: 800,
    background: "linear-gradient(135deg, #f8fafc 0%, #38bdf8 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    marginBottom: "6px",
  },
  subtitle: {
    color: "#94a3b8",
    marginBottom: "24px",
    fontSize: "0.9rem",
  },
  error: {
    background: "rgba(239,68,68,0.14)",
    border: "1px solid rgba(239,68,68,0.45)",
    color: "#fca5a5",
    padding: "10px 14px",
    borderRadius: "10px",
    marginBottom: "18px",
    fontSize: "0.88rem",
    textAlign: "left",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    textAlign: "left",
  },
  label: {
    fontSize: "0.82rem",
    fontWeight: 600,
    color: "#cbd5e1",
    marginBottom: "6px",
    marginTop: "12px",
  },
  input: {
    padding: "11px 14px",
    borderRadius: "10px",
    fontSize: "0.94rem",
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
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  btn: {
    marginTop: "22px",
    padding: "12px",
    borderRadius: "10px",
    fontSize: "0.98rem",
    fontWeight: 700,
  },
  signupPrompt: {
    marginTop: "16px",
    fontSize: "0.86rem",
    color: "#94a3b8",
    textAlign: "center",
  },
  link: {
    color: "#38bdf8",
    fontWeight: 600,
    textDecoration: "none",
  },
  dividerRow: {
    display: "flex",
    alignItems: "center",
    margin: "20px 0",
  },
  dividerLine: {
    flex: 1,
    height: "1px",
    background: "rgba(148,163,184,0.2)",
  },
  dividerText: {
    padding: "0 12px",
    color: "#64748b",
    fontSize: "0.78rem",
    fontWeight: 600,
    letterSpacing: "0.08em",
  },
  emergencyBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(239,68,68,0.14)",
    border: "1px solid rgba(239,68,68,0.42)",
    color: "#fca5a5",
    padding: "10px 18px",
    borderRadius: "10px",
    fontWeight: 700,
    fontSize: "0.88rem",
    textDecoration: "none",
  },
};

export default Login;
