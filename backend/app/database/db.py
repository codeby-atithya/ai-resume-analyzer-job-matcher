"""
SQLite database connection and schema setup for the Resume Analyzer.

The database holds a single table, `candidates`, that stores everything
produced during the resume analysis pipeline: the parsed resume, the
extracted skills, the job-match score, the recommendation text and the
recruiter-facing status.
"""

import sqlite3
from pathlib import Path
from contextlib import contextmanager

DB_PATH = Path(__file__).resolve().parent.parent.parent / "resume_analyzer.db"


def init_db() -> None:
    """Create the candidates table if it does not already exist."""
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS candidates (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                candidate_name TEXT NOT NULL,
                resume_path TEXT NOT NULL,
                resume_text TEXT,
                extracted_skills TEXT,
                matching_score REAL,
                recommendation TEXT,
                status TEXT NOT NULL DEFAULT 'Pending'
            )
            """
        )
        conn.commit()


@contextmanager
def get_connection():
    """Yield a SQLite connection with row access by column name."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()
