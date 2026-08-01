export default function SkillTag({ skill }) {
  return (
    <span className="inline-flex items-center rounded-lg border border-ink-200 bg-ink-50 px-3 py-1.5 text-sm font-medium text-ink-700">
      {skill}
    </span>
  );
}
