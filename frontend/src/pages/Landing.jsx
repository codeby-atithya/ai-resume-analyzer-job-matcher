import { Link } from "react-router-dom";
import { ArrowRight, ListChecks, ScanSearch, Target } from "lucide-react";

const FEATURES = [
  {
    icon: ScanSearch,
    title: "Skill Extraction",
    description: "Automatically pull technical and professional skills straight from your resume.",
  },
  {
    icon: Target,
    title: "Job Match Scoring",
    description: "See exactly how well your resume aligns with a specific job description.",
  },
  {
    icon: ListChecks,
    title: "Improvement Suggestions",
    description: "Get targeted, actionable suggestions to strengthen your resume for the role.",
  },
];

export default function Landing() {
  return (
    <div className="container-page py-20 sm:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <span className="badge">AI-Based Resume Analyzer & Job Matcher</span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
          Know exactly how your resume stacks up
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-500 sm:text-lg">
          Upload your resume, compare it against any job description, and get a clear
          matching score along with the skills and improvements that matter most.
        </p>
        <div className="mt-8 flex items-center justify-center">
          <Link to="/upload" className="btn-primary">
            Upload Resume
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="mt-20 grid grid-cols-1 gap-5 sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, description }) => (
          <div key={title} className="card px-6 py-7">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50">
              <Icon className="h-5 w-5 text-primary-600" />
            </span>
            <h3 className="mt-4 text-sm font-semibold text-ink-900">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
