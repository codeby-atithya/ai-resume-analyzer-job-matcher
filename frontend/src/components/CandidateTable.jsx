import { BookmarkCheck, BookmarkPlus } from "lucide-react";

const STATUS_STYLES = {
  Pending: "bg-ink-100 text-ink-600",
  Reviewed: "bg-primary-50 text-primary-700",
  Shortlisted: "bg-emerald-50 text-emerald-700",
};

export default function CandidateTable({ candidates, onShortlist, shortlistingId }) {
  if (candidates.length === 0) {
    return (
      <div className="card px-6 py-16 text-center text-sm text-ink-500">
        No candidates yet. Analyzed resumes will appear here.
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-ink-200 bg-ink-50/70">
            <th className="px-6 py-3.5 font-medium text-ink-500">Candidate Name</th>
            <th className="px-6 py-3.5 font-medium text-ink-500">Matching Score</th>
            <th className="px-6 py-3.5 font-medium text-ink-500">Resume Status</th>
            <th className="px-6 py-3.5 font-medium text-ink-500 text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((candidate) => (
            <tr key={candidate.id} className="border-b border-ink-100 last:border-0 hover:bg-ink-50/50">
              <td className="px-6 py-4 font-medium text-ink-900">{candidate.candidate_name}</td>
              <td className="px-6 py-4 font-mono text-ink-700">
                {candidate.matching_score !== null ? `${candidate.matching_score}%` : "—"}
              </td>
              <td className="px-6 py-4">
                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                    STATUS_STYLES[candidate.status] || STATUS_STYLES.Pending
                  }`}
                >
                  {candidate.status}
                </span>
              </td>
              <td className="px-6 py-4 text-right">
                <button
                  type="button"
                  onClick={() => onShortlist(candidate.id)}
                  disabled={shortlistingId === candidate.id}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 disabled:opacity-50 ${
                    candidate.status === "Shortlisted"
                      ? "border border-ink-200 text-ink-600 hover:bg-ink-50"
                      : "bg-primary-500 text-white hover:bg-primary-600"
                  }`}
                >
                  {candidate.status === "Shortlisted" ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5" /> Shortlisted
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="h-3.5 w-3.5" /> Shortlist
                    </>
                  )}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
