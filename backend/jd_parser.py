"""
jd_parser.py
Rule-based parser to extract required and optional skills from job descriptions.
"""

import re
from typing import Dict, List
from skills_extractor import extract_skills


# Keywords that signal REQUIRED skills
REQUIRED_TRIGGERS = [
    "must have", "required", "mandatory", "essential", "you must",
    "must be", "need to have", "we require", "minimum requirement",
    "you will need", "must possess", "compulsory", "obligatory",
    "qualifications required", "required skills", "must include"
]

# Keywords that signal OPTIONAL/PREFERRED skills
OPTIONAL_TRIGGERS = [
    "preferred", "good to have", "nice to have", "plus", "bonus",
    "advantageous", "desirable", "ideally", "would be great",
    "optional", "added advantage", "beneficial", "not required but",
    "preferred skills", "if you have", "familiarity with", "exposure to"
]


def split_into_sentences(text: str) -> List[str]:
    """Split JD text into sentences/bullet points."""
    # Split on newlines, bullet points, and sentence endings
    parts = re.split(r'[\n•\-\*]|(?<=[.!?])\s+', text)
    return [p.strip() for p in parts if len(p.strip()) > 5]


def parse_jd(jd_text: str) -> Dict:
    """
    Parse job description and return required + optional skills.

    Strategy:
    1. Extract all skills from the full JD text
    2. For each sentence, check if it contains a required/optional trigger
    3. Classify skills in that sentence accordingly
    4. Skills not in any trigger sentence default to required
    """
    if not jd_text or not jd_text.strip():
        return {"required_skills": [], "optional_skills": [], "all_skills": []}

    jd_lower = jd_text.lower()
    sentences = split_into_sentences(jd_text)

    required_skills = set()
    optional_skills = set()

    for sentence in sentences:
        sentence_lower = sentence.lower()
        sentence_skills = extract_skills(sentence)

        if not sentence_skills:
            continue

        is_required = any(trigger in sentence_lower for trigger in REQUIRED_TRIGGERS)
        is_optional = any(trigger in sentence_lower for trigger in OPTIONAL_TRIGGERS)

        if is_optional and not is_required:
            optional_skills.update(sentence_skills)
        else:
            # Default: treat as required
            required_skills.update(sentence_skills)

    # Skills found in both → keep in required
    optional_skills -= required_skills

    # All skills in the JD
    all_skills = extract_skills(jd_text)

    # Any skill in all_skills but not classified → add to required
    classified = required_skills | optional_skills
    for skill in all_skills:
        if skill not in classified:
            required_skills.add(skill)

    return {
        "required_skills": sorted(list(required_skills)),
        "optional_skills": sorted(list(optional_skills)),
        "all_skills": sorted(list(all_skills))
    }
