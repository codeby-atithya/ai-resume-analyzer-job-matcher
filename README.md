# AI-Based Resume Analyzer & Job Matcher

A production-ready full-stack web application that analyzes resumes, extracts skills, matches them against job descriptions, provides improvement suggestions, and recommends suitable job roles.

## 🎯 Features

- **Resume Upload & Parsing** – Upload PDF resumes with automatic text extraction
- **Skill Extraction** – NLP-powered technical and professional skill identification
- **Job Description Matching** – Compare resumes against job descriptions with a percentage score
- **Resume Improvement Suggestions** – Receive actionable recommendations to strengthen your resume
- **Job Role Recommendations** – Discover suitable career paths based on your extracted skills
- **Recruiter Dashboard** – Professional table view for reviewing candidates and shortlisting

## 🏗️ Tech Stack

### Frontend
- **React** – Component-based UI library
- **Vite** – Ultra-fast build tool and dev server
- **Tailwind CSS** – Utility-first styling
- **React Router** – Client-side routing
- **Axios** – HTTP client
- **Lucide React** – Icon library

### Backend
- **FastAPI** – Modern, fast Python web framework
- **Uvicorn** – ASGI server
- **SQLite** – Lightweight database
- **pdfplumber** – PDF text extraction
- **Google Gemini API** – AI-powered NLP (with graceful fallback to rule-based extraction)

## 📋 Project Structure

```
resume-analyzer/
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable React components
│   │   ├── pages/            # Page-level components
│   │   ├── services/         # API client
│   │   ├── App.jsx           # Router setup
│   │   ├── main.jsx          # Entry point
│   │   └── index.css         # Global styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── .env.example
├── backend/
│   ├── app/
│   │   ├── routes/           # API route handlers
│   │   ├── models/           # Pydantic schemas
│   │   ├── database/         # SQLite setup
│   │   ├── utils/            # Helpers (PDF, Gemini)
│   │   └── main.py           # FastAPI app
│   ├── uploads/              # Resume storage directory
│   ├── requirements.txt
│   └── .env.example
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** 16+ (for frontend)
- **Python** 3.8+ (for backend)
- **pip** (Python package manager)

### Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment (optional but recommended):**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment (optional – add your Gemini API key):**
   ```bash
   cp .env.example .env
   # Edit .env and add your GEMINI_API_KEY from https://aistudio.google.com/app/apikey
   ```

5. **Run the server:**
   ```bash
   uvicorn app.main:app --reload
   ```
   Server runs at `http://localhost:8000`

### Frontend Setup

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure API endpoint (optional):**
   ```bash
   cp .env.example .env
   # Edit .env if your backend is not at http://localhost:8000
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Server runs at `http://localhost:5173`

### Verify Everything Works

1. Open your browser to `http://localhost:5173`
2. You should see the landing page with "Upload Resume" button
3. Click "Upload Resume" and upload a PDF (or use the sample in your file system)
4. Paste a job description and click "Analyze Resume"
5. View the extracted skills, match score, and recommendations
6. Navigate to "Recruiter Dashboard" to see all analyzed candidates

## 🔌 API Endpoints

All endpoints are mounted at the backend's base URL (default: `http://localhost:8000`).

### Resume Analysis

**POST** `/upload-resume`
- Upload and parse a PDF resume
- Request: multipart form data with `file` field (PDF)
- Response: `{ candidate_id, candidate_name, resume_path, resume_text }`

**POST** `/extract-skills`
- Extract skills from a stored resume
- Request: `{ candidate_id }`
- Response: `{ candidate_id, skills: [string] }`

**POST** `/match-job`
- Compare resume against a job description
- Request: `{ candidate_id, job_description }`
- Response: `{ candidate_id, matching_score }`

**POST** `/suggestions`
- Get resume improvement suggestions for a job
- Request: `{ candidate_id, job_description }`
- Response: `{ candidate_id, suggestions: [string] }`

**POST** `/recommend-jobs`
- Recommend job roles based on extracted skills
- Request: `{ candidate_id }`
- Response: `{ candidate_id, recommended_roles: [string] }`

