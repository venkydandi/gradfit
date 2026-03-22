# 🎓 GradFit — AI Powered Resume Analyzer

> Resume Content Scoring and Improvement Suggestion Using NLP and Rule-Based Techniques

![Python](https://img.shields.io/badge/Python-3.10+-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-green)
![React](https://img.shields.io/badge/React-18-blue)
![NLP](https://img.shields.io/badge/NLP-sentence--transformers-purple)

---

## 📌 About

GradFit is a hybrid AI-powered resume analyzer that combines:
- **Semantic Similarity** (sentence-transformers, all-MiniLM-L6-v2)
- **Rule-Based Skill Extraction** (taxonomy + alias mapping)
- **Resume Quality Scoring** (section detection)

It has two modes:
- **Student Mode** — Score your resume vs a job description, identify skill gaps, get course recommendations
- **Recruiter Mode** — Upload multiple resumes and rank candidates against one job description

---

## ✨ Features

- ✅ PDF and DOCX resume support
- ✅ 70% semantic + 30% skills match ATS scoring
- ✅ 60+ skill taxonomy with alias mapping
- ✅ Rule-based JD parser (required vs optional skills)
- ✅ Resume quality check (section detection)
- ✅ Course recommendations for missing skills (Coursera/Udemy)
- ✅ Multi-resume ranking for recruiters
- ✅ Modern dark-themed React UI

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.10+, FastAPI, Uvicorn |
| NLP | sentence-transformers (all-MiniLM-L6-v2), scikit-learn |
| File Parsing | PyMuPDF (PDF), python-docx (DOCX) |
| Frontend | React 18, Axios |
| Styling | Custom CSS (dark theme) |

---

## 📁 Project Structure

```
gradfit/
├── backend/
│   ├── main.py                  # FastAPI app + routes
│   ├── resume_extractor.py      # PDF/DOCX text extraction
│   ├── skills_extractor.py      # Skills extraction + alias mapping
│   ├── jd_parser.py             # Job description rule-based parser
│   ├── scoring_engine.py        # Core scoring (semantic + skills)
│   ├── skills_taxonomy.json     # 60 skills + course recommendations
│   └── requirements.txt
├── frontend/
│   ├── public/index.html
│   └── src/
│       ├── App.jsx              # Main app + navigation
│       ├── App.css              # Global styles
│       ├── StudentMode.jsx      # Student mode UI
│       ├── RecruiterMode.jsx    # Recruiter mode UI
│       └── index.js
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/gradfit.git
cd gradfit
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
```

### 3. Run the Backend
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
API will be live at: `http://localhost:8000`
Swagger docs at: `http://localhost:8000/docs`

### 4. Frontend Setup
```bash
cd frontend
npm install
npm start
```
Frontend will be live at: `http://localhost:3000`

---

## 🔌 API Endpoints

### `GET /health`
Health check.
```json
{ "status": "ok", "message": "GradFit API is running" }
```

### `POST /student-mode`
**Form data:**
- `resume` — PDF or DOCX file
- `job_description` — string

**Response:**
```json
{
  "success": true,
  "data": {
    "ats_score": 78,
    "semantic_score": 82.5,
    "skills_score": 66.7,
    "quality_score": 8.5,
    "matched_skills": ["Python", "FastAPI", "Docker"],
    "missing_skills": ["Kubernetes", "AWS"],
    "course_recommendations": [
      {
        "skill": "AWS",
        "course": "AWS Certified Cloud Practitioner",
        "url": "https://www.coursera.org/..."
      }
    ],
    "missing_sections": ["Certifications"]
  }
}
```

### `POST /recruiter-mode`
**Form data:**
- `resumes` — multiple PDF/DOCX files
- `job_description` — string

**Response:**
```json
{
  "success": true,
  "total_candidates": 3,
  "data": [
    { "rank": 1, "candidate_name": "Ashok E", "ats_score": 85, ... },
    { "rank": 2, "candidate_name": "Karthik A", "ats_score": 72, ... }
  ]
}
```

---

## 🧠 Scoring Formula

```
ATS Score = (Semantic Similarity × 0.70) + (Skills Match × 0.30)
```

- **Semantic Similarity** — cosine similarity between resume and JD embeddings using `all-MiniLM-L6-v2`
- **Skills Match** — matched required skills / total required skills

---

## 👥 Team

| Name | Roll No |
|---|---|
| E Ashok | 23FE1A4414 |
| D Venkataramana | 23FE1A4413 |
| A Karthik | 23FE1A4403 |
| K Trinath Ganesh | 23FE1A4424 |

**Guide:** P Ramya M.Tech, Assistant Professor, CSE Dept.  
**Institution:** Vignan's Lara Institute of Technology and Science

---

## 📄 References

1. Weerasinghe et al., "Resume Content Scoring and Improvement Suggestions Using NLP and Rule-Based Techniques," ICITR 2023
2. Warusawithana et al., "Layout-Aware Resume Parsing Using NLP and Rule-Based Techniques," ICITR 2023
3. Mankawade et al., "Resume Analysis and Job Recommendation," I2CT 2023
