import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import CandidateTable from "../components/CandidateTable.jsx";
import Loader from "../components/Loader.jsx";
import { getRecruiterDashboard, toggleShortlist } from "../services/api.js";

export default function RecruiterDashboard() {
  const [candidates, setCandidates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [shortlistingId, setShortlistingId] = useState(null);

  const loadDashboard = async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await getRecruiterDashboard();
      setCandidates(data.candidates);
    } catch (err) {
      setError("Could not load the recruiter dashboard. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleShortlist = async (candidateId) => {
    setShortlistingId(candidateId);
    try {
      const result = await toggleShortlist(candidateId);
      setCandidates((prev) =>
        prev.map((candidate) =>
          candidate.id === candidateId ? { ...candidate, status: result.status } : candidate
        )
      );
    } catch (err) {
      setError("Could not update the candidate's status. Please try again.");
    } finally {
      setShortlistingId(null);
    }
  };

  return (
    <div className="container-page max-w-5xl py-14">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink-900">Recruiter Dashboard</h1>
        <p className="mt-2 text-sm text-ink-500">
          Review analyzed candidates and shortlist the strongest matches.
        </p>
      </div>

      {error && (
        <div className="mt-6 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-6">
        {isLoading ? (
          <Loader label="Loading candidates..." />
        ) : (
          <CandidateTable
            candidates={candidates}
            onShortlist={handleShortlist}
            shortlistingId={shortlistingId}
          />
        )}
      </div>
    </div>
  );
}
