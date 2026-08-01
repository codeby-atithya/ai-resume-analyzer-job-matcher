import { Briefcase } from "lucide-react";

export default function JobRoleCard({ role }) {
  return (
    <div className="card flex items-center gap-3 px-4 py-3.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50">
        <Briefcase className="h-4 w-4 text-primary-600" />
      </span>
      <p className="text-sm font-medium text-ink-800">{role}</p>
    </div>
  );
}
