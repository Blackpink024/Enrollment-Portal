import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ChevronRight } from "lucide-react";

const pageTitles: Record<string, string[]> = {
  "/": ["Overview", "Dashboard"],
  "/students": ["Overview", "Students"],
  "/enrollment-requests": ["Overview", "Enrollment Requests"],
  "/enrolled-students": ["Overview", "Enrolled Students"],
  "/sections": ["Overview", "Sections / Classes"],
  "/academic-year": ["Overview", "Academic Year"],
  "/reports": ["Overview", "Reports"],
  "/curriculum": ["Overview", "Curriculum"],
  "/integration": ["Overview", "CMS Integration"],
  "/exchange-requests": ["Overview", "Exchange Requests"],
  "/settings": ["Overview", "Settings"],
};

function formatDateTime(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }) + " \u2022 " + date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function Header() {
  const [location] = useLocation();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const breadcrumbs = pageTitles[location] ?? ["Overview", "Page"];

  return (
    <header className="flex items-center justify-between px-6 py-3.5 bg-white border-b border-border shrink-0">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm">
        {breadcrumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />}
            <span
              className={
                i === breadcrumbs.length - 1
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground"
              }
            >
              {crumb}
            </span>
          </span>
        ))}
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-4">
        <span className="text-sm text-muted-foreground">{formatDateTime(now)}</span>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
            A
          </div>
          <div className="text-right hidden sm:block">
            <div className="text-sm font-semibold text-foreground leading-tight">ADMIN</div>
            <div className="text-xs text-muted-foreground leading-tight">Registrar</div>
          </div>
        </div>
      </div>
    </header>
  );
}
