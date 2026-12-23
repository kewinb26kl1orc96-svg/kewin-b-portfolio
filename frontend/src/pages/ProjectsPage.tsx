import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { PageTransition } from "../components/PageTransition";
import { ProjectCard } from "../components/ProjectCard";
import { SectionHeader } from "../components/SectionHeader";
import { usePortfolioBundle } from "../hooks/usePortfolio";

export function ProjectsPage() {
  const { data, isLoading } = usePortfolioBundle();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const projects = data?.projects || [];
  const statuses = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.project_status)));
    return ["All", ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesStatus = statusFilter === "All" || p.project_status === statusFilter;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [projects, search, statusFilter]);

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeader
          eyebrow="Engineering Builds"
          title="Projects"
          subtitle="Hardware and embedded electronics projects retrieved live from PostgreSQL."
        />

        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {statuses.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === st
                    ? "border-[#D98245]/50 bg-[#D98245]/15 text-[#D98245]"
                    : "border-white/[0.08] bg-[#11151D] text-[#929BAA] hover:text-[#ECEEF3]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#929BAA]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by title or stack..."
              className="w-full rounded-xl border border-white/[0.08] bg-[#11151D] py-2 pl-9 pr-4 text-sm text-[#ECEEF3] placeholder:text-[#929BAA]/60 focus:border-[#648FC5] focus:outline-none"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-[#171C26]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="hairline-border rounded-2xl bg-[#171C26]/70 p-10 text-center text-sm text-[#929BAA]">
            No projects match your current filter.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project, idx) => (
              <ProjectCard key={project.id} project={project} index={idx} />
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
