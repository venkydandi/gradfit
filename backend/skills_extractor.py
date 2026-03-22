"""
skills_extractor.py
Extracts and normalizes skills from text using a taxonomy with alias mapping.
"""

import json
import os
import re
from typing import List, Dict

# Load taxonomy once at module level
_TAXONOMY_PATH = os.path.join(os.path.dirname(__file__), "skills_taxonomy.json")

def _load_taxonomy() -> Dict:
    with open(_TAXONOMY_PATH, "r") as f:
        return json.load(f)

TAXONOMY = _load_taxonomy()

def build_alias_map() -> Dict[str, str]:
    """
    Build a flat alias → canonical skill name map.
    e.g. "nodejs" -> "Node.js", "ml" -> "Machine Learning"
    """
    alias_map = {}
    for canonical_name, aliases in TAXONOMY["skills"].items():
        # The canonical name itself is always valid
        alias_map[canonical_name.lower()] = canonical_name
        for alias in aliases:
            alias_map[alias.lower()] = canonical_name
    return alias_map

# Build once
ALIAS_MAP = build_alias_map()


def extract_skills(text: str) -> List[str]:
    """
    Extract skills from text using alias mapping.
    Returns a list of canonical, normalized skill names.
    """
    if not text:
        return []

    text_lower = text.lower()
    found_skills = set()

    # Sort aliases by length (longest first) to match multi-word skills first
    sorted_aliases = sorted(ALIAS_MAP.keys(), key=len, reverse=True)

    for alias in sorted_aliases:
        # Use word boundary matching for short aliases to avoid false positives
        if len(alias) <= 3:
            pattern = r'\b' + re.escape(alias) + r'\b'
        else:
            pattern = re.escape(alias)

        if re.search(pattern, text_lower):
            canonical = ALIAS_MAP[alias]
            found_skills.add(canonical)

    return sorted(list(found_skills))


def get_missing_skills(resume_skills: List[str], required_skills: List[str]) -> List[str]:
    """Return skills that are required but missing from the resume."""
    resume_set = set(s.lower() for s in resume_skills)
    missing = []
    for skill in required_skills:
        if skill.lower() not in resume_set:
            missing.append(skill)
    return missing


def get_matched_skills(resume_skills: List[str], required_skills: List[str]) -> List[str]:
    """Return skills that are both required and present in the resume."""
    resume_set = set(s.lower() for s in resume_skills)
    matched = []
    for skill in required_skills:
        if skill.lower() in resume_set:
            matched.append(skill)
    return matched


def get_course_recommendations(missing_skills: List[str]) -> List[Dict]:
    """
    Return course recommendations for missing skills.
    Returns list of {skill, course, url} dicts.
    """
    recommendations = []
    course_map = TAXONOMY.get("course_recommendations", {})

    for skill in missing_skills:
        if skill in course_map:
            recommendations.append({
                "skill": skill,
                "course": course_map[skill]["course"],
                "url": course_map[skill]["url"]
            })

    return recommendations
