import { useEffect } from "react";
import { ArrowLeft, Cpu, ExternalLink, Github } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { PageTransition } from "../components/PageTransition";
import { setPageSeo } from "../components/SeoManager";
import { StatusBadge } from "../components/StatusBadge";
import { useProjectDetail } from "../hooks/usePortfolio";
import { resolveAssetUrl } from "../services/api";

export function ProjectDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: project, isLoading, isError } = useProjectDetail(slug);

  useEffect(() => {
    if (project) {
      setPageSeo(`/projects/${project.slug}`, {
        title: `${project.title} — Kewin B`,
        description: project.description,
      });
    }
  }, [project]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <div className="h-8 w-40 animate-pulse rounded bg-[#171C26]" />
        <div className="mt-6 h-64 animate-pulse rounded-2xl bg-[#171C26]" />
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-[#ECEEF3]">Project Not Found</h1>
        <p className="mt-2 text-sm text-[#929BAA]">
          This project entry may have been moved or removed in the portfolio CMS.
        </p>
        <Link
          to="/projects"
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#171C26] px-4 py-2 text-sm text-[#ECEEF3]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Projects
        </Link>
      </div>
    );
  }

  const imageSrc = resolveAssetUrl(project.image_url);
  const paragraphs = project.detailed_description.split("\n\n").filter(Boolean);

  return (
    <PageTransition>
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#929BAA] transition-colors hover:text-[#D98245]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <StatusBadge label={project.project_status} tone="orange" />
          <span className="font-mono text-xs text-[#929BAA]">slug: {project.slug}</span>
        </div>

        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#ECEEF3] md:text-4xl">
          {project.title}
        </h1>
        <p className="mt-3 text-lg text-[#929BAA]">{project.description}</p>

        {/* Project Visual Banner */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11151D]">
          {imageSrc ? (
            <img src={imageSrc} alt={project.title} className="max-h-[440px] w-full object-cover" />
          ) : (
            <div className="relative flex h-56 items-center justify-center bg-gradient-to-br from-[#11151D] via-[#171C26] to-[#0B0E14]">
              <div className="flex flex-col items-center gap-2 text-center">
                <Cpu className="h-10 w-10 text-[#D98245]" />
                <span className="font-mono text-xs uppercase tracking-widest text-[#80B9C7]">
                  Embedded Engineering Architecture
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-[1.5fr_0.85fr]">
          <div className="hairline-border rounded-2xl bg-[#171C26]/85 p-7">
            <h2 className="font-display text-lg font-semibold text-[#ECEEF3]">
              Technical Overview
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#ECEEF3]/90">
              {paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>

          <aside className="space-y-5">
            <div className="hairline-border rounded-2xl bg-[#11151D] p-6">
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#648FC5]">
                Technologies &amp; Hardware
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <StatusBadge key={tech} label={tech} tone="cyan" />
                ))}
              </div>
            </div>

            {(project.github_url || project.live_url) && (
              <div className="hairline-border space-y-3 rounded-2xl bg-[#11151D] p-6">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[#D98245]">
                  Project Links
                </h3>
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#171C26] px-4 py-2.5 text-sm font-medium text-[#ECEEF3] transition-colors hover:border-[#648FC5]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Github className="h-4 w-4 text-[#648FC5]" />
                      Source Repository
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#929BAA]" />
                  </a>
                )}
                {project.live_url && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#171C26] px-4 py-2.5 text-sm font-medium text-[#ECEEF3] transition-colors hover:border-[#D98245]"
                  >
                    <span>Live Demo</span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#929BAA]" />
                  </a>
                )}
              </div>
            )}
          </aside>
        </div>
      </div>
    </PageTransition>
  );
}
