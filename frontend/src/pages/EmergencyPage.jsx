import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { emergencyIdentify } from "../services/fingerprintService";

const EmergencyPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [apiError, setApiError] = useState("");

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setResult(null);
    setApiError("");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFileSelect(dropped);
  };

  const handleScan = async () => {
    if (!file || loading) return;
    setLoading(true);
    setResult(null);
    setApiError("");
    try {
      const data = await emergencyIdentify(file);
      setResult(data);
    } catch (err) {
      setApiError(
        err.response?.data?.message ||
          err.message ||
          "Failed to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setApiError("");
  };

  const fmt = (val) => val || "—";
  const fmtDate = (d) => {
    try {
      return new Date(d).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return d;
    }
  };

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes scanLine {
          0% { top: 8%; opacity: 0.25; }
          50% { top: 88%; opacity: 1; }
          100% { top: 8%; opacity: 0.25; }
        }
        @keyframes emergencyPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.55); }
          50% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
        }
        .arogya-emerg-upload:hover {
          border-color: rgba(239, 68, 68, 0.75) !important;
          background: rgba(239, 68, 68, 0.09) !important;
        }
      `}</style>

      <div style={s.page}>
        {/* Futuristic Glassmorphic Header */}
        <header className="arogya-emergency-header" style={s.header}>
          <div style={s.headerInner}>
            <div style={s.brandGroup}>
              <div style={s.emblem}>🚨</div>
              <div>
                <div style={s.livePill}>
                  <span style={s.pulseDot} />
                  AROGYA • RAPID BIOMETRIC TRIAGE
                </div>
                <h1 style={s.headerTitle}>Emergency Patient Identification</h1>
              </div>
            </div>
            <button style={s.backBtn} onClick={() => navigate(-1)}>
              ← Back
            </button>
          </div>
        </header>

        <main className="arogya-emergency-content" style={s.content}>
          {/* Alert Banner */}
          <div className="arogya-card" style={s.alertBanner}>
            <div style={s.alertIcon}>⚠️</div>
            <div>
              <div style={s.alertHeading}>Emergency Use Only • No Login Required</div>
              <p style={s.alertText}>
                Upload or drag &amp; drop a patient&apos;s fingerprint scan to immediately
                identify unconscious or unresponsive patients and retrieve critical
                blood group, allergy, and medical history records.
              </p>
            </div>
          </div>

          {/* Biometric Scanner Card */}
          <div className="arogya-card" style={s.card}>
            <div style={s.cardHeaderRow}>
              <h2 style={s.cardTitle}>🧬 Biometric Fingerprint Scanner</h2>
              <span style={file ? s.statusReady : s.statusIdle}>
                {loading ? "Scanning…" : file ? "Scan Ready" : "Awaiting Input"}
              </span>
            </div>

            {!file ? (
              <div
                className="arogya-emerg-upload"
                style={{ ...s.uploadZone, ...(dragging ? s.uploadZoneActive : {}) }}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
              >
                <div style={s.scannerRing}>🖐️</div>
                <p style={s.uploadText}>Click to upload or drag &amp; drop fingerprint image</p>
                <p style={s.uploadHint}>Supports PNG, JPG, JPEG, BMP, TIFF</p>
              </div>
            ) : (
              <div style={s.previewWrap}>
                <div style={s.previewImgBox}>
                  <img src={preview} alt="fingerprint preview" style={s.previewImg} />
                  {loading && <div style={s.laserLine} />}
                </div>
                <div style={s.previewInfo}>
                  <div style={s.previewName}>{file.name}</div>
                  <div style={s.previewSize}>{(file.size / 1024).toFixed(1)} KB • Ready for biometric match</div>
                  <div style={{ display: "flex", gap: "10px", marginTop: "12px", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      style={s.changeBtn}
                      onClick={() => {
                        handleReset();
                        fileInputRef.current?.click();
                      }}
                    >
                      Replace Image
                    </button>
                    <button type="button" style={s.clearBtn} onClick={handleReset}>
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,.bmp,.tif,.tiff"
              style={{ display: "none" }}
              onChange={(e) => handleFileSelect(e.target.files[0])}
            />
          </div>

          {/* Scan Button */}
          <button
            style={{ ...s.scanBtn, ...((!file || loading) ? s.scanBtnDisabled : {}) }}
            onClick={handleScan}
            disabled={!file || loading}
          >
            {loading ? (
              <>
                <div style={s.spinner} />
                Analyzing Biometric Ridges…
              </>
            ) : (
              <>🔍 Identify Patient Now</>
            )}
          </button>

          {/* API Error */}
          {apiError && (
            <div className="arogya-card" style={s.errorMsg}>
              <div>❌ {apiError}</div>
              <button style={s.resetBtn} onClick={handleReset}>
                Try Again
              </button>
            </div>
          )}

          {/* Result */}
          {result && (
            <div className="arogya-card" style={s.resultCard}>
              {result.matched ? (
                <>
                  <div style={s.resultHeader}>
                    <div style={s.matchIcon}>✅</div>
                    <div style={{ flex: 1 }}>
                      <div style={s.resultHeaderTitle}>Patient Identified</div>
                      <div style={s.resultHeaderSub}>
                        Biometric verification succeeded
                      </div>
                    </div>
                    <div style={s.scoreTag}>🎯 Match Score: {result.fingerprint_score}</div>
                  </div>

                  <div style={s.resultBody}>
                    <div style={s.sectionLabel}>Patient Vitals &amp; Identity</div>
                    <div className="arogya-grid-3" style={{ marginBottom: "20px" }}>
                      <div style={s.infoBox}>
                        <div style={s.infoLabel}>Patient ID</div>
                        <div style={{ ...s.infoValue, color: "#38bdf8" }}>
                          {fmt(result.patient?.patient_id)}
                        </div>
                      </div>
                      <div style={s.infoBox}>
                        <div style={s.infoLabel}>Full Name</div>
                        <div style={s.infoValue}>{fmt(result.patient?.full_name)}</div>
                      </div>
                      <div style={s.infoBox}>
                        <div style={s.infoLabel}>Age / Gender</div>
                        <div style={s.infoValue}>
                          {fmt(result.patient?.age)} yrs • {fmt(result.patient?.gender)}
                        </div>
                      </div>
                      <div style={{ ...s.infoBox, borderColor: "rgba(239,68,68,0.4)" }}>
                        <div style={s.infoLabel}>Blood Group</div>
                        <div style={{ ...s.infoValue, color: "#f87171", fontSize: "1.2rem" }}>
                          {fmt(result.patient?.blood_group)}
                        </div>
                      </div>
                      <div style={s.infoBox}>
                        <div style={s.infoLabel}>Contact</div>
                        <div style={s.infoValue}>{fmt(result.patient?.contact_number)}</div>
                      </div>
                      <div style={s.infoBox}>
                        <div style={s.infoLabel}>Emergency Contact</div>
                        <div style={s.infoValue}>
                          {result.patient?.emergency_contact ? (
                            <a
                              href={`tel:${result.patient.emergency_contact}`}
                              style={s.telLink}
                            >
                              📞 {result.patient.emergency_contact}
                            </a>
                          ) : (
                            "—"
                          )}
                        </div>
                      </div>
                      {result.patient?.email && (
                        <div style={s.infoBox}>
                          <div style={s.infoLabel}>Email</div>
                          <div style={s.infoValue}>{result.patient.email}</div>
                        </div>
                      )}
                    </div>

                    {result.patient?.medical_history && result.patient.medical_history.trim() && (
                      <>
                        <div style={s.sectionLabel}>
                          Allergies / Chronic Conditions (Critical Alert)
                        </div>
                        <div style={s.regNotesBox}>
                          <span style={{ fontSize: "1.1rem", marginRight: "8px" }}>⚠️</span>
                          {result.patient.medical_history}
                        </div>
                      </>
                    )}

                    <div style={s.divider} />

                    <div style={s.sectionLabel}>
                      Medical History ({result.medical_history?.length || 0} records)
                    </div>
                    {result.medical_history?.length > 0 ? (
                      result.medical_history.map((rec, i) => (
                        <div key={i} style={s.historyItem}>
                          <div style={s.historyDate}>
                            📅 {rec.date ? fmtDate(rec.date) : "Date unknown"}
                          </div>
                          {rec.symptoms && rec.symptoms.trim() && (
                            <div style={s.historyField}>
                              <span style={s.historyFieldLabel}>Symptoms: </span>
                              {rec.symptoms}
                            </div>
                          )}
                          {rec.diagnosis && rec.diagnosis.trim() && (
                            <div style={s.historyField}>
                              <span style={s.historyFieldLabel}>Diagnosis: </span>
                              {rec.diagnosis}
                            </div>
                          )}
                          {rec.prescription && rec.prescription.trim() && (
                            <div style={s.historyField}>
                              <span style={s.historyFieldLabel}>Prescription: </span>
                              {rec.prescription}
                            </div>
                          )}
                          {rec.notes && rec.notes.trim() && (
                            <div style={s.historyField}>
                              <span style={s.historyFieldLabel}>Notes: </span>
                              {rec.notes}
                            </div>
                          )}
                          {!rec.symptoms && !rec.diagnosis && !rec.prescription && !rec.notes && (
                            <div style={{ ...s.historyField, fontStyle: "italic" }}>
                              No details recorded for this visit.
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <p style={s.noHistory}>No medical history records found for this patient.</p>
                    )}

                    <button style={s.resetBtn} onClick={handleReset}>
                      🔄 Identify Another Patient
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ ...s.resultHeader, ...s.resultHeaderFail }}>
                    <div style={s.matchIcon}>❌</div>
                    <div>
                      <div style={s.resultHeaderTitle}>No Match Found</div>
                      <div style={s.resultHeaderSub}>
                        {result.message || "Fingerprint did not match any registered patient."}
                      </div>
                    </div>
                  </div>
                  <div style={s.resultBody}>
                    <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginBottom: "14px" }}>
                      The fingerprint could not be matched to any patient in the database.
                      The patient may not be registered in the system.
                    </p>
                    <div style={s.infoBox}>
                      <div style={s.infoLabel}>Match Score</div>
                      <div style={s.infoValue}>{result.fingerprint_score} (below threshold)</div>
                    </div>
                    <button style={s.resetBtn} onClick={handleReset}>
                      🔄 Try Another Fingerprint
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </main>
      </div>
    </>
  );
};

const s = {
  page: {
    minHeight: "100vh",
    background:
      "radial-gradient(circle at 20% 10%, rgba(239, 68, 68, 0.16), transparent 38%), radial-gradient(circle at 82% 85%, rgba(14, 165, 233, 0.14), transparent 40%)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  header: {
    width: "100%",
    background: "rgba(6, 11, 25, 0.85)",
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
    borderBottom: "1px solid rgba(239, 68, 68, 0.35)",
    boxShadow: "0 8px 32px rgba(220, 38, 38, 0.16)",
    padding: "14px 24px",
    position: "sticky",
    top: 0,
    zIndex: 50,
  },
  headerInner: {
    maxWidth: "860px",
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    flexWrap: "wrap",
  },
  brandGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  emblem: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, rgba(239,68,68,0.28), rgba(185,28,28,0.4))",
    border: "1px solid rgba(248,113,113,0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.3rem",
    animation: "emergencyPulse 2s infinite",
  },
  livePill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "0.68rem",
    fontWeight: 800,
    letterSpacing: "0.09em",
    color: "#fca5a5",
    marginBottom: "2px",
  },
  pulseDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "#ef4444",
    boxShadow: "0 0 8px #ef4444",
  },
  headerTitle: {
    color: "#f8fafc",
    fontSize: "1.25rem",
    fontWeight: 800,
    margin: 0,
  },
  backBtn: {
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(148,163,184,0.25)",
    color: "#f8fafc",
    padding: "8px 16px",
    borderRadius: "10px",
    fontSize: "0.88rem",
    fontWeight: 600,
  },
  content: {
    width: "100%",
    maxWidth: "820px",
    padding: "32px 20px 52px",
    display: "flex",
    flexDirection: "column",
    gap: "22px",
  },
  alertBanner: {
    background: "rgba(239, 68, 68, 0.1) !important",
    border: "1px solid rgba(239, 68, 68, 0.32) !important",
    padding: "18px 22px",
    display: "flex",
    alignItems: "flex-start",
    gap: "14px",
  },
  alertIcon: {
    fontSize: "1.4rem",
    flexShrink: 0,
    marginTop: "2px",
  },
  alertHeading: {
    color: "#fca5a5",
    fontWeight: 700,
    fontSize: "0.95rem",
    marginBottom: "4px",
  },
  alertText: {
    color: "#cbd5e1",
    fontSize: "0.88rem",
    lineHeight: "1.55",
  },
  card: {
    padding: "28px",
  },
  cardHeaderRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    flexWrap: "wrap",
    marginBottom: "18px",
  },
  cardTitle: {
    color: "#f8fafc",
    fontSize: "1.1rem",
    fontWeight: 700,
    margin: 0,
  },
  statusIdle: {
    fontSize: "0.75rem",
    fontWeight: 700,
    color: "#94a3b8",
    background: "rgba(148,163,184,0.12)",
    border: "1px solid rgba(148,163,184,0.2)",
    padding: "4px 10px",
    borderRadius: "20px",
  },
  statusReady: {
    fontSize: "0.75rem",
    fontWeight: 700,
    color: "#34d399",
    background: "rgba(16,185,129,0.14)",
    border: "1px solid rgba(16,185,129,0.35)",
    padding: "4px 10px",
    borderRadius: "20px",
  },
  uploadZone: {
    border: "2px dashed rgba(239, 68, 68, 0.45)",
    borderRadius: "16px",
    padding: "42px 24px",
    textAlign: "center",
    cursor: "pointer",
    transition: "all 0.2s",
    background: "rgba(9, 14, 29, 0.6)",
  },
  uploadZoneActive: {
    border: "2px dashed rgba(239, 68, 68, 0.9)",
    background: "rgba(239, 68, 68, 0.12)",
  },
  scannerRing: {
    width: "68px",
    height: "68px",
    margin: "0 auto 14px",
    borderRadius: "20px",
    background: "rgba(239, 68, 68, 0.12)",
    border: "1px solid rgba(239, 68, 68, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "2.2rem",
  },
  uploadText: { color: "#e2e8f0", fontSize: "0.95rem", fontWeight: 600, margin: 0 },
  uploadHint: { color: "#94a3b8", fontSize: "0.82rem", marginTop: "6px" },
  previewWrap: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    background: "rgba(9, 14, 29, 0.65)",
    border: "1px solid rgba(148, 163, 184, 0.16)",
    borderRadius: "14px",
    padding: "16px",
  },
  previewImgBox: {
    position: "relative",
    width: "120px",
    height: "120px",
    borderRadius: "12px",
    overflow: "hidden",
    border: "2px solid rgba(239, 68, 68, 0.55)",
    flexShrink: 0,
  },
  previewImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  laserLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: "3px",
    background: "linear-gradient(90deg, transparent, #38bdf8, transparent)",
    boxShadow: "0 0 12px #38bdf8",
    animation: "scanLine 1.4s ease-in-out infinite",
  },
  previewInfo: { flex: 1, minWidth: "200px" },
  previewName: { color: "#f8fafc", fontWeight: 700, fontSize: "0.98rem", marginBottom: "4px" },
  previewSize: { color: "#94a3b8", fontSize: "0.84rem" },
  changeBtn: {
    background: "rgba(14, 165, 233, 0.16)",
    border: "1px solid rgba(14, 165, 233, 0.35)",
    color: "#38bdf8",
    padding: "7px 14px",
    borderRadius: "8px",
    fontSize: "0.82rem",
    fontWeight: 600,
  },
  clearBtn: {
    background: "rgba(148, 163, 184, 0.12)",
    border: "1px solid rgba(148, 163, 184, 0.25)",
    color: "#cbd5e1",
    padding: "7px 14px",
    borderRadius: "8px",
    fontSize: "0.82rem",
    fontWeight: 600,
  },
  scanBtn: {
    width: "100%",
    background: "linear-gradient(135deg, #ef4444, #b91c1c)",
    color: "#fff",
    border: "none",
    padding: "15px",
    borderRadius: "12px",
    fontSize: "1.02rem",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    boxShadow: "0 8px 26px rgba(239, 68, 68, 0.38)",
  },
  scanBtnDisabled: { opacity: 0.45, cursor: "not-allowed", boxShadow: "none" },
  spinner: {
    width: "18px",
    height: "18px",
    border: "3px solid rgba(255,255,255,0.3)",
    borderTop: "3px solid #fff",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  resultCard: {
    overflow: "hidden",
    padding: 0,
  },
  resultHeader: {
    background: "linear-gradient(135deg, rgba(16,185,129,0.25), rgba(5,150,105,0.35))",
    borderBottom: "1px solid rgba(16,185,129,0.3)",
    padding: "20px 26px",
    display: "flex",
    alignItems: "center",
    gap: "14px",
    flexWrap: "wrap",
  },
  resultHeaderFail: {
    background: "linear-gradient(135deg, rgba(239,68,68,0.25), rgba(185,28,28,0.35))",
    borderBottom: "1px solid rgba(239,68,68,0.3)",
  },
  matchIcon: { fontSize: "1.9rem" },
  resultHeaderTitle: { color: "#f8fafc", fontSize: "1.2rem", fontWeight: 800 },
  resultHeaderSub: { color: "#cbd5e1", fontSize: "0.86rem", marginTop: "2px" },
  scoreTag: {
    background: "rgba(16,185,129,0.18)",
    border: "1px solid rgba(16,185,129,0.45)",
    color: "#6ee7b7",
    padding: "5px 12px",
    borderRadius: "20px",
    fontSize: "0.82rem",
    fontWeight: 700,
  },
  resultBody: { padding: "26px" },
  sectionLabel: {
    color: "#94a3b8",
    fontSize: "0.72rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    marginBottom: "12px",
  },
  infoBox: {
    background: "rgba(9, 14, 29, 0.72)",
    border: "1px solid rgba(148, 163, 184, 0.14)",
    borderRadius: "12px",
    padding: "12px 14px",
  },
  infoLabel: { color: "#94a3b8", fontSize: "0.72rem", fontWeight: 600, marginBottom: "4px", textTransform: "uppercase" },
  infoValue: { color: "#f8fafc", fontWeight: 700, fontSize: "0.96rem" },
  telLink: {
    color: "#38bdf8",
    textDecoration: "none",
    fontWeight: 700,
  },
  divider: {
    height: "1px",
    background: "rgba(148, 163, 184, 0.14)",
    margin: "20px 0",
  },
  historyItem: {
    background: "rgba(9, 14, 29, 0.65)",
    border: "1px solid rgba(148, 163, 184, 0.14)",
    borderLeft: "3px solid #ef4444",
    borderRadius: "10px",
    padding: "14px 16px",
    marginBottom: "10px",
  },
  historyDate: { color: "#38bdf8", fontSize: "0.78rem", fontWeight: 700, marginBottom: "6px" },
  historyField: { color: "#cbd5e1", fontSize: "0.88rem", marginBottom: "3px" },
  historyFieldLabel: { color: "#f8fafc", fontWeight: 600 },
  noHistory: { color: "#94a3b8", fontStyle: "italic", fontSize: "0.9rem" },
  regNotesBox: {
    background: "rgba(245, 158, 11, 0.12)",
    border: "1px solid rgba(245, 158, 11, 0.35)",
    borderLeft: "3px solid #f59e0b",
    borderRadius: "10px",
    padding: "14px 16px",
    color: "#fde68a",
    fontSize: "0.9rem",
    lineHeight: "1.6",
    whiteSpace: "pre-wrap",
  },
  errorMsg: {
    background: "rgba(239, 68, 68, 0.14) !important",
    border: "1px solid rgba(239, 68, 68, 0.4) !important",
    padding: "16px 20px",
    color: "#fca5a5",
    fontSize: "0.92rem",
  },
  resetBtn: {
    background: "rgba(148, 163, 184, 0.14)",
    border: "1px solid rgba(148, 163, 184, 0.28)",
    color: "#f8fafc",
    padding: "10px 18px",
    borderRadius: "10px",
    fontSize: "0.88rem",
    fontWeight: 600,
    marginTop: "16px",
  },
};

export default EmergencyPage;
