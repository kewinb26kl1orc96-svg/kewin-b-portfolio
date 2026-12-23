import { ArrowRight, Award, BookOpen, Compass, Cpu, GraduationCap, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { PageTransition } from "../components/PageTransition";
import { ProjectCard } from "../components/ProjectCard";
import { StatusBadge } from "../components/StatusBadge";
import { usePortfolioBundle } from "../hooks/usePortfolio";
import { HeroSection } from "../sections/HeroSection";

export function HomePage() {
  const { data, isLoading, isError } = usePortfolioBundle();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.95fr]">
          <div className="space-y-4">
            <div className="h-6 w-64 animate-pulse rounded-lg bg-[#171C26]" />
            <div className="h-14 w-80 animate-pulse rounded-xl bg-[#171C26]" />
            <div className="h-24 w-full animate-pulse rounded-xl bg-[#171C26]" />
          </div>
          <div className="mx-auto aspect-[4/5] w-full max-w-[340px] animate-pulse rounded-2xl bg-[#171C26]" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <div className="rounded-2xl border border-[#A94E55]/40 bg-[#171C26] p-8">
          <h2 className="font-display text-xl font-semibold text-[#ECEEF3]">
            Unable to load portfolio API
          </h2>
          <p className="mt-2 text-sm text-[#929BAA]">
            Verify that the FastAPI backend service is running and connected to the database.
          </p>
        </div>
      </div>
    );
  }

  const { profile, projects, skills, education, achievements } = data;
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const displayedProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 3);
  const programmingSkills = skills.filter((s) => s.category === "Programming");
  const electronicsSkills = skills.filter((s) => s.category === "Electronics");
  const interestSkills = skills.filter((s) => s.category === "Technical Interests");

  return (
    <PageTransition>
      <HeroSection profile={profile} />

      {/* Career Goal & Core Direction */}
      <section className="border-y border-white/[0.06] bg-[#11151D]/60">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-3">
          <div className="hairline-border rounded-2xl bg-[#171C26]/70 p-6">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#D98245]">
              <Compass className="h-4 w-4" />
              Career Direction
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#ECEEF3]">
              {profile?.career_goal}
            </p>
          </div>

          <div className="hairline-border rounded-2xl bg-[#171C26]/70 p-6">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#648FC5]">
              <GraduationCap className="h-4 w-4" />
              Academic Foundation
            </div>
            <p className="mt-3 text-sm font-medium text-[#ECEEF3]">
              {education[0]?.degree || "B.E. Electronics and Communication Engineering"}
            </p>
            <p className="mt-1 text-xs text-[#929BAA]">
              {education[0]?.institution || "KPR Institute of Engineering and Technology (KPRIET)"}
            </p>
          </div>

          <div className="hairline-border rounded-2xl bg-[#171C26]/70 p-6">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#80B9C7]">
              <Sparkles className="h-4 w-4" />
              Creative Interests
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(profile?.hobbies || []).map((hobby) => (
                <StatusBadge key={hobby} label={hobby} tone="neutral" />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Engineering Projects */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#D98245]">
              Hardware &amp; Firmware
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#ECEEF3] md:text-3xl">
              Selected Engineering Projects
            </h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#648FC5] hover:text-[#ECEEF3]"
          >
            All Projects <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayedProjects.map((project, idx) => (
            <ProjectCard key={project.id} project={project} index={idx} />
          ))}
        </div>
      </section>

      {/* Skills & Technical Interests Snapshot */}
      <section className="border-t border-white/[0.06] bg-[#11151D]/45">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#648FC5]">
                Capabilities &amp; Exploration
              </span>
              <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#ECEEF3] md:text-3xl">
                Core Foundations &amp; Interests
              </h2>
            </div>
            <Link
              to="/skills"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D98245] hover:text-[#ECEEF3]"
            >
              Explore Skills <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="hairline-border rounded-2xl bg-[#171C26]/85 p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#ECEEF3]">
                <BookOpen className="h-4 w-4 text-[#D98245]" />
                Programming
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {programmingSkills.map((s) => (
                  <StatusBadge key={s.id} label={s.name} tone="orange" />
                ))}
              </div>
            </div>

            <div className="hairline-border rounded-2xl bg-[#171C26]/85 p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#ECEEF3]">
                <Cpu className="h-4 w-4 text-[#648FC5]" />
                Electronics Knowledge
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {electronicsSkills.map((s) => (
                  <StatusBadge key={s.id} label={s.name} tone="blue" />
                ))}
              </div>
            </div>

            <div className="hairline-border rounded-2xl bg-[#171C26]/85 p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#ECEEF3]">
                <Award className="h-4 w-4 text-[#C5A46D]" />
                Technical Interests
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {interestSkills.map((s) => (
                  <StatusBadge key={s.id} label={s.name} tone="cyan" />
                ))}
              </div>
            </div>
          </div>

          {/* Activities Highlight Strip */}
          {achievements.length > 0 && (
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {achievements.slice(0, 2).map((ach) => (
                <Link
                  key={ach.id}
                  to="/achievements"
                  className="hairline-border hairline-border-hover flex items-center justify-between rounded-2xl bg-[#171C26]/70 p-5"
                >
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#C5A46D]">
                      {ach.category}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#ECEEF3]">
                      {ach.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#929BAA]">{ach.description}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#929BAA]" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
