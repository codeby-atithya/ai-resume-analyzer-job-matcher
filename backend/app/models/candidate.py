"""
Pydantic schemas used across the resume analyzer API.

These models define the shape of request bodies and response payloads.
They intentionally mirror the single `candidates` SQLite table so the
API stays predictable and easy to reason about.
"""

from typing import List, Optional
from pydantic import BaseModel, Field


class UploadResumeResponse(BaseModel):
    candidate_id: int
    candidate_name: str
    resume_path: str
    resume_text: str


class ExtractSkillsRequest(BaseModel):
    candidate_id: int


class ExtractSkillsResponse(BaseModel):
    candidate_id: int
    skills: List[str]


class MatchJobRequest(BaseModel):
    candidate_id: int
    job_description: str = Field(..., min_length=10)


class MatchJobResponse(BaseModel):
    candidate_id: int
    matching_score: float


class SuggestionsRequest(BaseModel):
    candidate_id: int
    job_description: Optional[str] = None


class SuggestionsResponse(BaseModel):
    candidate_id: int
    suggestions: List[str]


class RecommendJobsRequest(BaseModel):
    candidate_id: int


class RecommendJobsResponse(BaseModel):
    candidate_id: int
    recommended_roles: List[str]


class CandidateSummary(BaseModel):
    id: int
    candidate_name: str
    matching_score: Optional[float]
    status: str


class RecruiterDashboardResponse(BaseModel):
    candidates: List[CandidateSummary]


class ShortlistResponse(BaseModel):
    candidate_id: int
    status: str
