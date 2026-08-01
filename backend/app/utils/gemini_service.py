"""
Thin wrapper around the Google Gemini API used for the NLP-driven parts
of the pipeline: skill extraction, job-match scoring, resume
improvement suggestions and job-role recommendations.

Every public function degrades gracefully to a lightweight rule-based
fallback if `GEMINI_API_KEY` is not configured, or if the Gemini call
fails for any reason (network issue, rate limit, malformed response).
This keeps the API usable end-to-end during local development even
before a key has been provisioned.
"""

import json
import os
import re
from typing import List

import httpx
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
GEMINI_URL = (
    f"https://generativelanguage.googleapis.com/v1beta/models/"
    f"{GEMINI_MODEL}:generateContent"
)

# A compact vocabulary used only by the offline fallback matcher below.
# Gemini is the primary extraction path; this list simply keeps the
# feature usable without a configured API key.
_COMMON_SKILLS = [
    "python", "java", "javascript", "typescript", "c++", "c", "sql", "html",
    "css", "react", "react.js", "node.js", "express", "django", "flask",
    "fastapi", "spring boot", "angular", "vue", "next.js", "tailwind css",
    "bootstrap", "mongodb", "mysql", "postgresql", "sqlite", "redis",
    "docker", "kubernetes", "aws", "azure", "gcp", "git", "github",
    "linux", "rest api", "graphql", "machine learning", "deep learning",
    "tensorflow", "pytorch", "pandas", "numpy", "scikit-learn", "nlp",
    "data analysis", "data structures", "algorithms", "system design",
    "ci/cd", "jenkins", "agile", "scrum", "unit testing", "microservices",
]


def _call_gemini(prompt: str) -> str:
    """Send a single-turn prompt to Gemini and return the raw text reply.

    Raises on any failure so callers can fall back cleanly.
    """
    if not GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.2, "maxOutputTokens": 1024},
    }

    response = httpx.post(
        GEMINI_URL,
        params={"key": GEMINI_API_KEY},
        json=payload,
        timeout=30.0,
    )
    response.raise_for_status()
    data = response.json()

    return data["candidates"][0]["content"]["parts"][0]["text"]


def _extract_json(text: str):
    """Pull the first JSON array/object out of a model response."""
    match = re.search(r"[\[{].*[\]}]", text, re.DOTALL)
    if not match:
        raise ValueError("No JSON found in Gemini response")
    return json.loads(match.group(0))


# ---------------------------------------------------------------------
# Skill extraction
# ---------------------------------------------------------------------

def extract_skills(resume_text: str) -> List[str]:
    prompt = (
        "You are a resume parsing engine. Read the resume text below and "
        "return ONLY a JSON array of the candidate's technical and "
        "professional skills (tools, languages, frameworks, platforms, "
        "and core competencies). No explanation, no markdown, JSON only.\n\n"
        f"Resume:\n{resume_text[:6000]}"
    )
    try:
        raw = _call_gemini(prompt)
        skills = _extract_json(raw)
        return sorted({str(s).strip() for s in skills if str(s).strip()})
    except Exception:
        return _fallback_extract_skills(resume_text)


def _fallback_extract_skills(resume_text: str) -> List[str]:
    lowered = resume_text.lower()
    found = [skill for skill in _COMMON_SKILLS if skill in lowered]
    return sorted({skill.title() if " " not in skill else skill for skill in found})


# ---------------------------------------------------------------------
# Job-description matching score
# ---------------------------------------------------------------------

def calculate_match_score(resume_text: str, job_description: str, skills: List[str]) -> float:
    prompt = (
        "You are an ATS-style resume screening engine. Compare the resume "
        "against the job description and return ONLY a JSON object of the "
        'exact shape {"score": <number 0-100>}. The score reflects how '
        "well the candidate's skills and experience match the job "
        "requirements.\n\n"
        f"Resume:\n{resume_text[:6000]}\n\n"
        f"Job Description:\n{job_description[:3000]}"
    )
    try:
        raw = _call_gemini(prompt)
        result = _extract_json(raw)
        score = float(result["score"])
        return max(0.0, min(100.0, round(score, 1)))
    except Exception:
        return _fallback_match_score(job_description, skills)


def _fallback_match_score(job_description: str, skills: List[str]) -> float:
    if not skills:
        return 0.0
    lowered_jd = job_description.lower()
    matched = [s for s in skills if s.lower() in lowered_jd]
    ratio = len(matched) / max(len(skills), 1)
    return round(min(ratio * 100, 100.0), 1)


# ---------------------------------------------------------------------
# Resume improvement suggestions
# ---------------------------------------------------------------------

def generate_suggestions(resume_text: str, job_description: str) -> List[str]:
    prompt = (
        "You are a resume coach. Compare the resume with the job "
        "description and return ONLY a JSON array of 3 to 6 short, "
        "specific, actionable suggestions to improve the resume for this "
        "role. No explanation, JSON array of strings only.\n\n"
        f"Resume:\n{resume_text[:6000]}\n\n"
        f"Job Description:\n{job_description[:3000] if job_description else 'General best practices.'}"
    )
    try:
        raw = _call_gemini(prompt)
        suggestions = _extract_json(raw)
        return [str(s).strip() for s in suggestions if str(s).strip()][:6]
    except Exception:
        return _fallback_suggestions()


def _fallback_suggestions() -> List[str]:
    return [
        "Quantify achievements with concrete metrics (e.g. improved performance by 30%).",
        "Align your listed skills more closely with the target job description's keywords.",
        "Keep bullet points action-oriented, starting each with a strong verb.",
        "Remove outdated or irrelevant experience to keep the resume focused.",
        "Ensure formatting is consistent and the resume fits on one page.",
    ]


# ---------------------------------------------------------------------
# Job role recommendations
# ---------------------------------------------------------------------

def recommend_job_roles(skills: List[str]) -> List[str]:
    prompt = (
        "You are a career advisor. Based on the following list of skills, "
        "return ONLY a JSON array of 3 to 6 suitable job role titles for "
        "this candidate. No explanation, JSON array of strings only.\n\n"
        f"Skills: {', '.join(skills) if skills else 'Not specified'}"
    )
    try:
        raw = _call_gemini(prompt)
        roles = _extract_json(raw)
        return [str(r).strip() for r in roles if str(r).strip()][:6]
    except Exception:
        return _fallback_recommend_roles(skills)


def _fallback_recommend_roles(skills: List[str]) -> List[str]:
    lowered = {s.lower() for s in skills}
    roles = []

    if lowered & {"react", "react.js", "vue", "angular", "css", "html"}:
        roles.append("Frontend Developer")
    if lowered & {"node.js", "express", "django", "flask", "fastapi", "spring boot"}:
        roles.append("Backend Developer")
    if lowered & {"react", "node.js", "express", "django"} and len(lowered) > 4:
        roles.append("Full Stack Developer")
    if lowered & {"machine learning", "deep learning", "tensorflow", "pytorch", "nlp"}:
        roles.append("Machine Learning Engineer")
    if lowered & {"data analysis", "pandas", "numpy", "sql"}:
        roles.append("Data Analyst")
    if lowered & {"docker", "kubernetes", "aws", "azure", "gcp", "ci/cd", "jenkins"}:
        roles.append("DevOps Engineer")

    if not roles:
        roles.append("Software Engineer")

    return roles[:6]
