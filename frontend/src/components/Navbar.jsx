import { Link, useLocation } from "react-router-dom";
import { FileSearch } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", path: "/" },
  { label: "Upload Resume", path: "/upload" },
  { label: "Recruiter Dashboard", path: "/recruiter" },
];

export default function Navbar() {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-30 border-b border-ink-200 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-500">
            <FileSearch className="h-4.5 w-4.5 text-white" strokeWidth={2.25} size={18} />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-ink-900">
            Resume Analyzer
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? "bg-primary-50 text-primary-700"
                    : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
