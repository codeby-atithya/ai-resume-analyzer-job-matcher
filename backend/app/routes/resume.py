"""
API routes covering the core resume analysis pipeline:

    POST /upload-resume
    POST /extract-skills
    POST /match-job
    POST /suggestions
    POST /recommend-jobs
"""

import json
import shutil
import uuid
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.database.db import get_connection
from app.models.candidate import (
    ExtractSkillsRequest,
    ExtractSkillsResponse,
    MatchJobRequest,
    MatchJobResponse,
    RecommendJobsRequest,
    RecommendJobsResponse,
    SuggestionsRequest,
    SuggestionsResponse,
    UploadResumeResponse,
)
from app.utils import gemini_service
from app.utils.pdf_parser import extract_text_from_pdf, guess_candidate_name

router = APIRouter()

UPLOAD_DIR = Path(__file__).resolve().parent.parent.parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)


def _get_candidate_or_404(conn, candidate_id: int):
    row = conn.execute(
        "SELECT * FROM candidates WHERE id = ?", (candidate_id,)
    ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Candidate not found")
    return row


@router.post("/upload-resume", response_model=UploadResumeResponse)
async def upload_resume(file: UploadFile = File(...)):
    if file.content_type != "application/pdf" and not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF resumes are supported")

    unique_name = f"{uuid.uuid4().hex}_{file.filename}"
    destination = UPLOAD_DIR / unique_name

    with destination.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        resume_text = extract_text_from_pdf(str(destination))
    except ValueError as exc:
        destination.unlink(missing_ok=True)
        raise HTTPException(status_code=422, detail=str(exc))

    candidate_name = guess_candidate_name(resume_text, fallback=Path(file.filename).stem)

    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO candidates (candidate_name, resume_path, resume_text, status)
            VALUES (?, ?, ?, 'Pending')
            """,
            (candidate_name, str(destination), resume_text),
        )
        conn.commit()
        candidate_id = cursor.lastrowid

    return UploadResumeResponse(
        candidate_id=candidate_id,
        candidate_name=candidate_name,
        resume_path=str(destination),
        resume_text=resume_text,
    )


@router.post("/extract-skills", response_model=ExtractSkillsResponse)
async def extract_skills(payload: ExtractSkillsRequest):
    with get_connection() as conn:
        candidate = _get_candidate_or_404(conn, payload.candidate_id)
        skills = gemini_service.extract_skills(candidate["resume_text"])

        conn.execute(
            "UPDATE candidates SET extracted_skills = ? WHERE id = ?",
            (json.dumps(skills), payload.candidate_id),
        )
        conn.commit()

    return ExtractSkillsResponse(candidate_id=payload.candidate_id, skills=skills)


@router.post("/match-job", response_model=MatchJobResponse)
async def match_job(payload: MatchJobRequest):
    with get_connection() as conn:
        candidate = _get_candidate_or_404(conn, payload.candidate_id)
        skills = json.loads(candidate["extracted_skills"] or "[]")

        score = gemini_service.calculate_match_score(
            candidate["resume_text"], payload.job_description, skills
        )

        conn.execute(
            "UPDATE candidates SET matching_score = ?, status = ? WHERE id = ?",
            (score, "Reviewed", payload.candidate_id),
        )
        conn.commit()

    return MatchJobResponse(candidate_id=payload.candidate_id, matching_score=score)


@router.post("/suggestions", response_model=SuggestionsResponse)
async def suggestions(payload: SuggestionsRequest):
    with get_connection() as conn:
        candidate = _get_candidate_or_404(conn, payload.candidate_id)

        suggestion_list = gemini_service.generate_suggestions(
            candidate["resume_text"], payload.job_description or ""
        )

        conn.execute(
            "UPDATE candidates SET recommendation = ? WHERE id = ?",
            (json.dumps({"suggestions": suggestion_list}), payload.candidate_id),
        )
        conn.commit()

    return SuggestionsResponse(candidate_id=payload.candidate_id, suggestions=suggestion_list)


@router.post("/recommend-jobs", response_model=RecommendJobsResponse)
async def recommend_jobs(payload: RecommendJobsRequest):
    with get_connection() as conn:
        candidate = _get_candidate_or_404(conn, payload.candidate_id)
        skills = json.loads(candidate["extracted_skills"] or "[]")

        roles = gemini_service.recommend_job_roles(skills)

    return RecommendJobsResponse(candidate_id=payload.candidate_id, recommended_roles=roles)
