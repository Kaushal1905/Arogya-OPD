import React, { useEffect, useState, useCallback } from "react";
import Navbar from "../components/Navbar";
import { getQueue, addToQueue, callNext } from "../services/queueService";
import { searchPatient, getPatientById } from "../services/patientService";
import { getPatientHistory } from "../services/medicalService";

const QueuePage = () => {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ patient_id: "", name: "", priority: "normal" });
  const [error, setError] = useState("");
  const [lastCalled, setLastCalled] = useState(null);

  // Patient Details state
  const [patientSearch, setPatientSearch] = useState("");
  const [patientLoading, setPatientLoading] = useState(false);
  const [patientResult, setPatientResult] = useState(null);
  const [patientHistory, setPatientHistory] = useState([]);
  const [patientError, setPatientError] = useState("");
  const [showHistory, setShowHistory] = useState(false);

  const handlePatientSearch = async (e) => {
    e.preventDefault();
    if (!patientSearch.trim()) return;
    setPatientLoading(true);
    setPatientError("");
    setPatientResult(null);
    setPatientHistory([]);
    setShowHistory(false);
    try {
      let patient = null;
      try {
        const res = await getPatientById(patientSearch.trim());
        patient = res.patient || res;
      } catch {
        const res = await searchPatient(patientSearch.trim());
        const list = res.results || res.patients || res;
        patient = Array.isArray(list) ? list[0] : list;
      }
      if (!patient) {
        setPatientError("No patient found.");
        return;
      }
      setPatientResult(patient);
      const pid = patient.patient_id || patient._id;
      try {
        const hist = await getPatientHistory(pid);
        setPatientHistory(Array.isArray(hist) ? hist : []);
      } catch {
        setPatientHistory([]);
      }
    } catch {
      setPatientError("Patient not found. Check the ID or name.");
    } finally {
      setPatientLoading(false);
    }
  };

  const fmtDate = (d) => {
    try {
      return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    } catch {
      return d || "—";
    }
  };

  const fmt = (v) => v || "—";

  const loadQueue = useCallback(async () => {
    try {
      const data = await getQueue();
      setQueue(Array.isArray(data) ? data : []);
    } catch {
      setError("Failed to load queue.");
    }
  }, []);

  useEffect(() => {
    loadQueue();
    const interval = setInterval(loadQueue, 10000);
    return () => clearInterval(interval);
  }, [loadQueue]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.patient_id || !form.name) return;
    setLoading(true);
    setError("");
    try {
      await addToQueue(form.patient_id, form.name, form.priority);
      setForm({ patient_id: "", name: "", priority: "normal" });
      await loadQueue();
    } catch {
      setError("Failed to add patient to queue.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFillAndQueue = async (priority = "normal") => {
    if (!patientResult) return;
    setLoading(true);
    setError("");
    try {
      await addToQueue(
        patientResult.patient_id,
        patientResult.full_name || patientResult.name,
        priority
      );
      await loadQueue();
    } catch {
      setError("Failed to add patient to queue.");
    } finally {
      setLoading(false);
    }
  };

  const handleCallNext = async () => {
    try {
      const res = await callNext();
      if (res.data) setLastCalled(res.data);
      await loadQueue();
    } catch {
      setError("Failed to call next patient.");
    }
  };

  return (
    <>
      <Navbar />
      <div style={s.page}>
        <div style={s.container}>
          <div className="arogya-top-row" style={{ marginBottom: "18px" }}>
            <div>
              <div style={s.liveBadge}>
                <span className="arogya-live-dot" />
                AUTO-SYNC EVERY 10s
              </div>
              <h2 style={s.pageTitle}>OPD Queue Management</h2>
            </div>
            <button style={s.refreshBtn} onClick={loadQueue}>
              ↻ Refresh Queue
            </button>
          </div>

          {error && <div style={s.error}>{error}</div>}

          {lastCalled && (
            <div style={s.calledBanner}>
              <span>
                🔔 Now Calling: <strong>{lastCalled.name}</strong> — Token{" "}
                <strong style={{ color: "#38bdf8" }}>#{lastCalled.token}</strong>
              </span>
              <button style={s.dismissBtn} onClick={() => setLastCalled(null)}>
                ✕
              </button>
            </div>
          )}

          {/* ── Patient Details Lookup ── */}
          <div className="arogya-card" style={{ ...s.card, marginBottom: "20px" }}>
            <h3 style={s.sectionTitle}>🔍 Quick Patient Lookup</h3>
            <form onSubmit={handlePatientSearch} className="arogya-search-row" style={{ marginBottom: 0 }}>
              <input
                style={{ ...s.input, flex: 1, minWidth: "200px" }}
                placeholder="Enter Patient ID or Name"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
              />
              <button
                type="submit"
                disabled={patientLoading}
                className="arogya-btn-primary"
                style={{ ...s.addBtn, marginTop: 0, padding: "10px 22px", whiteSpace: "nowrap" }}
              >
                {patientLoading ? "Searching…" : "Search"}
              </button>
            </form>

            {patientError && <div style={{ ...s.error, marginTop: "12px", marginBottom: 0 }}>{patientError}</div>}

            {patientResult && (
              <div style={pd.resultWrap}>
                <div style={pd.header}>
                  <div style={pd.avatar}>
                    {(patientResult.full_name || patientResult.name || "?")[0].toUpperCase()}
                  </div>
                  <div>
                    <div style={pd.name}>{fmt(patientResult.full_name || patientResult.name)}</div>
                    <div style={pd.pid}>{fmt(patientResult.patient_id)}</div>
                  </div>
                  <div style={pd.bloodBadge}>{fmt(patientResult.blood_group)}</div>
                </div>

                <div style={pd.grid}>
                  {[
                    ["Age", patientResult.age ? `${patientResult.age} yrs` : "—"],
                    ["Gender", patientResult.gender],
                    ["Contact", patientResult.contact_number],
                    ["Emergency Contact", patientResult.emergency_contact],
                    ["Email", patientResult.email],
                    ["Registered", fmtDate(patientResult.created_at || patientResult.registered_at)],
                  ].map(([label, val]) => (
                    <div key={label} style={pd.infoBox}>
                      <div style={pd.infoLabel}>{label}</div>
                      <div style={pd.infoValue}>{fmt(val)}</div>
                    </div>
                  ))}
                </div>

                {patientResult.medical_history && patientResult.medical_history.trim() && (
                  <div style={pd.regNotesBox}>
                    <div style={pd.regNotesTitle}>📋 Registration Notes (Allergies / Chronic Conditions)</div>
                    <div style={pd.regNotesText}>{patientResult.medical_history}</div>
                  </div>
                )}

                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "10px" }}>
                  <button
                    type="button"
                    className="arogya-btn-primary"
                    style={pd.quickQueueBtn}
                    onClick={() => handleQuickFillAndQueue("normal")}
                    disabled={loading}
                  >
                    + Queue Normal
                  </button>
                  <button
                    type="button"
                    style={{ ...pd.quickQueueBtn, background: "linear-gradient(135deg, #ef4444, #b91c1c)", border: "none" }}
                    onClick={() => handleQuickFillAndQueue("emergency")}
                    disabled={loading}
                  >
                    🚨 Queue Emergency
                  </button>
                  <button style={pd.histBtn} onClick={() => setShowHistory((p) => !p)}>
                    {showHistory ? "▲ Hide" : "▼ Show"} Medical History ({patientHistory.length})
                  </button>
                </div>

                {showHistory && (
                  <div style={{ marginTop: "12px" }}>
                    {patientHistory.length === 0 ? (
                      <div style={pd.noHist}>No medical history found.</div>
                    ) : (
                      patientHistory.map((rec, i) => (
                        <div key={i} style={pd.histItem}>
                          <div style={pd.histDate}>📅 {fmtDate(rec.date)}</div>
                          {rec.symptoms && (
                            <div style={pd.histField}>
                              <span style={pd.histLabel}>Symptoms: </span>
                              {rec.symptoms}
                            </div>
                          )}
                          {rec.diagnosis && (
                            <div style={pd.histField}>
                              <span style={pd.histLabel}>Diagnosis: </span>
                              {rec.diagnosis}
                            </div>
                          )}
                          {rec.prescription && (
                            <div style={pd.histField}>
                              <span style={pd.histLabel}>Prescription: </span>
                              {rec.prescription}
                            </div>
                          )}
                          {rec.notes && (
                            <div style={pd.histField}>
                              <span style={pd.histLabel}>Notes: </span>
                              {rec.notes}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="arogya-queue-layout">
            {/* Add to Queue */}
            <div className="arogya-card" style={s.card}>
              <h3 style={s.sectionTitle}>➕ Add Patient to Queue</h3>
              <form onSubmit={handleAdd} style={s.form}>
                <label style={s.label}>Patient ID</label>
                <input
                  style={s.input}
                  placeholder="OPD-2026-XXXXXX"
                  value={form.patient_id}
                  onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
                  required
                />
                <label style={s.label}>Patient Name</label>
                <input
                  style={s.input}
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
                <label style={s.label}>Priority</label>
                <select
                  style={s.input}
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  <option value="normal">✅ Normal</option>
                  <option value="emergency">🚨 Emergency</option>
                </select>
                <button type="submit" disabled={loading} className="arogya-btn-primary" style={s.addBtn}>
                  {loading ? "Adding…" : "Add to Queue"}
                </button>
              </form>
            </div>

            {/* Queue List */}
            <div className="arogya-card" style={s.card}>
              <div style={{ ...s.queueHeader, flexWrap: "wrap", gap: "10px" }}>
                <h3 style={{ ...s.sectionTitle, marginBottom: 0 }}>📋 Live Queue ({queue.length})</h3>
                <button style={s.nextBtn} onClick={handleCallNext} disabled={queue.length === 0}>
                  Call Next ▶
                </button>
              </div>

              {queue.length === 0 ? (
                <div style={s.empty}>Queue is currently empty</div>
              ) : (
                queue.map((patient, idx) => (
                  <div
                    key={`${patient.patient_id}-${patient.token}`}
                    style={{
                      ...s.queueItem,
                      ...(idx === 0 ? s.firstItem : {}),
                      ...(patient.priority === "emergency" ? s.emergItem : {}),
                    }}
                  >
                    <div style={s.tokenBadge}>#{patient.token}</div>
                    <div style={s.patientInfo}>
                      <div style={s.patientName}>
                        {patient.name}
                        {idx === 0 && <span style={s.upNextTag}>UP NEXT</span>}
                      </div>
                      <div style={s.patientId}>{patient.patient_id}</div>
                    </div>
                    <div
                      style={{
                        ...s.priorityBadge,
                        ...(patient.priority === "emergency" ? s.emergBadge : s.normalBadge),
                      }}
                    >
                      {patient.priority === "emergency" ? "🚨 Emergency" : "✅ Normal"}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const s = {
  page: { minHeight: "100vh", padding: "28px 16px" },
  container: { maxWidth: "1020px", margin: "0 auto" },
  liveBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    fontSize: "0.72rem",
    fontWeight: 700,
    letterSpacing: "0.1em",
    color: "#34d399",
    background: "rgba(16,185,129,0.12)",
    border: "1px solid rgba(16,185,129,0.3)",
    padding: "4px 10px",
    borderRadius: "20px",
    marginBottom: "8px",
  },
  pageTitle: { fontSize: "1.65rem", fontWeight: 800, color: "#f8fafc" },
  refreshBtn: {
    padding: "9px 16px",
    background: "rgba(15,23,42,0.7)",
    color: "#cbd5e1",
    border: "1px solid rgba(148,163,184,0.28)",
    borderRadius: "10px",
    fontWeight: 600,
    fontSize: "0.86rem",
  },
  error: {
    background: "rgba(239,68,68,0.14)",
    border: "1px solid rgba(239,68,68,0.4)",
    color: "#fca5a5",
    padding: "10px 14px",
    borderRadius: "10px",
    marginBottom: "16px",
    fontSize: "0.9rem",
  },
  calledBanner: {
    background: "rgba(14,165,233,0.16)",
    border: "1px solid rgba(14,165,233,0.4)",
    color: "#e0f2fe",
    padding: "13px 18px",
    borderRadius: "12px",
    marginBottom: "20px",
    fontWeight: 500,
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  dismissBtn: {
    marginLeft: "auto",
    background: "none",
    border: "none",
    color: "#38bdf8",
    fontSize: "1rem",
    fontWeight: 700,
  },
  card: { padding: "24px" },
  sectionTitle: { fontSize: "1rem", fontWeight: 700, color: "#e2e8f0", marginBottom: "16px" },
  form: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontSize: "0.82rem", fontWeight: 600, color: "#cbd5e1", marginTop: "8px" },
  input: { padding: "10px 12px", borderRadius: "10px", fontSize: "0.92rem" },
  addBtn: { marginTop: "14px", padding: "11px", borderRadius: "10px", fontWeight: 700 },
  queueHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" },
  nextBtn: {
    padding: "8px 18px",
    background: "linear-gradient(135deg, #10b981, #059669)",
    color: "#fff",
    border: "none",
    borderRadius: "9px",
    fontWeight: 700,
    boxShadow: "0 4px 14px rgba(16,185,129,0.3)",
  },
  empty: { textAlign: "center", color: "#64748b", padding: "40px 0", fontSize: "0.95rem" },
  queueItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 14px",
    borderRadius: "12px",
    marginBottom: "10px",
    background: "rgba(9,14,29,0.7)",
    border: "1px solid rgba(148,163,184,0.14)",
  },
  firstItem: {
    background: "rgba(14,165,233,0.14)",
    border: "1px solid rgba(14,165,233,0.45)",
    boxShadow: "0 6px 20px rgba(14,165,233,0.15)",
  },
  emergItem: {
    borderColor: "rgba(239,68,68,0.4)",
  },
  tokenBadge: {
    width: "40px",
    height: "40px",
    background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
    color: "#fff",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 800,
    fontSize: "0.86rem",
    flexShrink: 0,
  },
  patientInfo: { flex: 1, minWidth: 0 },
  patientName: {
    fontWeight: 700,
    color: "#f8fafc",
    fontSize: "0.95rem",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },
  upNextTag: {
    fontSize: "0.66rem",
    fontWeight: 800,
    letterSpacing: "0.08em",
    background: "rgba(16,185,129,0.2)",
    color: "#34d399",
    border: "1px solid rgba(16,185,129,0.4)",
    padding: "2px 7px",
    borderRadius: "10px",
  },
  patientId: { fontSize: "0.78rem", color: "#94a3b8", marginTop: "2px" },
  priorityBadge: { padding: "5px 11px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 700, whiteSpace: "nowrap" },
  emergBadge: {
    background: "rgba(239,68,68,0.18)",
    color: "#fca5a5",
    border: "1px solid rgba(239,68,68,0.4)",
  },
  normalBadge: {
    background: "rgba(16,185,129,0.15)",
    color: "#6ee7b7",
    border: "1px solid rgba(16,185,129,0.35)",
  },
};

const pd = {
  resultWrap: {
    marginTop: "16px",
    background: "rgba(9,14,29,0.65)",
    borderRadius: "14px",
    padding: "18px",
    border: "1px solid rgba(148,163,184,0.18)",
  },
  header: { display: "flex", alignItems: "center", gap: "14px", marginBottom: "16px", flexWrap: "wrap" },
  avatar: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 800,
    fontSize: "1.2rem",
    flexShrink: 0,
  },
  name: { fontWeight: 700, fontSize: "1.05rem", color: "#f8fafc" },
  pid: { fontSize: "0.8rem", color: "#94a3b8", marginTop: "2px" },
  bloodBadge: {
    marginLeft: "auto",
    background: "rgba(239,68,68,0.16)",
    border: "1px solid rgba(239,68,68,0.4)",
    color: "#fca5a5",
    padding: "4px 12px",
    borderRadius: "20px",
    fontWeight: 700,
    fontSize: "0.88rem",
  },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "10px", marginBottom: "14px" },
  infoBox: {
    background: "rgba(15,23,42,0.8)",
    borderRadius: "10px",
    padding: "10px 12px",
    border: "1px solid rgba(148,163,184,0.14)",
  },
  infoLabel: { fontSize: "0.7rem", color: "#94a3b8", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "3px" },
  infoValue: { fontSize: "0.9rem", fontWeight: 600, color: "#f8fafc" },
  quickQueueBtn: {
    padding: "7px 14px",
    borderRadius: "8px",
    fontSize: "0.82rem",
    fontWeight: 700,
    color: "#fff",
  },
  histBtn: {
    background: "rgba(148,163,184,0.12)",
    border: "1px solid rgba(148,163,184,0.28)",
    borderRadius: "8px",
    padding: "7px 14px",
    fontSize: "0.82rem",
    color: "#cbd5e1",
    fontWeight: 600,
  },
  histItem: {
    background: "rgba(15,23,42,0.8)",
    borderRadius: "10px",
    padding: "12px 14px",
    marginBottom: "8px",
    border: "1px solid rgba(148,163,184,0.14)",
    borderLeft: "3px solid #0ea5e9",
  },
  histDate: { fontSize: "0.78rem", color: "#38bdf8", marginBottom: "6px", fontWeight: 700 },
  histField: { fontSize: "0.88rem", color: "#cbd5e1", marginBottom: "3px" },
  histLabel: { fontWeight: 600, color: "#f8fafc" },
  noHist: { textAlign: "center", color: "#94a3b8", padding: "16px 0", fontSize: "0.9rem" },
  regNotesBox: {
    background: "rgba(245,158,11,0.12)",
    border: "1px solid rgba(245,158,11,0.3)",
    borderLeft: "3px solid #f59e0b",
    borderRadius: "10px",
    padding: "12px 14px",
    marginBottom: "12px",
  },
  regNotesTitle: { fontSize: "0.75rem", fontWeight: 700, color: "#fbbf24", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.5px" },
  regNotesText: { fontSize: "0.9rem", color: "#fde68a", lineHeight: "1.5", whiteSpace: "pre-wrap" },
};

export default QueuePage;
