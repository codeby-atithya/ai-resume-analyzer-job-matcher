function getScoreTier(score) {
  if (score >= 75) return { label: "Strong Match", tone: "text-emerald-600 bg-emerald-50" };
  if (score >= 50) return { label: "Moderate Match", tone: "text-amber-600 bg-amber-50" };
  return { label: "Weak Match", tone: "text-rose-600 bg-rose-50" };
}

export default function ScoreDisplay({ score }) {
  const tier = getScoreTier(score);

  return (
    <div className="card flex flex-col items-center justify-center gap-3 px-8 py-10 text-center">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-500">
        Matching Score
      </p>
      <p className="font-mono text-6xl font-semibold tracking-tight text-ink-900">
        {score}
        <span className="text-2xl text-ink-400">%</span>
      </p>
      <span className={`rounded-lg px-3 py-1 text-sm font-medium ${tier.tone}`}>
        {tier.label}
      </span>
    </div>
  );
}
