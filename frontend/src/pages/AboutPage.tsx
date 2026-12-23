import { Compass, Heart, Layers, Sparkles } from "lucide-react";
import { PageTransition } from "../components/PageTransition";
import { PortraitFrame } from "../components/PortraitFrame";
import { SectionHeader } from "../components/SectionHeader";
import { StatusBadge } from "../components/StatusBadge";
import { usePortfolioBundle } from "../hooks/usePortfolio";

export function AboutPage() {
  const { data } = usePortfolioBundle();
  const profile = data?.profile;

  const bioParagraphs = (profile?.biography || "").split("\n\n").filter(Boolean);

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeader
          eyebrow="Biography & Perspective"
          title="About Kewin B"
          subtitle="Bridging electronics, structured C programming, and creative storytelling."
        />

        <div className="grid items-start gap-12 lg:grid-cols-[0.85fr_1.35fr]">
          <PortraitFrame
            imageUrl={profile?.profile_image}
            alt="Portrait of Kewin B in a black blazer and white shirt"
            compact
          />

          <div className="space-y-8">
            <div className="hairline-border rounded-2xl bg-[#171C26]/85 p-7">
              <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#D98245]">
                <Layers className="h-4 w-4" />
                Learning Journey
              </div>
              <div className="space-y-4 text-base leading-relaxed text-[#ECEEF3]/90">
                {bioParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="hairline-border rounded-2xl bg-[#11151D] p-6">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#648FC5]">
                  <Compass className="h-4 w-4" />
                  Career Goal
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#ECEEF3]">
                  {profile?.career_goal}
                </p>
              </div>

              <div className="hairline-border rounded-2xl bg-[#11151D] p-6">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#80B9C7]">
                  <Heart className="h-4 w-4" />
                  Personal Interests
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(profile?.hobbies || []).map((hobby) => (
                    <StatusBadge key={hobby} label={hobby} tone="gold" />
                  ))}
                </div>
              </div>
            </div>

            <div className="hairline-border rounded-2xl bg-[#171C26]/70 p-6">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#C5A46D]">
                <Sparkles className="h-4 w-4" />
                Technical Curiosity Areas
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(profile?.technical_interests || []).map((interest) => (
                  <StatusBadge key={interest} label={interest} tone="cyan" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
