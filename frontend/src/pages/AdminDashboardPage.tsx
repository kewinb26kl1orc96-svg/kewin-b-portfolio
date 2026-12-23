import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PageTransition } from "../components/PageTransition";
import { AdminCollectionsPanel } from "../components/admin/AdminCollectionsPanel";
import {
  AdminMessagesPanel,
  AdminResumeAndSecurityPanel,
} from "../components/admin/AdminMessagesPanel";
import { AdminProfilePanel } from "../components/admin/AdminProfilePanel";
import { AdminProjectsPanel } from "../components/admin/AdminProjectsPanel";
import { useInvalidatePortfolio, usePortfolioBundle } from "../hooks/usePortfolio";
import { portfolioApi, setStoredToken } from "../services/api";

type TabId =
  | "profile"
  | "projects"
  | "skills"
  | "education"
  | "certifications"
  | "achievements"
  | "messages"
  | "resume";

const TABS: { id: TabId; label: string }[] = [
  { id: "profile", label: "Profile & Photo" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certifications" },
  { id: "achievements", label: "Achievements" },
  { id: "messages", label: "Inbox" },
  { id: "resume", label: "Resume & Media" },
];

export function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [notice, setNotice] = useState<{ text: string; isError?: boolean } | null>(null);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const invalidatePortfolio = useInvalidatePortfolio();

  const { data: bundle } = usePortfolioBundle();
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: portfolioApi.getStats,
  });

  const handleNotify = (text: string, isError = false) => {
    setNotice({ text, isError });
    window.setTimeout(() => setNotice(null), 4000);
  };

  const handleLogout = () => {
    setStoredToken(null);
    qc.clear();
    navigate("/admin/login", { replace: true });
  };

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Top Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#D98245]">
              <ShieldCheck className="h-4 w-4" />
              Private Admin CMS
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#ECEEF3] md:text-3xl">
              Portfolio Content Control
            </h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#171C26] px-4 py-2 text-xs font-medium text-[#ECEEF3] hover:border-[#A94E55]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        {/* Live Telemetry Stats */}
        {stats && (
          <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Projects", val: stats.projects_count },
              { label: "Skills & Interests", val: stats.skills_count },
              { label: "Unread Messages", val: stats.unread_messages_count },
              { label: "Media Assets", val: stats.media_assets_count },
            ].map((card) => (
              <div key={card.label} className="hairline-border rounded-xl bg-[#11151D] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#929BAA]">
                  {card.label}
                </div>
                <div className="mt-1 font-display text-2xl font-bold text-[#ECEEF3]">{card.val}</div>
              </div>
            ))}
          </div>
        )}

        {/* Toast Notification */}
        {notice && (
          <div
            className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
              notice.isError
                ? "border-[#A94E55]/50 bg-[#A94E55]/15 text-[#ECEEF3]"
                : "border-[#80B9C7]/40 bg-[#80B9C7]/10 text-[#80B9C7]"
            }`}
          >
            {notice.text}
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeTab === t.id
                  ? "border-[#D98245]/50 bg-[#D98245]/15 text-[#D98245]"
                  : "border-white/[0.08] bg-[#11151D] text-[#929BAA] hover:text-[#ECEEF3]"
              }`}
            >
              {t.label}
              {t.id === "messages" && stats && stats.unread_messages_count > 0
                ? ` (${stats.unread_messages_count})`
                : ""}
            </button>
          ))}
        </div>

        {/* Active Panel */}
        {activeTab === "profile" && bundle?.profile && (
          <AdminProfilePanel
            profile={bundle.profile}
            onUpdated={invalidatePortfolio}
            onNotify={handleNotify}
          />
        )}

        {activeTab === "projects" && (
          <AdminProjectsPanel
            projects={bundle?.projects || []}
            onUpdated={invalidatePortfolio}
            onNotify={handleNotify}
          />
        )}

        {(activeTab === "skills" ||
          activeTab === "education" ||
          activeTab === "certifications" ||
          activeTab === "achievements") && (
          <AdminCollectionsPanel
            section={activeTab}
            skills={bundle?.skills || []}
            education={bundle?.education || []}
            certifications={bundle?.certifications || []}
            achievements={bundle?.achievements || []}
            onUpdated={invalidatePortfolio}
            onNotify={handleNotify}
          />
        )}

        {activeTab === "messages" && (
          <AdminMessagesPanel onUpdated={invalidatePortfolio} onNotify={handleNotify} />
        )}

        {activeTab === "resume" && (
          <AdminResumeAndSecurityPanel onUpdated={invalidatePortfolio} onNotify={handleNotify} />
        )}
      </div>
    </PageTransition>
  );
}
