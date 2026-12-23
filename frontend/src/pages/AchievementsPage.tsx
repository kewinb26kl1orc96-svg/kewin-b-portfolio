import { Compass, Trophy } from "lucide-react";
import { PageTransition } from "../components/PageTransition";
import { SectionHeader } from "../components/SectionHeader";
import { StatusBadge } from "../components/StatusBadge";
import { usePortfolioBundle } from "../hooks/usePortfolio";
import { resolveAssetUrl } from "../services/api";

export function AchievementsPage() {
  const { data } = usePortfolioBundle();
  const achievements = data?.achievements || [];
  const profile = data?.profile;

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeader
          eyebrow="Activities & Milestones"
          title="Achievements & Participation"
          subtitle="Hands-on hardware hackathons, creative competitions, and long-term engineering vision."
        />

        <div className="grid gap-6 md:grid-cols-2">
          {achievements.map((ach) => {
            const imgSrc = resolveAssetUrl(ach.image_url);
            return (
              <article
                key={ach.id}
                className="hairline-border hairline-border-hover flex flex-col overflow-hidden rounded-2xl bg-[#171C26]/85"
              >
                {imgSrc && (
                  <img src={imgSrc} alt={ach.title} className="h-48 w-full object-cover" />
                )}
                <div className="p-6">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge label={ach.category} tone="orange" />
                    {ach.achievement_date && (
                      <span className="font-mono text-xs text-[#929BAA]">
                        {ach.achievement_date}
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-start gap-3">
                    <Trophy className="mt-0.5 h-5 w-5 shrink-0 text-[#C5A46D]" />
                    <div>
                      <h2 className="font-display text-xl font-semibold text-[#ECEEF3]">
                        {ach.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#929BAA]">
                        {ach.description}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="hairline-border mt-10 rounded-2xl bg-[#11151D] p-7">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#648FC5]">
            <Compass className="h-4 w-4" />
            Long-Term Career Objective
          </div>
          <p className="mt-3 text-base leading-relaxed text-[#ECEEF3]">
            {profile?.career_goal ||
              "To work in embedded systems or a field that connects engineering with creative interests."}
          </p>
        </div>
      </div>
    </PageTransition>
  );
}
