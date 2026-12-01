import React, { useState, useEffect, useCallback } from "react";
import Navbar from "../components/Navbar";
import { getPatientHistory, addMedicalRecord } from "../services/medicalService";
import { getPatientById } from "../services/patientService";
import { getQueue, callNext } from "../services/queueService";

const DoctorDashboard = () => {
  const [patientId, setPatientId] = useState("");
  const [patient, setPatient] = useState(null);
  const [history, setHistory] = useState([]);
  const [queue, setQueue] = useState([]);
  const [form, setForm] = useState({ symptoms: "", diagnosis: "", prescription: "", notes: "" });
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadQueue = useCallback(async () => {
    try {
      const q = await getQueue();
      setQueue(Array.isArray(q) ? q : []);
    } catch {
      // ignore silent poll errors
    }
  }, []);

  useEffect(() => {
    loadQueue();
    const timer = setInterval(loadQueue, 12000);
    return () => clearInterval(timer);
  }, [loadQueue]);

  const loadPatientById = async (targetId) => {
    const cleanId = (targetId || "").trim();
    if (!cleanId) return;
    setPatientId(cleanId);
    setLoadingSearch(true);
    setError("");
    setSuccess("");
    setPatient(null);
    setHistory([]);
    try {
      const [patientData, historyData] = await Promise.all([
        getPatientById(cleanId),
        getPatientHistory(cleanId),
      ]);
      setPatient(patientData);
      setHistory(Array.isArray(historyData) ? historyData : []);
    } catch {
      setError("Patient not found. Please check the ID.");
    } finally {
      setLoadingSearch(false);
    }
  };

  const handleCallNext = async () => {
    setError("");
    try {
      const res = await callNext();
      if (res?.data?.patient_id) {
        await loadPatientById(res.data.patient_id);
        await loadQueue();
      } else {
        setError("Queue is currently empty.");
      }
    } catch {
      setError("Failed to call next patient from queue.");
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!patient) return;
    if (!form.symptoms || !form.diagnosis || !form.prescription) {
      setError("Symptoms, diagnosis, and prescription are required.");
      return;
    }
    setLoadingSave(true);
    setError("");
    setSuccess("");
    try {
      await addMedicalRecord({ patient_id: patient.patient_id, ...form });
      setSuccess("Medical record saved successfully!");
      setForm({ symptoms: "", diagnosis: "", prescription: "", notes: "" });
      const updated = await getPatientHistory(patient.patient_id);
      setHistory(Array.isArray(updated) ? updated : []);
    } catch {
      setError("Failed to save record. Please try again.");
    } finally {
      setLoadingSave(false);
    }
  };

  return (
    <>
      <Navbar />
      <div style={s.page}>
        <div style={s.container}>
          <div className="arogya-top-row">
            <div>
              <div style={s.liveBadge}>
                <span className="arogya-live-dot" />
                LIVE CONSULTATION WORKSPACE
              </div>
              <h2 style={s.pageTitle}>Doctor Dashboard</h2>
            </div>
            <button
              style={s.callNextBtn}
              onClick={handleCallNext}
              disabled={queue.length === 0}
            >
              ▶ Call Next Patient ({queue.length} waiting)
            </button>
          </div>

          {/* Interactive Live Waiting Queue Strip */}
          {queue.length > 0 && (
            <div className="arogya-card" style={s.card}>
              <h3 style={s.sectionTitle}>⚡ Waiting OPD Queue (Click to inspect patient)</h3>
              <div style={s.queueStrip}>
                {queue.slice(0, 6).map((q) => (
                  <button
                    key={q.token}
                    type="button"
                    className="arogya-queue-chip"
                    onClick={() => loadPatientById(q.patient_id)}
                  >
                    <span style={s.chipToken}>#{q.token}</span>
                    <div style={{ textAlign: "left" }}>
                      <div style={{ fontWeight: 700, fontSize: "0.88rem" }}>{q.name}</div>
                      <div style={{ fontSize: "0.74rem", color: "#94a3b8" }}>{q.patient_id}</div>
                    </div>
                    {q.priority === "emergency" && (
                      <span style={s.emergPill}>🚨</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search */}
          <div className="arogya-card" style={s.card}>
            <h3 style={s.sectionTitle}>🔍 Find Patient</h3>
            <div className="arogya-search-row" style={{ marginBottom: 0 }}>
              <input
                style={s.input}
                type="text"
                placeholder="Enter Patient ID (e.g. OPD-2026-ABC123)"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && loadPatientById(patientId)}
              />
              <button
                className="arogya-btn-primary"
                style={s.btn}
                onClick={() => loadPatientById(patientId)}
                disabled={loadingSearch}
              >
                {loadingSearch ? "Searching…" : "Search"}
              </button>
            </div>
            {error && <div style={s.error}>{error}</div>}
          </div>

          {/* Patient Info */}
          {patient && (
            <div className="arogya-card" style={s.card}>
              <h3 style={s.sectionTitle}>👤 Patient Details</h3>
              <div className="arogya-grid-3">
                {[
                  ["Patient ID", patient.patient_id],
                  ["Name", patient.full_name],
                  ["Age", patient.age],
                  ["Gender", patient.gender],
                  ["Blood Group", patient.blood_group || "—"],
                  ["Contact", patient.contact_number],
                ].map(([label, value]) => (
                  <div key={label} style={s.infoItem}>
                    <span style={s.infoLabel}>{label}</span>
                    <span style={s.infoValue}>{value}</span>
                  </div>
                ))}
              </div>
              {patient.medical_history && (
                <div style={s.note}>
                  <strong>Medical History:</strong> {patient.medical_history}
                </div>
              )}
            </div>
          )}

          {/* Add Record */}
          {patient && (
            <div className="arogya-card" style={s.card}>
              <h3 style={s.sectionTitle}>📋 Add Consultation Record</h3>
              {success && <div style={s.successMsg}>{success}</div>}
              <div className="arogya-grid-2">
                <div style={s.fieldWrap}>
                  <label style={s.label}>Symptoms *</label>
                  <textarea style={s.textarea} name="symptoms" placeholder="Describe symptoms…" value={form.symptoms} onChange={handleChange} />
                </div>
                <div style={s.fieldWrap}>
                  <label style={s.label}>Diagnosis *</label>
                  <textarea style={s.textarea} name="diagnosis" placeholder="Diagnosis…" value={form.diagnosis} onChange={handleChange} />
                </div>
                <div style={s.fieldWrap}>
                  <label style={s.label}>Prescription *</label>
                  <textarea style={s.textarea} name="prescription" placeholder="Medications prescribed…" value={form.prescription} onChange={handleChange} />
                </div>
                <div style={s.fieldWrap}>
                  <label style={s.label}>Notes</label>
                  <textarea style={s.textarea} name="notes" placeholder="Additional notes…" value={form.notes} onChange={handleChange} />
                </div>
              </div>
              <button style={s.saveBtn} onClick={handleSubmit} disabled={loadingSave}>
                {loadingSave ? "Saving…" : "💾 Save Record"}
              </button>
            </div>
          )}

          {/* History */}
          {history.length > 0 && (
            <div className="arogya-card" style={s.card}>
              <h3 style={s.sectionTitle}>📁 Medical History ({history.length} records)</h3>
              {history.map((item) => (
                <div key={item._id} style={s.historyItem}>
                  <div style={s.historyDate}>
                    {item.date
                      ? new Date(item.date).toLocaleDateString("en-IN", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "—"}
                  </div>
                  <div style={s.historyGrid}>
                    {[
                      ["Symptoms", item.symptoms],
                      ["Diagnosis", item.diagnosis],
                      ["Prescription", item.prescription],
                      ["Notes", item.notes],
                    ].map(([label, val]) =>
                      val ? (
                        <div key={label}>
                          <span style={s.histLabel}>{label}:</span> {val}
                        </div>
                      ) : null
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

const s = {
  page: { minHeight: "100vh", padding: "28px 16px" },
  container: { maxWidth: "960px", margin: "0 auto" },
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
  callNextBtn: {
    padding: "10px 20px",
    background: "linear-gradient(135deg, #10b981, #059669)",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontWeight: 700,
    fontSize: "0.9rem",
    boxShadow: "0 6px 20px rgba(16,185,129,0.3)",
  },
  card: { padding: "24px", marginBottom: "20px" },
  sectionTitle: { fontSize: "1rem", fontWeight: 700, color: "#e2e8f0", marginBottom: "16px" },
  queueStrip: { display: "flex", gap: "10px", flexWrap: "wrap" },
  chipToken: {
    background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
    color: "#fff",
    fontWeight: 800,
    fontSize: "0.78rem",
    padding: "5px 9px",
    borderRadius: "8px",
  },
  emergPill: { fontSize: "0.9rem", marginLeft: "4px" },
  input: { flex: 1, padding: "10px 14px", borderRadius: "10px", fontSize: "0.95rem" },
  btn: { padding: "10px 22px", borderRadius: "10px", fontWeight: 700 },
  error: {
    marginTop: "12px",
    background: "rgba(239,68,68,0.14)",
    border: "1px solid rgba(239,68,68,0.4)",
    color: "#fca5a5",
    padding: "10px 14px",
    borderRadius: "10px",
    fontSize: "0.88rem",
  },
  successMsg: {
    background: "rgba(16,185,129,0.15)",
    border: "1px solid rgba(16,185,129,0.4)",
    color: "#6ee7b7",
    padding: "10px 14px",
    borderRadius: "10px",
    marginBottom: "14px",
    fontSize: "0.88rem",
  },
  infoItem: {
    background: "rgba(9,14,29,0.7)",
    border: "1px solid rgba(148,163,184,0.14)",
    borderRadius: "10px",
    padding: "10px 14px",
    display: "flex",
    flexDirection: "column",
  },
  infoLabel: { fontSize: "0.72rem", color: "#94a3b8", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" },
  infoValue: { fontSize: "0.95rem", fontWeight: 600, color: "#f8fafc", marginTop: "3px" },
  note: {
    marginTop: "14px",
    padding: "12px 14px",
    background: "rgba(245,158,11,0.12)",
    border: "1px solid rgba(245,158,11,0.3)",
    borderRadius: "10px",
    fontSize: "0.9rem",
    color: "#fde68a",
  },
  fieldWrap: { display: "flex", flexDirection: "column" },
  label: { fontSize: "0.82rem", fontWeight: 600, color: "#cbd5e1", marginBottom: "5px" },
  textarea: { padding: "10px 12px", borderRadius: "10px", fontSize: "0.9rem", resize: "vertical", minHeight: "84px" },
  saveBtn: {
    marginTop: "16px",
    padding: "11px 28px",
    background: "linear-gradient(135deg, #10b981, #059669)",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontWeight: 700,
    fontSize: "0.95rem",
    boxShadow: "0 6px 20px rgba(16,185,129,0.3)",
  },
  historyItem: {
    borderLeft: "3px solid #0ea5e9",
    background: "rgba(9,14,29,0.55)",
    borderRadius: "0 10px 10px 0",
    padding: "12px 16px",
    marginBottom: "12px",
  },
  historyDate: { fontSize: "0.8rem", fontWeight: 700, color: "#38bdf8", marginBottom: "6px" },
  historyGrid: { display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.9rem", color: "#cbd5e1" },
  histLabel: { fontWeight: 600, color: "#f8fafc" },
};

export default DoctorDashboard;
