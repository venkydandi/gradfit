"""
scoring_engine.py
Core scoring engine: semantic similarity (70%) + skills match (30%)
+ resume quality check + course recommendations.
"""

import re
from typing import Dict, List

from skills_extractor import (
    extract_skills, get_matched_skills,
    get_missing_skills, get_course_recommendations
)
from jd_parser import parse_jd


# Sections we expect in a good resume
EXPECTED_SECTIONS = [
    "education", "experience", "skills", "projects",
    "contact", "certifications", "summary", "objective",
    "achievements", "publications"
]

# Minimum important sections
CORE_SECTIONS = ["education", "experience", "skills", "contact"]


def compute_semantic_similarity(resume_text: str, jd_text: str) -> float:
    """
    Compute semantic similarity between resume and JD
    using sentence-transformers (all-MiniLM-L6-v2).
    Returns a float between 0 and 1.
    """
    try:
        from sentence_transformers import SentenceTransformer
        from sklearn.metrics.pairwise import cosine_similarity
        import numpy as np

        model = SentenceTransformer("all-MiniLM-L6-v2")

        # Encode both texts
        resume_embedding = model.encode([resume_text[:2000]])  # limit tokens
        jd_embedding = model.encode([jd_text[:1000]])

        similarity = cosine_similarity(resume_embedding, jd_embedding)[0][0]
        return float(round(similarity, 4))

    except ImportError:
        # Fallback: simple keyword overlap ratio
        resume_words = set(resume_text.lower().split())
        jd_words = set(jd_text.lower().split())
        if not jd_words:
            return 0.0
        overlap = len(resume_words & jd_words) / len(jd_words)
        return float(round(min(overlap * 2, 1.0), 4))


def compute_skills_score(matched: List[str], required: List[str]) -> float:
    """Skills match score = matched required skills / total required skills."""
    if not required:
        return 1.0
    return round(len(matched) / len(required), 4)


def check_resume_quality(resume_text: str) -> Dict:
    """
    Check resume structure quality.
    Returns quality_score (0-10) and list of missing sections.
    """
    text_lower = resume_text.lower()
    found_sections = []
    missing_sections = []

    for section in EXPECTED_SECTIONS:
        # Check if section header appears in the text
        if re.search(r'\b' + section + r'\b', text_lower):
            found_sections.append(section.title())
        elif section in CORE_SECTIONS:
            missing_sections.append(section.title())

    # Score: core sections are weighted more
    core_found = sum(1 for s in CORE_SECTIONS if s in text_lower)
    extra_found = len(found_sections) - core_found

    # Core sections = 7 points, extra sections = up to 3 bonus points
    core_score = (core_found / len(CORE_SECTIONS)) * 7
    bonus_score = min(extra_found * 0.5, 3)
    quality_score = round(min(core_score + bonus_score, 10), 1)

    return {
        "quality_score": quality_score,
        "found_sections": found_sections,
        "missing_sections": missing_sections
    }


def score_resume(resume_text: str, jd_text: str) -> Dict:
    """
    Main scoring function.
    Returns complete analysis result for Student Mode.
    """
    if not resume_text or not jd_text:
        raise ValueError("Resume text and job description cannot be empty.")

    # Step 1: Parse JD
    jd_parsed = parse_jd(jd_text)
    required_skills = jd_parsed["required_skills"]
    optional_skills = jd_parsed["optional_skills"]

    # Step 2: Extract resume skills
    resume_skills = extract_skills(resume_text)

    # Step 3: Match skills
    matched_skills = get_matched_skills(resume_skills, required_skills)
    missing_skills = get_missing_skills(resume_skills, required_skills)

    # Step 4: Compute scores
    semantic_score = compute_semantic_similarity(resume_text, jd_text)
    skills_score = compute_skills_score(matched_skills, required_skills)

    # Weighted ATS score: 70% semantic + 30% skills
    ats_raw = (semantic_score * 0.70) + (skills_score * 0.30)
    ats_score = int(round(ats_raw * 100))

    # Step 5: Resume quality
    quality_result = check_resume_quality(resume_text)

    # Step 6: Course recommendations for missing skills
    courses = get_course_recommendations(missing_skills)

    return {
        "ats_score": ats_score,
        "semantic_score": round(semantic_score * 100, 1),
        "skills_score": round(skills_score * 100, 1),
        "quality_score": quality_result["quality_score"],
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "optional_skills_found": get_matched_skills(resume_skills, optional_skills),
        "resume_skills": resume_skills,
        "required_skills": required_skills,
        "found_sections": quality_result["found_sections"],
        "missing_sections": quality_result["missing_sections"],
        "course_recommendations": courses
    }


def rank_resumes(resumes: List[Dict], jd_text: str) -> List[Dict]:
    """
    Recruiter Mode: score and rank multiple resumes.
    resumes: list of {filename, text}
    Returns sorted list with rank added.
    """
    results = []

    for resume in resumes:
        try:
            result = score_resume(resume["text"], jd_text)
            result["filename"] = resume["filename"]
            result["candidate_name"] = resume.get("candidate_name", resume["filename"])
            results.append(result)
        except Exception as e:
            results.append({
                "filename": resume["filename"],
                "candidate_name": resume.get("candidate_name", resume["filename"]),
                "ats_score": 0,
                "error": str(e)
            })

    # Sort by ATS score descending
    results.sort(key=lambda x: x.get("ats_score", 0), reverse=True)

    # Add rank
    for i, result in enumerate(results):
        result["rank"] = i + 1

    return results
