import React, { useState, useRef } from "react";
import { api } from "./api";

// ── Helpers ──────────────────────────────────────────────────────────────

function getScoreColor(score) {
  if (score >= 70) return "#22c55e";
  if (score >= 50) return "#f59e0b";
  return "#ef4444";
}

function ScoreCircle({ score, label }) {
  const color = getScoreColor(score);
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="score-circle-wrap">
      <div className="score-circle">
        <svg width="120" height="120" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#2e3347" strokeWidth="10" />
          <circle
            cx="60" cy="60" r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s ease" }}
          />
        </svg>
        <span className="score-number" style={{ color }}>{score}</span>
        <span className="score-label">/ 100</span>
      </div>
      <span className="score-title">{label}</span>
    </div>
  );
}

function ProgressBar({ label, value, color }) {
  return (
    <div className="progress-row">
      <span className="progress-label">{label}</span>
      <div className="progress-bar-bg">
        <div
          className="progress-bar-fill"
          style={{ width: `${value}%`, background: color || "#6c63ff" }}
        />
      </div>
      <span className="progress-value" style={{ color: color || "#6c63ff" }}>{value}%</span>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────

export default function StudentMode() {
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef();

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  };

  const handleSubmit = async () => {
    if (!file) { setError("Please upload your resume."); return; }
    if (!jd.trim()) { setError("Please enter a job description."); return; }

    setError("");
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("job_description", jd);

    try {
      const res = await api.post("/student-mode", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setResult(res.data.data);
    } catch (err) {
      const msg = err.response?.data?.detail || "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const d = result;

  return (
    <div>
      {/* ── Input Section ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>

        {/* Resume Upload */}
        <div className="card">
          <div className="card-title">📄 Upload Resume</div>
          <label
            className={`upload-zone ${file ? "dragover" : ""}`}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc"
              onChange={handleFileChange}
            />
            <div className="upload-icon">📎</div>
            <div className="upload-text">Click or drag & drop your resume</div>
            <div className="upload-hint">Supported: PDF, DOCX</div>
            {file && <div className="upload-filename">✅ {file.name}</div>}
          </label>
        </div>

        {/* JD Input */}
        <div className="card">
          <div className="card-title">📋 Job Description</div>
          <label className="form-label">Paste the job description below</label>
          <textarea
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            placeholder="Paste the full job description here...&#10;&#10;e.g. We are looking for a Python developer with experience in Django, REST APIs, SQL, and Docker. Must have: Python, FastAPI. Preferred: AWS, Kubernetes."
            rows={7}
          />
        </div>
      </div>

      {/* Analyze Button */}
      <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? "⏳ Analyzing..." : "🔍 Analyze My Resume"}
      </button>

      {/* Error */}
      {error && <div className="error-box">⚠️ {error}</div>}

      {/* Loading */}
      {loading && (
        <div className="loading-wrap">
          <div className="spinner" />
          <p>Analyzing your resume with NLP...</p>
          <p style={{ fontSize: "12px", opacity: 0.6, marginTop: "4px" }}>
            Running semantic similarity + skill extraction
          </p>
        </div>
      )}

      {/* ── Results ── */}
      {d && (
        <div style={{ marginTop: "28px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: 600, marginBottom: "20px", color: "#e8eaf0" }}>
            📊 Analysis Results
          </h2>

          {/* Score Row */}
          <div className="results-grid">
            <div className="card" style={{ textAlign: "center" }}>
              <ScoreCircle score={d.ats_score} label="ATS Score" />
            </div>
            <div className="card" style={{ textAlign: "center" }}>
              <ScoreCircle score={Math.round(d.semantic_score)} label="Semantic Match" />
            </div>
            <div className="card" style={{ textAlign: "center" }}>
              <ScoreCircle score={Math.round(d.skills_score)} label="Skills Match" />
            </div>
          </div>

          {/* Progress Bars */}
          <div className="card">
            <div className="card-title">📈 Score Breakdown</div>
            <ProgressBar label="Semantic Similarity (70%)" value={Math.round(d.semantic_score)} color="#6c63ff" />
            <ProgressBar label="Skills Match (30%)" value={Math.round(d.skills_score)} color="#3b82f6" />
            <ProgressBar label="Resume Quality" value={Math.round(d.quality_score * 10)} color="#22c55e" />
          </div>

          {/* Skills */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>

            {/* Matched Skills */}
            <div className="card">
              <div className="card-title">✅ Matched Skills ({d.matched_skills.length})</div>
              {d.matched_skills.length > 0 ? (
                <div className="badges-wrap">
                  {d.matched_skills.map(s => <span key={s} className="badge badge-green">{s}</span>)}
                </div>
              ) : (
                <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>No matched skills found.</p>
              )}
            </div>

            {/* Missing Skills */}
            <div className="card">
              <div className="card-title">❌ Missing Skills ({d.missing_skills.length})</div>
              {d.missing_skills.length > 0 ? (
                <div className="badges-wrap">
                  {d.missing_skills.map(s => <span key={s} className="badge badge-red">{s}</span>)}
                </div>
              ) : (
                <p style={{ color: "var(--green)", fontSize: "13px" }}>🎉 All required skills are present!</p>
              )}
            </div>
          </div>

          {/* Optional Skills */}
          {d.optional_skills_found?.length > 0 && (
            <div className="card">
              <div className="card-title">⭐ Bonus / Optional Skills Found</div>
              <div className="badges-wrap">
                {d.optional_skills_found.map(s => <span key={s} className="badge badge-blue">{s}</span>)}
              </div>
            </div>
          )}

          {/* Missing Sections */}
          {d.missing_sections?.length > 0 && (
            <div className="card">
              <div className="card-title">⚠️ Missing Resume Sections</div>
              {d.missing_sections.map(s => (
                <div key={s} className="section-warning">
                  ⚠️ Your resume is missing a <strong>{s}</strong> section — consider adding it.
                </div>
              ))}
            </div>
          )}

          {/* Course Recommendations */}
          {d.course_recommendations?.length > 0 && (
            <div className="card">
              <div className="card-title">🎓 Recommended Courses for Missing Skills</div>
              {d.course_recommendations.map((c, i) => (
                <div key={i} className="course-card">
                  <div>
                    <div className="course-skill">Missing skill: {c.skill}</div>
                    <div className="course-name">{c.course}</div>
                  </div>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="course-link"
                  >
                    View Course →
                  </a>
                </div>
              ))}
            </div>
          )}

          {/* All Resume Skills */}
          <div className="card">
            <div className="card-title">🧠 All Skills Detected in Resume ({d.resume_skills?.length})</div>
            <div className="badges-wrap">
              {d.resume_skills?.map(s => <span key={s} className="badge badge-yellow">{s}</span>)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