### Recruiter Dashboard

**GET** `/recruiter`
- Fetch all analyzed candidates for the dashboard
- Response: `{ candidates: [{ id, candidate_name, matching_score, status }] }`

**POST** `/recruiter/{candidate_id}/shortlist`
- Toggle a candidate's shortlist status
- Response: `{ candidate_id, status }`

## 🗄️ Database Schema

### Candidates Table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| candidate_name | TEXT | Name extracted from resume or filename |
| resume_path | TEXT | Path to uploaded PDF file |
| resume_text | TEXT | Full extracted text from the PDF |
| extracted_skills | TEXT | JSON array of skills (from Gemini or fallback) |
| matching_score | REAL | Percentage match against the job description |
| recommendation | TEXT | JSON object with improvement suggestions |
| status | TEXT | Pending \| Reviewed \| Shortlisted |

The database is automatically created on first run.

## 🧠 AI Features

### Gemini Integration (Optional)

If a `GEMINI_API_KEY` is configured in `.env`, the backend uses Google Gemini API for:
- Skill extraction with context awareness
- Job-description matching with semantic understanding
- Natural-language improvement suggestions
- Intelligent job-role recommendations

### Graceful Fallback

If no API key is configured or Gemini is unreachable, the application falls back to:
- Rule-based keyword matching for skill extraction
- Overlap-based scoring for job matching
- Templated suggestions (always accurate and helpful)
- Heuristic job-role recommendations based on skill categories

This ensures the application is fully functional during development and testing.

## 🎨 Design & UI

The frontend follows a **modern SaaS aesthetic** inspired by Linear, Notion, Vercel, and Stripe:

- **Clean, minimal layout** with ample whitespace
- **White background** with light gray sections
- **Blue primary accent** (`#2563EB`) for CTAs and highlights
- **Rounded-xl cards** with soft shadows
- **Premium typography** using Inter (body) and JetBrains Mono (data)
- **Smooth transitions** and hover effects
- **Fully responsive** on mobile, tablet, and desktop

No glassmorphism, gradients, or oversized illustrations—just professional, elegant design.

## 📦 Deployment

### Frontend (Static Build)

1. Build the production bundle:
   ```bash
   npm run build
   ```

2. The `dist/` folder contains static assets ready for any hosting (Vercel, Netlify, GitHub Pages, etc.)

### Backend (Python Server)

1. Install production dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Run with a production ASGI server (e.g., Gunicorn + Uvicorn):
   ```bash
   pip install gunicorn
   gunicorn -w 4 -k uvicorn.workers.UvicornWorker app.main:app
   ```

3. Set environment variables in your hosting platform:
   - `GEMINI_API_KEY` (if using AI features)
   - `GEMINI_MODEL` (default: `gemini-1.5-flash`)

## 🔐 Security Notes

- Resume PDFs are stored server-side in the `uploads/` directory
- No authentication layer—this is an internship project for educational use
- For production: add user authentication, enable HTTPS, sanitize inputs, and follow OWASP guidelines

## 🐛 Troubleshooting

**Frontend won't connect to backend:**
- Ensure the backend is running at `http://localhost:8000`
- Check CORS is enabled (it is by default for `localhost:5173`)
- Update `VITE_API_BASE_URL` in `.env` if your backend is at a different URL

**PDF upload fails:**
- Ensure the file is a valid PDF with readable text (not a scanned image)
- Check the `uploads/` directory has write permissions

**Gemini API errors:**
- If no API key is configured, the app uses fallback logic automatically
- To enable Gemini features, get a free API key from https://aistudio.google.com/app/apikey

**Database errors:**
- Delete `resume_analyzer.db` and restart the backend to reinitialize

## 📝 Code Quality

- **Modular architecture** with clear separation of concerns
- **Reusable components** across the frontend
- **Well-commented code** with docstrings on all utilities
- **Clean, readable naming** conventions throughout
- **Production-ready folder structure** with no placeholder code or TODOs

## 📄 License

This project is provided as-is for educational and internship purposes.

---

**Questions?** Review the code comments or check the API endpoints documentation in the README above.
