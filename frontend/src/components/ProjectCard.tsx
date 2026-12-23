import { motion } from "framer-motion";
import { ArrowUpRight, Cpu, Github } from "lucide-react";
import { Link } from "react-router-dom";
import type { Project } from "../types/portfolio";
import { resolveAssetUrl } from "../services/api";
import { StatusBadge } from "./StatusBadge";

interface ProjectCardProps {
  project: Project;
  index?: number;
}

export function ProjectCard({ project, index = 0 }: ProjectCardProps) {
  const imageSrc = resolveAssetUrl(project.image_url);
  const statusTone = project.project_status.toLowerCase().includes("prototype") ? "orange" : "blue";

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.08, 0.3) }}
      className="hairline-border hairline-border-hover group flex h-full flex-col overflow-hidden rounded-2xl bg-[#171C26]/90"
    >
      {/* Visual header: uploaded project image or restrained hardware schematic banner */}
      <Link to={`/projects/${project.slug}`} className="relative block aspect-[16/9] overflow-hidden bg-[#11151D]">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={project.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#11151D] via-[#151B26] to-[#0D1118]">
            <svg className="absolute inset-0 h-full w-full opacity-20" viewBox="0 0 320 180" fill="none">
              <path d="M20 45 H100 L125 70 H210 L235 45 H300" stroke="#648FC5" strokeWidth="1" />
              <path d="M20 135 H95 L120 110 H205 L230 135 H300" stroke="#D98245" strokeWidth="1" />
              <circle cx="125" cy="70" r="3" fill="#648FC5" />
              <circle cx="205" cy="110" r="3" fill="#D98245" />
            </svg>
            <div className="relative flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#090B10]/70 px-4 py-2.5 backdrop-blur-sm">
              <Cpu className="h-5 w-5 text-[#D98245]" />
              <span className="font-mono text-xs uppercase tracking-widest text-[#ECEEF3]">
                {project.technologies[0] || "Embedded Hardware"}
              </span>
            </div>
          </div>
        )}
        <div className="absolute left-3 top-3">
          <StatusBadge label={project.project_status} tone={statusTone} />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <Link to={`/projects/${project.slug}`} className="group/title">
          <h3 className="font-display text-xl font-semibold tracking-tight text-[#ECEEF3] transition-colors group-hover/title:text-[#D98245]">
            {project.title}
          </h3>
        </Link>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#929BAA]">
          {project.description}
        </p>

        {project.technologies.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-white/[0.07] bg-[#11151D] px-2 py-0.5 font-mono text-[11px] text-[#80B9C7]"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#ECEEF3] transition-colors hover:text-[#D98245]"
          >
            Inspect Specs
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`GitHub repository for ${project.title}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#11151D] px-2.5 py-1 text-xs font-medium text-[#929BAA] transition-colors hover:border-[#648FC5]/40 hover:text-[#ECEEF3]"
            >
              <Github className="h-3.5 w-3.5" />
              Code
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}
