import { GraduationCap } from "lucide-react";
import { PageTransition } from "../components/PageTransition";
import { SectionHeader } from "../components/SectionHeader";
import { StatusBadge } from "../components/StatusBadge";
import { usePortfolioBundle } from "../hooks/usePortfolio";

export function EducationPage() {
  const { data } = usePortfolioBundle();
  const education = data?.education || [];

  return (
    <PageTransition>
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <SectionHeader
          eyebrow="Academic Timeline"
          title="Education"
          subtitle="Verified academic record and ongoing undergraduate engineering studies."
        />

        <div className="relative space-y-6 border-l border-[#648FC5]/30 pl-7">
          {education.map((item) => (
            <div
              key={item.id}
              className="hairline-border hairline-border-hover relative rounded-2xl bg-[#171C26]/85 p-6"
            >
              <span className="absolute -left-[35px] top-7 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#D98245] bg-[#090B10]" />

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-[#D98245]">
                    <GraduationCap className="h-4 w-4" />
                    {item.academic_year}
                    {item.graduation_year ? ` · Expected Graduation ${item.graduation_year}` : ""}
                  </div>
                  <h2 className="mt-1.5 font-display text-xl font-semibold text-[#ECEEF3]">
                    {item.degree}
                  </h2>
                  <p className="mt-0.5 text-sm font-medium text-[#648FC5]">{item.institution}</p>
                </div>

                {item.score && <StatusBadge label={item.score} tone="gold" />}
              </div>

              {item.description && (
                <p className="mt-4 text-sm leading-relaxed text-[#929BAA]">{item.description}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </PageTransition>
  );
}
