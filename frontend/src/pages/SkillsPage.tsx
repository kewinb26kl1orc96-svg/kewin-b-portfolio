import { Code2, Compass, Cpu } from "lucide-react";
import { PageTransition } from "../components/PageTransition";
import { SectionHeader } from "../components/SectionHeader";
import { usePortfolioBundle } from "../hooks/usePortfolio";
import type { Skill } from "../types/portfolio";

const CATEGORY_META: Record<
  string,
  { label: string; description: string; accent: string; icon: typeof Code2 }
> = {
  Programming: {
    label: "Programming Skills",
    description: "Structured thinking, memory model fundamentals, and algorithmic problem solving in C.",
    accent: "text-[#D98245]",
    icon: Code2,
  },
  Electronics: {
    label: "Electronics Knowledge",
    description: "Practical hands-on familiarity with hardware components, sensors, actuators, and ESP boards.",
    accent: "text-[#648FC5]",
    icon: Cpu,
  },
  "Technical Interests": {
    label: "Technical Interests",
    description: "Engineering domains I am actively studying, building toward, and exploring across ECE.",
    accent: "text-[#80B9C7]",
    icon: Compass,
  },
};

export function SkillsPage() {
  const { data } = usePortfolioBundle();
  const skills = data?.skills || [];

  const grouped = skills.reduce<Record<string, Skill[]>>((acc, item) => {
    const key = item.category || "Other";
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const orderedCategories = [
    ...["Programming", "Electronics", "Technical Interests"].filter((c) => grouped[c]?.length),
    ...Object.keys(grouped).filter(
      (c) => !["Programming", "Electronics", "Technical Interests"].includes(c)
    ),
  ];

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeader
          eyebrow="Technical Matrix"
          title="Skills & Technical Interests"
          subtitle="Programming foundations, hardware knowledge, and engineering domains — presented honestly without arbitrary percentage ratings."
        />

        <div className="space-y-12">
          {orderedCategories.map((category) => {
            const meta = CATEGORY_META[category] || {
              label: category,
              description: "Technical capabilities managed dynamically in the portfolio CMS.",
              accent: "text-[#C5A46D]",
              icon: Cpu,
            };
            const Icon = meta.icon;

            return (
              <section key={category}>
                <div className="mb-5 flex flex-col gap-1">
                  <div className={`flex items-center gap-2 font-display text-xl font-semibold text-[#ECEEF3]`}>
                    <Icon className={`h-5 w-5 ${meta.accent}`} />
                    {meta.label}
                  </div>
                  <p className="text-sm text-[#929BAA]">{meta.description}</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {grouped[category].map((skill) => (
                    <div
                      key={skill.id}
                      className="hairline-border hairline-border-hover rounded-2xl bg-[#171C26]/85 p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-lg font-semibold text-[#ECEEF3]">
                          {skill.name}
                        </h3>
                        {skill.proficiency_level && (
                          <span className="rounded border border-white/10 bg-[#11151D] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#929BAA]">
                            {skill.proficiency_level}
                          </span>
                        )}
                      </div>
                      {skill.description && (
                        <p className="mt-2 text-sm leading-relaxed text-[#929BAA]">
                          {skill.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </PageTransition>
  );
}
