"""
Application entrypoint for the AI-Based Resume Analyzer & Job Matcher API.

Run locally with:
    uvicorn app.main:app --reload
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.database.db import init_db
from app.routes import recruiter, resume

app = FastAPI(
    title="AI-Based Resume Analyzer & Job Matcher",
    description="Resume parsing, skill extraction, job matching and recruiter dashboard API.",
    version="1.0.0",
)

# Allow the Vite dev server (and any other local frontend) to call the API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume.router, tags=["Resume"])
app.include_router(recruiter.router, tags=["Recruiter"])

# Serve uploaded resumes as static files, useful for debugging/inspection.
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


@app.on_event("startup")
def on_startup() -> None:
    init_db()


@app.get("/", tags=["Health"])
async def health_check():
    return {"status": "ok", "service": "resume-analyzer-api"}
