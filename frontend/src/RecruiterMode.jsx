import React, { useState } from "react";
import { api } from "./api";

function getScoreColor(score) {
  if (score >= 70) return "#22c55e";
  if (score >= 50) return "#f59e0b";
  return "#ef4444";
}

function RankBadge({ rank }) {
  const cls = rank === 1 ? "rank-1" : rank === 2 ? "rank-2" : rank === 3 ? "rank-3" : "rank-n";
  const icon = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : rank;
  return <div className={`rank-badge ${cls}`}>{icon}</div>;
}

function MiniBar({ value, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <div className="progress-bar-bg" style={{ flex: 1 }}>
        <div
          className="progress-bar-fill"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
      <span style={{ fontSize: "13px", fontWeight: 600, color, minWidth: "36px", fontFamily: "var(--mono)" }}>
        {value}
      </span>
    </div>
  );
}

export default function RecruiterMode() {
  const [files, setFiles] = useState([]);
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [expandedRow, setExpandedRow] = useState(null);

  const handleFilesChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setFiles(Array.from(e.dataTransfer.files));
  };

  const handleSubmit = async () => {
    if (files.length === 0) { setError("Please upload at least one resume."); return; }
    if (!jd.trim()) { setError("Please enter a job description."); return; }

    setError("");
    setLoading(true);
    setResults(null);

    const formData = new FormData();
    files.forEach(f => formData.append("resumes", f));
    formData.append("job_description", jd);

    try {
      const res = await api.post("/recruiter-mode", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setResults(res.data.data);
    } catch (err) {
      const msg = err.response?.data?.detail || "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (rank) => {
    setExpandedRow(expandedRow === rank ? null : rank);
  };

  return (
    <div>
      {/* ── Input Section ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>

        {/* Multi Resume Upload */}
        <div className="card">
          <div className="card-title">📁 Upload Resumes</div>
          <label
            className="upload-zone"
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
          >
            <input
              type="file"
              accept=".pdf,.docx,.doc"
              multiple
              onChange={handleFilesChange}
            />
            <div className="upload-icon">📂</div>
            <div className="upload-text">Click or drag & drop multiple resumes</div>
            <div className="upload-hint">Supported: PDF, DOCX · Multiple files allowed</div>
          </label>

          {/* File List */}
          {files.length > 0 && (
            <div style={{ marginTop: "12px" }}>
              <div style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "8px" }}>
                {files.length} file(s) selected:
              </div>
              {files.map((f, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  padding: "6px 10px", background: "var(--bg-input)",
                  borderRadius: "6px", marginBottom: "4px", fontSize: "13px"
                }}>
                  <span>📄</span>
                  <span style={{ color: "var(--text-secondary)", fontFamily: "var(--mono)", flex: 1 }}>{f.name}</span>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    {(f.size / 1024).toFixed(0)} KB
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* JD Input */}
        <div className="card">
          <div className="card-title">📋 Job Description</div>
          <label className="form-label">Paste the job description below</label>
          <textarea
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            placeholder="Paste the full job description here...&#10;&#10;We will rank all uploaded resumes against this description."
            rows={8}
          />
        </div>
      </div>

      {/* Analyze Button */}
      <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? "⏳ Ranking Candidates..." : `🏆 Rank ${files.length > 0 ? files.length : ""} Candidates`}
      </button>

      {/* Error */}
      {error && <div className="error-box">⚠️ {error}</div>}

      {/* Loading */}
      {loading && (
        <div className="loading-wrap">
          <div className="spinner" />
          <p>Analyzing and ranking all resumes...</p>
          <p style={{ fontSize: "12px", opacity: 0.6, marginTop: "4px" }}>
            Running NLP pipeline on {files.length} resumes
          </p>
        </div>
      )}

      {/* ── Results Table ── */}
      {results && (
        <div style={{ marginTop: "28px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
            <h2 style={{ fontSize: "18px", fontWeight: 600, color: "#e8eaf0" }}>
              🏆 Candidate Rankings
            </h2>
            <span style={{
              background: "var(--accent-glow)", color: "var(--accent-light)",
              border: "1px solid var(--accent)", borderRadius: "20px",
              padding: "4px 14px", fontSize: "13px", fontWeight: 500
            }}>
              {results.length} candidates
            </span>
          </div>

          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <table className="recruiter-table">
              <thead>
                <tr>
                  <th style={{ width: "60px" }}>Rank</th>
                  <th>Candidate</th>
                  <th style={{ width: "200px" }}>ATS Score</th>
                  <th style={{ width: "130px" }}>Skills Matched</th>
                  <th style={{ width: "80px" }}>Quality</th>
                  <th style={{ width: "90px" }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {results.map((candidate) => (
                  <React.Fragment key={candidate.rank}>
                    <tr>
                      {/* Rank */}
                      <td>
                        <RankBadge rank={candidate.rank} />
                      </td>

                      {/* Name */}
                      <td>
                        <div style={{ fontWeight: 500, color: "var(--text-primary)" }}>
                          {candidate.candidate_name}
                        </div>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)", fontFamily: "var(--mono)" }}>
                          {candidate.filename}
                        </div>
                      </td>

                      {/* ATS Score */}
                      <td>
                        <MiniBar
                          value={candidate.ats_score}
                          color={getScoreColor(candidate.ats_score)}
                        />
                      </td>

                      {/* Skills */}
                      <td>
                        <span style={{
                          color: "var(--green)",
                          fontWeight: 600,
                          fontFamily: "var(--mono)"
                        }}>
                          {candidate.matched_skills?.length || 0}
                        </span>
                        <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>
                          {" "}/ {candidate.required_skills?.length || 0} required
                        </span>
                      </td>

                      {/* Quality */}
                      <td>
                        <span style={{
                          fontWeight: 600,
                          fontFamily: "var(--mono)",
                          color: candidate.quality_score >= 7 ? "var(--green)" :
                                 candidate.quality_score >= 5 ? "var(--yellow)" : "var(--red)"
                        }}>
                          {candidate.quality_score}/10
                        </span>
                      </td>

                      {/* Expand */}
                      <td>
                        <button
                          className="expand-btn"
                          onClick={() => toggleExpand(candidate.rank)}
                        >
                          {expandedRow === candidate.rank ? "▲ Hide" : "▼ View"}
                        </button>
                      </td>
                    </tr>

                    {/* Expanded Detail Row */}
                    {expandedRow === candidate.rank && (
                      <tr className="detail-row">
                        <td colSpan={6}>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>

                            {/* Matched Skills */}
                            <div>
                              <div style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                                ✅ Matched Skills
                              </div>
                              <div className="badges-wrap">
                                {candidate.matched_skills?.length > 0
                                  ? candidate.matched_skills.map(s => <span key={s} className="badge badge-green">{s}</span>)
                                  : <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>None</span>
                                }
                              </div>
                            </div>

                            {/* Missing Skills */}
                            <div>
                              <div style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                                ❌ Missing Skills
                              </div>
                              <div className="badges-wrap">
                                {candidate.missing_skills?.length > 0
                                  ? candidate.missing_skills.map(s => <span key={s} className="badge badge-red">{s}</span>)
                                  : <span style={{ color: "var(--green)", fontSize: "13px" }}>All matched!</span>
                                }
                              </div>
                            </div>

                            {/* Score Breakdown */}
                            <div>
                              <div style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                                📊 Score Breakdown
                              </div>
                              <div style={{ fontSize: "13px", lineHeight: 2 }}>
                                <div>Semantic: <strong style={{ color: "#6c63ff", fontFamily: "var(--mono)" }}>{candidate.semantic_score}%</strong></div>
                                <div>Skills: <strong style={{ color: "#3b82f6", fontFamily: "var(--mono)" }}>{candidate.skills_score}%</strong></div>
                                <div>Quality: <strong style={{ color: "var(--green)", fontFamily: "var(--mono)" }}>{candidate.quality_score}/10</strong></div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
