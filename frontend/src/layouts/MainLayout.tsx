import { useState } from "react";
import { Download, Lock, Menu, X } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { AmbientBackdrop } from "../components/AmbientBackdrop";
import { usePortfolioBundle } from "../hooks/usePortfolio";
import { portfolioApi } from "../services/api";

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/skills", label: "Skills" },
  { to: "/projects", label: "Projects" },
  { to: "/education", label: "Education" },
  { to: "/certifications", label: "Certifications" },
  { to: "/achievements", label: "Achievements" },
  { to: "/contact", label: "Contact" },
];

export function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data } = usePortfolioBundle();
  const profile = data?.profile;

  return (
    <div className="relative flex min-h-screen flex-col bg-[#090B10] text-[#ECEEF3]">
      <AmbientBackdrop />

      {/* Top Glass Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#090B10]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="group flex items-center gap-3">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] bg-[#11151D]">
              <span className="font-display text-sm font-bold tracking-tight text-[#ECEEF3]">
                KB
              </span>
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#D98245]" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-sm font-semibold text-[#ECEEF3] transition-colors group-hover:text-[#D98245]">
                {profile?.full_name || "Kewin B"}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#929BAA]">
                ECE · KPRIET
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-white/[0.06] text-[#D98245]"
                      : "text-[#929BAA] hover:bg-white/[0.03] hover:text-[#ECEEF3]"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <a
              href={portfolioApi.getResumeDownloadUrl()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D98245]/40 bg-[#D98245]/10 px-3.5 py-1.5 text-xs font-semibold text-[#D98245] transition-colors hover:bg-[#D98245]/20"
            >
              <Download className="h-3.5 w-3.5" />
              Resume
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#11151D] text-[#ECEEF3] lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-white/[0.07] bg-[#0D1017] px-4 py-4 lg:hidden">
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive
                        ? "bg-white/[0.06] text-[#D98245]"
                        : "text-[#929BAA] hover:text-[#ECEEF3]"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <a
                href={portfolioApi.getResumeDownloadUrl()}
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg border border-[#D98245]/40 bg-[#D98245]/10 px-4 py-2 text-sm font-semibold text-[#D98245]"
              >
                <Download className="h-4 w-4" />
                Download Resume
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Page Body */}
      <main className="relative z-10 flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.07] bg-[#0B0E14]/90">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-[#929BAA] sm:flex-row sm:items-center sm:px-6">
          <div>
            <span className="font-display font-medium text-[#ECEEF3]">
              {profile?.full_name || "Kewin B"}
            </span>
            <span className="mx-2 text-white/20">·</span>
            <span>{profile?.headline || "ECE Student & Creative Learner"}</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <a
              href={profile?.linkedin_url || "https://www.linkedin.com/in/kewin-b-813879457"}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#648FC5]"
            >
              LinkedIn
            </a>
            <a
              href={profile?.github_url || "https://github.com/kewinb26kl1orc96-svg"}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#ECEEF3]"
            >
              GitHub
            </a>
            <Link to="/contact" className="hover:text-[#D98245]">
              Contact
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-[#929BAA]/70 transition-colors hover:text-[#C5A46D]"
            >
              <Lock className="h-3 w-3" />
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
