"""
main.py
GradFit FastAPI Backend — Resume Analyzer API
Endpoints:
  GET  /health         — Health check
  POST /student-mode   — Score single resume vs JD
  POST /recruiter-mode — Rank multiple resumes vs JD
"""

from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import uvicorn

from resume_extractor import extract_text, extract_candidate_name
from scoring_engine import score_resume, rank_resumes

# ── App setup ──────────────────────────────────────────────────────────────
app = FastAPI(
    title="GradFit API",
    description="AI-powered Resume Analyzer using NLP and Rule-Based Techniques",
    version="1.0.0"
)

# Allow React frontend to call the API
import os
allowed_origins = ["http://localhost:3000", "http://127.0.0.1:3000"]
env_origins = os.getenv("ALLOWED_ORIGINS")
if env_origins:
    allowed_origins.extend([origin.strip() for origin in env_origins.split(",")])

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc"}


def validate_file(filename: str):
    """Raise error if file type is not supported."""
    import os
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Please upload PDF or DOCX."
        )


# ── Routes ─────────────────────────────────────────────────────────────────

@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {"status": "ok", "message": "GradFit API is running"}


@app.post("/student-mode")
async def student_mode(
    resume: UploadFile = File(..., description="Resume file (PDF or DOCX)"),
    job_description: str = Form(..., description="Job description text")
):
    """
    Student Mode: Analyze a single resume against a job description.
    Returns ATS score, skill gaps, quality score, and course recommendations.
    """
    # Validate
    validate_file(resume.filename)
    if not job_description or not job_description.strip():
        raise HTTPException(status_code=400, detail="Job description cannot be empty.")

    # Extract text from resume
    file_bytes = await resume.read()
    try:
        resume_text = extract_text(file_bytes, resume.filename)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    if len(resume_text.strip()) < 50:
        raise HTTPException(status_code=422, detail="Could not extract enough text from resume. Please check the file.")

    # Score the resume
    try:
        result = score_resume(resume_text, job_description)
        result["filename"] = resume.filename
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scoring failed: {str(e)}")


@app.post("/recruiter-mode")
async def recruiter_mode(
    resumes: List[UploadFile] = File(..., description="Multiple resume files (PDF or DOCX)"),
    job_description: str = Form(..., description="Job description text")
):
    """
    Recruiter Mode: Rank multiple resumes against a single job description.
    Returns a ranked list of candidates with scores.
    """
    if not resumes:
        raise HTTPException(status_code=400, detail="Please upload at least one resume.")
    if not job_description or not job_description.strip():
        raise HTTPException(status_code=400, detail="Job description cannot be empty.")

    # Extract text from all resumes
    resume_data = []
    for resume_file in resumes:
        validate_file(resume_file.filename)
        file_bytes = await resume_file.read()
        try:
            text = extract_text(file_bytes, resume_file.filename)
            resume_data.append({
                "filename": resume_file.filename,
                "candidate_name": extract_candidate_name(resume_file.filename),
                "text": text
            })
        except ValueError as e:
            # Include failed file with error note
            resume_data.append({
                "filename": resume_file.filename,
                "candidate_name": extract_candidate_name(resume_file.filename),
                "text": "",
                "error": str(e)
            })

    # Filter out files with no text
    valid_resumes = [r for r in resume_data if r.get("text", "").strip()]
    if not valid_resumes:
        raise HTTPException(status_code=422, detail="Could not extract text from any of the uploaded files.")

    # Rank all resumes
    try:
        ranked = rank_resumes(valid_resumes, job_description)
        return {
            "success": True,
            "total_candidates": len(ranked),
            "data": ranked
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ranking failed: {str(e)}")


# ── Run ────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
