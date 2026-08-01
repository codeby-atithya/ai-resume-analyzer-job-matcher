"""
Resume PDF parsing utilities, built on top of pdfplumber.
"""

import pdfplumber


def extract_text_from_pdf(file_path: str) -> str:
    """Extract and return all text content from a PDF resume.

    Raises:
        ValueError: if no extractable text is found (e.g. a scanned,
            image-only PDF).
    """
    pages_text = []

    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                pages_text.append(text)

    full_text = "\n".join(pages_text).strip()

    if not full_text:
        raise ValueError(
            "No readable text found in the uploaded PDF. "
            "Please upload a text-based resume, not a scanned image."
        )

    return full_text


def guess_candidate_name(resume_text: str, fallback: str) -> str:
    """Best-effort guess of the candidate's name from the top of the resume.

    Resumes conventionally open with the candidate's full name on the
    first non-empty line. If that line looks implausible (too long, or
    contains an email/phone number) we fall back to the uploaded file
    name instead.
    """
    for line in resume_text.splitlines():
        candidate = line.strip()
        if not candidate:
            continue
        if "@" in candidate or any(char.isdigit() for char in candidate):
            break
        if 2 <= len(candidate.split()) <= 5 and len(candidate) <= 60:
            return candidate
        break

    return fallback
