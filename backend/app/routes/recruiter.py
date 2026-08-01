"""
API routes powering the recruiter dashboard:

    GET  /recruiter
    POST /recruiter/{candidate_id}/shortlist
"""

from fastapi import APIRouter, HTTPException

from app.database.db import get_connection
from app.models.candidate import CandidateSummary, RecruiterDashboardResponse, ShortlistResponse

router = APIRouter()


@router.get("/recruiter", response_model=RecruiterDashboardResponse)
async def get_recruiter_dashboard():
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, candidate_name, matching_score, status
            FROM candidates
            ORDER BY matching_score IS NULL, matching_score DESC
            """
        ).fetchall()

    candidates = [
        CandidateSummary(
            id=row["id"],
            candidate_name=row["candidate_name"],
            matching_score=row["matching_score"],
            status=row["status"],
        )
        for row in rows
    ]

    return RecruiterDashboardResponse(candidates=candidates)


@router.post("/recruiter/{candidate_id}/shortlist", response_model=ShortlistResponse)
async def shortlist_candidate(candidate_id: int):
    with get_connection() as conn:
        row = conn.execute(
            "SELECT id, status FROM candidates WHERE id = ?", (candidate_id,)
        ).fetchone()

        if row is None:
            raise HTTPException(status_code=404, detail="Candidate not found")

        new_status = "Pending" if row["status"] == "Shortlisted" else "Shortlisted"

        conn.execute(
            "UPDATE candidates SET status = ? WHERE id = ?", (new_status, candidate_id)
        )
        conn.commit()

    return ShortlistResponse(candidate_id=candidate_id, status=new_status)
