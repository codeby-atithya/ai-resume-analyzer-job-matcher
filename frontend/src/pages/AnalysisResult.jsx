import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowRight, LayoutGrid } from "lucide-react";
import ScoreDisplay from "../components/ScoreDisplay.jsx";
import SkillTag from "../components/SkillTag.jsx";
import JobRoleCard from "../components/JobRoleCard.jsx";

export default function AnalysisResult() {
  const { candidateId } = useParams();
  const location = useLocation();
  const result = location.state;

  if (!result) {
    return (
      <div className="container-page max-w-xl py-24 text-center">
        <h1 className="text-2xl font-semibold text-ink-900">No analysis data found</h1>
        <p className="mt-2 text-sm text-ink-500">
          Please upload a resume first to see its analysis.
        </p>
        <Link to="/upload" className="btn-primary mt-6 inline-flex">
          Upload Resume <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const { candidateName, skills, matchingScore, suggestions, recommendedRoles } = result;

  return (
    <div className="container-page max-w-4xl py-14">
      <div className="flex flex-col gap-1">
        <span className="badge w-fit">Candidate #{candidateId}</span>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900">
          {candidateName}
        </h1>
        <p className="text-sm text-ink-500">Resume analysis complete</p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <ScoreDisplay score={matchingScore} />
        </div>

        <div className="card lg:col-span-2 px-6 py-6">
          <h2 className="text-sm font-semibold text-ink-900">Extracted Skills</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {skills.length > 0 ? (
              skills.map((skill) => <SkillTag key={skill} skill={skill} />)
            ) : (
              <p className="text-sm text-ink-500">No skills were detected in this resume.</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card px-6 py-6">
          <h2 className="text-sm font-semibold text-ink-900">Resume Improvement Suggestions</h2>
          <ul className="mt-4 space-y-3">
            {suggestions.map((suggestion, index) => (
              <li key={index} className="flex gap-3 text-sm leading-relaxed text-ink-600">
                <span className="mt-0.5 font-mono text-xs text-primary-500">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {suggestion}
              </li>
            ))}
          </ul>
        </div>

        <div className="card px-6 py-6">
          <h2 className="text-sm font-semibold text-ink-900">Recommended Job Roles</h2>
          <div className="mt-4 space-y-2.5">
            {recommendedRoles.map((role) => (
              <JobRoleCard key={role} role={role} />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        <Link to="/recruiter" className="btn-secondary">
          <LayoutGrid className="h-4 w-4" />
          View Recruiter Dashboard
        </Link>
      </div>
    </div>
  );
}
