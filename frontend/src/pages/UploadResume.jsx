import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, AlertCircle } from "lucide-react";
import UploadZone from "../components/UploadZone.jsx";
import Button from "../components/Button.jsx";
import {
  uploadResume,
  extractSkills,
  matchJob,
  getSuggestions,
  recommendJobs,
} from "../services/api.js";

export default function UploadResume() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState("");
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please select a resume PDF before continuing.");
      return;
    }
    if (jobDescription.trim().length < 10) {
      setError("Please paste a job description (at least a few sentences).");
      return;
    }

    setError("");
    setIsProcessing(true);

    try {
      setStep("Uploading and parsing resume...");
      const uploadResult = await uploadResume(file);
      const candidateId = uploadResult.candidate_id;

      setStep("Extracting skills...");
      const skillsResult = await extractSkills(candidateId);

      setStep("Calculating job match score...");
      const matchResult = await matchJob(candidateId, jobDescription);

      setStep("Generating resume suggestions...");
      const suggestionsResult = await getSuggestions(candidateId, jobDescription);

      setStep("Finding recommended job roles...");
      const rolesResult = await recommendJobs(candidateId);

      navigate(`/analysis/${candidateId}`, {
        state: {
          candidateName: uploadResult.candidate_name,
          skills: skillsResult.skills,
          matchingScore: matchResult.matching_score,
          suggestions: suggestionsResult.suggestions,
          recommendedRoles: rolesResult.recommended_roles,
        },
      });
    } catch (err) {
      setError(
        err?.response?.data?.detail || "Something went wrong while analyzing the resume. Please try again."
      );
    } finally {
      setIsProcessing(false);
      setStep("");
    }
  };

  return (
    <div className="container-page max-w-2xl py-16">
      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-ink-900">Upload Your Resume</h1>
        <p className="mt-2 text-sm text-ink-500">
          We'll parse your resume, extract your skills, and compare it against a job description.
        </p>
      </div>

      <div className="mt-10 space-y-5">
        <UploadZone file={file} onFileSelect={setFile} />

        <div>
          <label htmlFor="job-description" className="mb-2 block text-sm font-medium text-ink-800">
            Job Description
          </label>
          <textarea
            id="job-description"
            rows={8}
            value={jobDescription}
            onChange={(event) => setJobDescription(event.target.value)}
            placeholder="Paste the job description you want to match your resume against..."
            className="w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm text-ink-800 placeholder:text-ink-400 focus:border-primary-400"
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Button
          type="button"
          onClick={handleAnalyze}
          loading={isProcessing}
          className="w-full"
        >
          {isProcessing ? step || "Analyzing..." : (
            <>
              Analyze Resume
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
