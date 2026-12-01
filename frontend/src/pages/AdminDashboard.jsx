import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { AuthContext } from "../context/AuthContext";
import { getAllPatients, searchPatient, deletePatient } from "../services/patientService";
import { getQueue, addToQueue } from "../services/queueService";

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [queueList, setQueueList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [bloodFilter, setBloodFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [toast, setToast] = useState("");

  const fetchPatients = async (p = 1) => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllPatients(p);
      setPatients(data.patients || []);
      setTotal(data.total || 0);
      setPage(data.page || 1);
      setPages(data.pages || 1);
    } catch {
      setError("Failed to load patients.");
    } finally {
      setLoading(false);
    }
  };

  const fetchLiveQueue = async () => {
    try {
      const q = await getQueue();
      setQueueList(Array.isArray(q) ? q : []);
    } catch {
      // Ignore silent background queue poll failure
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchPatients(1);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await searchPatient(searchQuery.trim());
      setPatients(data.results || []);
      setTotal(data.count || 0);
      setPages(1);
    } catch {
      setError("Search failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e, patientId) => {
    e.stopPropagation();
    if (!window.confirm(`Delete patient ${patientId}?`)) return;
    try {
      await deletePatient(patientId);
      if (selectedPatient?.patient_id === patientId) setSelectedPatient(null);
      fetchPatients(page);
    } catch {
      setError("Failed to delete patient.");
    }
  };

  const handleQuickQueue = async (patient, priority = "normal") => {
    try {
      const res = await addToQueue(patient.patient_id, patient.full_name, priority);
      const token = res?.data?.token ?? res?.token;
      setToast(`${patient.full_name} added to queue${token ? ` (Token #${token})` : ""}.`);
      fetchLiveQueue();
      setTimeout(() => setToast(""), 3500);
    } catch {
      setError("Failed to add patient to queue.");
    }
  };

  useEffect(() => {
    fetchPatients(1);
    fetchLiveQueue();
    const timer = setInterval(fetchLiveQueue, 15000);
    return () => clearInterval(timer);
  }, []);

  const emergencyCount = queueList.filter((q) => q.priority === "emergency").length;
  const displayedPatients =
    bloodFilter === "ALL"
      ? patients
      : patients.filter((p) => (p.blood_group || "Unknown") === bloodFilter);

  return (
    <>
      <Navbar />
      <div style={s.page}>
        <div style={s.container}>
          <div className="arogya-top-row">
            <div>
              <div style={s.liveBadge}>
                <span className="arogya-live-dot" />
                COMMAND CENTER LIVE
              </div>
              <h2 style={s.pageTitle}>Admin Dashboard</h2>
              <p style={s.subtitle}>Welcome back, {user?.name}</p>
            </div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button style={s.secondaryBtn} onClick={() => navigate("/queue")}>
                📋 Open Queue ({queueList.length})
              </button>
              <button
                className="arogya-btn-primary"
                style={s.primaryBtn}
                onClick={() => navigate("/register-patient")}
              >
                + Register New Patient
              </button>
            </div>
          </div>

          {toast && <div style={s.toast}>✅ {toast}</div>}

          {/* Interactive Stats */}
          <div className="arogya-stats-grid">
            <div
              className="arogya-stat-card"
              style={s.statCard}
              onClick={() => {
                setSearchQuery("");
                setBloodFilter("ALL");
                fetchPatients(1);
              }}
            >
              <div style={{ ...s.statNum, color: "#38bdf8" }}>{total}</div>
              <div style={s.statLabel}>Total Registered Patients</div>
              <div style={s.statHint}>Click to reset directory</div>
            </div>

            <div
              className="arogya-stat-card"
              style={s.statCard}
              onClick={() => navigate("/queue")}
            >
              <div style={{ ...s.statNum, color: "#10b981" }}>{queueList.length}</div>
              <div style={s.statLabel}>Waiting in OPD Queue</div>
              <div style={s.statHint}>Click to manage queue →</div>
            </div>

            <div
              className="arogya-stat-card"
              style={s.statCard}
              onClick={() => navigate("/queue")}
            >
              <div style={{ ...s.statNum, color: emergencyCount > 0 ? "#f87171" : "#f59e0b" }}>
                {emergencyCount}
              </div>
              <div style={s.statLabel}>Emergency Priority Cases</div>
              <div style={s.statHint}>Live triage priority monitor</div>
            </div>
          </div>

          {/* Search + Filter + Table */}
          <div className="arogya-card" style={s.card}>
            <div className="arogya-search-row">
              <input
                style={s.searchInput}
                placeholder="Search by name, patient ID, or contact…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <button className="arogya-btn-primary" style={s.searchBtn} onClick={handleSearch}>
                Search
              </button>
              {searchQuery && (
                <button
                  style={s.clearBtn}
                  onClick={() => {
                    setSearchQuery("");
                    fetchPatients(1);
                  }}
                >
                  Clear
                </button>
              )}
            </div>

            {/* Interactive Blood Group Filter Chips */}
            <div style={s.filterRow}>
              {["ALL", "O+", "A+", "B+", "AB+", "O-", "A-", "B-"].map((bg) => (
                <button
                  key={bg}
                  type="button"
                  onClick={() => setBloodFilter(bg)}
                  style={{
                    ...s.filterChip,
                    ...(bloodFilter === bg ? s.filterChipActive : {}),
                  }}
                >
                  {bg === "ALL" ? "All Groups" : bg}
                </button>
              ))}
            </div>

            {error && <div style={s.error}>{error}</div>}

            {loading ? (
              <div style={s.loading}>Loading patient records…</div>
            ) : displayedPatients.length === 0 ? (
              <div style={s.empty}>No patients match this filter.</div>
            ) : (
              <>
                <div style={s.tableWrap}>
                  <table style={s.table}>
                    <thead>
                      <tr style={s.thead}>
                        {["Patient ID", "Name", "Age", "Gender", "Blood Group", "Contact", "Actions"].map((h) => (
                          <th key={h} style={s.th}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {displayedPatients.map((p) => (
                        <tr
                          key={p.patient_id}
                          className="arogya-table-row"
                          onClick={() => setSelectedPatient(p)}
                        >
                          <td style={s.td}>
                            <span style={s.idBadge}>{p.patient_id}</span>
                          </td>
                          <td style={{ ...s.td, fontWeight: 600, color: "#f8fafc" }}>{p.full_name}</td>
                          <td style={s.td}>{p.age}</td>
                          <td style={s.td}>{p.gender}</td>
                          <td style={s.td}>
                            <span style={s.bloodPill}>{p.blood_group || "—"}</span>
                          </td>
                          <td style={s.td}>{p.contact_number}</td>
                          <td style={s.td}>
                            <div style={{ display: "flex", gap: "8px" }}>
                              <button
                                style={s.viewBtn}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedPatient(p);
                                }}
                              >
                                Inspect
                              </button>
                              <button
                                style={s.deleteBtn}
                                onClick={(e) => handleDelete(e, p.patient_id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pages > 1 && (
                  <div style={s.pagination}>
                    <button
                      style={s.pageBtn}
                      disabled={page <= 1}
                      onClick={() => fetchPatients(page - 1)}
                    >
                      ← Prev
                    </button>
                    <span style={s.pageInfo}>
                      Page {page} of {pages}
                    </span>
                    <button
                      style={s.pageBtn}
                      disabled={page >= pages}
                      onClick={() => fetchPatients(page + 1)}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Patient Quick-Inspect Modal */}
      {selectedPatient && (
        <div
          className="arogya-modal-backdrop"
          onClick={() => setSelectedPatient(null)}
        >
          <div className="arogya-modal" onClick={(e) => e.stopPropagation()}>
            <div style={s.modalHeader}>
              <div>
                <span style={s.idBadge}>{selectedPatient.patient_id}</span>
                <h3 style={{ marginTop: "8px", fontSize: "1.3rem" }}>
                  {selectedPatient.full_name}
                </h3>
              </div>
              <button style={s.closeModalBtn} onClick={() => setSelectedPatient(null)}>
                ✕
              </button>
            </div>

            <div className="arogya-grid-2" style={{ marginTop: "18px", gap: "12px" }}>
              {[
                ["Age", `${selectedPatient.age} yrs`],
                ["Gender", selectedPatient.gender],
                ["Blood Group", selectedPatient.blood_group || "Unknown"],
                ["Contact", selectedPatient.contact_number],
                ["Emergency Contact", selectedPatient.emergency_contact || "—"],
                ["Email", selectedPatient.email || "—"],
              ].map(([label, val]) => (
                <div key={label} style={s.modalInfoBox}>
                  <div style={s.modalInfoLabel}>{label}</div>
                  <div style={s.modalInfoValue}>{val}</div>
                </div>
              ))}
            </div>

            {selectedPatient.address && (
              <div style={{ ...s.modalInfoBox, marginTop: "12px" }}>
                <div style={s.modalInfoLabel}>Address</div>
                <div style={s.modalInfoValue}>{selectedPatient.address}</div>
              </div>
            )}

            {selectedPatient.medical_history && (
              <div style={s.modalNotes}>
                <strong>Medical Notes:</strong> {selectedPatient.medical_history}
              </div>
            )}

            <div className="arogya-btn-row" style={s.modalActions}>
              <button
                className="arogya-btn-primary"
                style={s.modalActionBtn}
                onClick={() => handleQuickQueue(selectedPatient, "normal")}
              >
                + Add Normal Queue
              </button>
              <button
                style={{ ...s.modalActionBtn, background: "linear-gradient(135deg, #ef4444, #b91c1c)" }}
                onClick={() => handleQuickQueue(selectedPatient, "emergency")}
              >
                🚨 Add Emergency
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const s = {
  page: { minHeight: "100vh", padding: "28px 16px" },
  container: { maxWidth: "1140px", margin: "0 auto" },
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
  subtitle: { color: "#94a3b8", marginTop: "4px", fontSize: "0.92rem" },
  primaryBtn: { padding: "10px 20px", borderRadius: "10px", fontWeight: 700, fontSize: "0.9rem" },
  secondaryBtn: {
    padding: "10px 18px",
    background: "rgba(15,23,42,0.7)",
    color: "#e2e8f0",
    border: "1px solid rgba(148,163,184,0.28)",
    borderRadius: "10px",
    fontWeight: 600,
    fontSize: "0.9rem",
  },
  toast: {
    background: "rgba(16,185,129,0.15)",
    border: "1px solid rgba(16,185,129,0.4)",
    color: "#6ee7b7",
    padding: "11px 16px",
    borderRadius: "12px",
    marginBottom: "16px",
    fontSize: "0.9rem",
    fontWeight: 600,
  },
  statCard: { padding: "22px 24px", textAlign: "center" },
  statNum: { fontSize: "2.2rem", fontWeight: 800, lineHeight: 1.1 },
  statLabel: { color: "#e2e8f0", fontSize: "0.9rem", fontWeight: 600, marginTop: "6px" },
  statHint: { color: "#64748b", fontSize: "0.75rem", marginTop: "4px" },
  card: { padding: "24px" },
  searchInput: { flex: 1, padding: "10px 14px", borderRadius: "10px", fontSize: "0.92rem" },
  searchBtn: { padding: "10px 20px", borderRadius: "10px", fontWeight: 700 },
  clearBtn: {
    padding: "10px 16px",
    background: "rgba(148,163,184,0.15)",
    color: "#cbd5e1",
    border: "1px solid rgba(148,163,184,0.25)",
    borderRadius: "10px",
  },
  filterRow: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" },
  filterChip: {
    padding: "5px 12px",
    borderRadius: "20px",
    fontSize: "0.78rem",
    fontWeight: 600,
    background: "rgba(15,23,42,0.7)",
    color: "#94a3b8",
    border: "1px solid rgba(148,163,184,0.2)",
  },
  filterChipActive: {
    background: "rgba(14,165,233,0.2)",
    color: "#38bdf8",
    borderColor: "rgba(14,165,233,0.5)",
  },
  error: {
    background: "rgba(239,68,68,0.14)",
    border: "1px solid rgba(239,68,68,0.4)",
    color: "#fca5a5",
    padding: "10px 14px",
    borderRadius: "10px",
    marginBottom: "14px",
    fontSize: "0.88rem",
  },
  loading: { textAlign: "center", color: "#94a3b8", padding: "40px 0" },
  empty: { textAlign: "center", color: "#94a3b8", padding: "40px 0", fontSize: "0.95rem" },
  tableWrap: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { background: "rgba(15,23,42,0.85)" },
  th: {
    padding: "12px 14px",
    textAlign: "left",
    fontSize: "0.75rem",
    fontWeight: 700,
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    borderBottom: "1px solid rgba(148,163,184,0.18)",
  },
  td: {
    padding: "12px 14px",
    fontSize: "0.9rem",
    color: "#cbd5e1",
    borderBottom: "1px solid rgba(148,163,184,0.1)",
  },
  idBadge: {
    background: "rgba(14,165,233,0.16)",
    color: "#38bdf8",
    border: "1px solid rgba(14,165,233,0.3)",
    padding: "4px 9px",
    borderRadius: "6px",
    fontSize: "0.78rem",
    fontWeight: 700,
    display: "inline-block",
  },
  bloodPill: {
    background: "rgba(239,68,68,0.14)",
    color: "#fca5a5",
    padding: "3px 9px",
    borderRadius: "12px",
    fontSize: "0.78rem",
    fontWeight: 700,
  },
  viewBtn: {
    padding: "5px 11px",
    background: "rgba(14,165,233,0.16)",
    color: "#38bdf8",
    border: "1px solid rgba(14,165,233,0.35)",
    borderRadius: "7px",
    fontSize: "0.8rem",
    fontWeight: 600,
  },
  deleteBtn: {
    padding: "5px 11px",
    background: "rgba(239,68,68,0.14)",
    color: "#fca5a5",
    border: "1px solid rgba(239,68,68,0.35)",
    borderRadius: "7px",
    fontSize: "0.8rem",
    fontWeight: 600,
  },
  pagination: { display: "flex", justifyContent: "center", alignItems: "center", gap: "16px", marginTop: "20px" },
  pageBtn: {
    padding: "7px 16px",
    background: "rgba(148,163,184,0.15)",
    color: "#e2e8f0",
    border: "1px solid rgba(148,163,184,0.2)",
    borderRadius: "8px",
    fontWeight: 600,
  },
  pageInfo: { color: "#94a3b8", fontSize: "0.9rem" },
  modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  closeModalBtn: {
    background: "rgba(148,163,184,0.14)",
    border: "1px solid rgba(148,163,184,0.25)",
    color: "#e2e8f0",
    width: "34px",
    height: "34px",
    borderRadius: "10px",
    fontSize: "1rem",
  },
  modalInfoBox: {
    background: "rgba(9,14,29,0.7)",
    border: "1px solid rgba(148,163,184,0.14)",
    borderRadius: "10px",
    padding: "10px 12px",
  },
  modalInfoLabel: { fontSize: "0.72rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" },
  modalInfoValue: { fontSize: "0.92rem", fontWeight: 600, color: "#f8fafc", marginTop: "3px" },
  modalNotes: {
    marginTop: "12px",
    padding: "12px",
    background: "rgba(245,158,11,0.12)",
    border: "1px solid rgba(245,158,11,0.3)",
    borderRadius: "10px",
    color: "#fde68a",
    fontSize: "0.88rem",
  },
  modalActions: { display: "flex", gap: "12px", marginTop: "20px" },
  modalActionBtn: {
    flex: 1,
    padding: "11px",
    borderRadius: "10px",
    color: "#fff",
    border: "none",
    fontWeight: 700,
    fontSize: "0.9rem",
  },
};

export default AdminDashboard;
