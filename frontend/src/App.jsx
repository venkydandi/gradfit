import React, { useState } from "react";
import StudentMode from "./StudentMode";
import RecruiterMode from "./RecruiterMode";
import "./App.css";

export default function App() {
  const [activeTab, setActiveTab] = useState("student");

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">🎓</span>
            <span className="logo-text">Grad<span className="logo-accent">Fit</span></span>
            <span className="logo-tag">AI Resume Analyzer</span>
          </div>
          <nav className="tabs">
            <button
              className={`tab-btn ${activeTab === "student" ? "active" : ""}`}
              onClick={() => setActiveTab("student")}
            >
              <span>👤</span> Student Mode
            </button>
            <button
              className={`tab-btn ${activeTab === "recruiter" ? "active" : ""}`}
              onClick={() => setActiveTab("recruiter")}
            >
              <span>🏢</span> Recruiter Mode
            </button>
          </nav>
        </div>
      </header>

      {/* ── Mode Description Banner ── */}
      <div className="mode-banner">
        {activeTab === "student" ? (
          <p>📋 <strong>Student Mode</strong> — Upload your resume and a job description to get your ATS score, skill gaps, and course recommendations.</p>
        ) : (
          <p>🏆 <strong>Recruiter Mode</strong> — Upload multiple resumes and a job description to rank candidates by best fit.</p>
        )}
      </div>

      {/* ── Main Content ── */}
      <main className="main-content">
        {activeTab === "student" ? <StudentMode /> : <RecruiterMode />}
      </main>

      {/* ── Footer ── */}
      <footer className="footer">
        <p>GradFit — Resume Content Scoring & Improvement Suggestions Using NLP</p>
        <p className="footer-team">Batch No. 7 · Vignan's LARA Institute of Technology and Science · CSE Dept.</p>
      </footer>
    </div>
  );
}
