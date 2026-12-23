import { useQuery } from "@tanstack/react-query";
import { RefreshCw, Trash2, Upload } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { portfolioApi } from "../../services/api";
import type { ContactMessage } from "../../types/portfolio";

interface MessagesProps {
  onUpdated: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function AdminMessagesPanel({ onUpdated, onNotify }: MessagesProps) {
  const { data: messages = [], refetch } = useQuery({
    queryKey: ["admin-messages"],
    queryFn: portfolioApi.listMessages,
  });

  const handleStatus = async (id: number, status: ContactMessage["status"]) => {
    try {
      await portfolioApi.updateMessageStatus(id, status);
      await refetch();
      onUpdated();
      onNotify(`Message marked as ${status}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to update status.", true);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await portfolioApi.deleteMessage(id);
      await refetch();
      onUpdated();
      onNotify("Message deleted.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to delete.", true);
    }
  };

  return (
    <div className="space-y-4">
      {messages.length === 0 ? (
        <div className="hairline-border rounded-2xl bg-[#171C26]/85 p-8 text-center text-sm text-[#929BAA]">
          No contact form submissions yet.
        </div>
      ) : (
        messages.map((m) => (
          <div key={m.id} className="hairline-border rounded-2xl bg-[#171C26]/85 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-semibold text-[#ECEEF3]">{m.subject}</h3>
                <p className="text-xs text-[#648FC5]">
                  {m.sender_name} · {m.sender_email}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-[#929BAA]">
                  {new Date(m.submission_date).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={m.status}
                  onChange={(e) => handleStatus(m.id, e.target.value as ContactMessage["status"])}
                  className="rounded-lg border border-white/10 bg-[#11151D] px-2.5 py-1 text-xs text-[#ECEEF3]"
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                  <option value="archived">Archived</option>
                </select>
                <button
                  type="button"
                  onClick={() => handleDelete(m.id)}
                  className="rounded-lg border border-white/10 p-1.5 text-[#929BAA] hover:text-[#A94E55]"
                  aria-label="Delete message"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#ECEEF3]/90">
              {m.message}
            </p>
          </div>
        ))
      )}
    </div>
  );
}

export function AdminResumeAndSecurityPanel({ onUpdated, onNotify }: MessagesProps) {
  const { data: media = [], refetch } = useQuery({
    queryKey: ["admin-media"],
    queryFn: portfolioApi.listMedia,
  });

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");

  const handleResumeUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await portfolioApi.uploadResume(file);
      await refetch();
      onUpdated();
      onNotify("Custom resume PDF uploaded and activated.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Resume upload failed.", true);
    }
  };

  const handleRegenerate = async () => {
    try {
      await portfolioApi.regenerateResume();
      await refetch();
      onUpdated();
      onNotify("Resume PDF regenerated from database records.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Regeneration failed.", true);
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await portfolioApi.changePassword(currentPw, newPw);
      setCurrentPw("");
      setNewPw("");
      onNotify("Admin password rotated successfully.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Password update failed.", true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="hairline-border rounded-2xl bg-[#171C26]/85 p-6">
        <h3 className="font-display text-base font-semibold text-[#ECEEF3]">
          Resume PDF Management
        </h3>
        <p className="mt-1 text-xs text-[#929BAA]">
          Upload your own formatted PDF resume or auto-generate a factual single-page PDF directly from PostgreSQL records.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#D98245] px-4 py-2 text-xs font-semibold text-[#090B10]">
            <Upload className="h-3.5 w-3.5" />
            Upload Custom Resume PDF
            <input type="file" accept="application/pdf" className="hidden" onChange={handleResumeUpload} />
          </label>

          <button
            type="button"
            onClick={handleRegenerate}
            className="inline-flex items-center gap-2 rounded-xl border border-[#648FC5]/40 bg-[#648FC5]/10 px-4 py-2 text-xs font-semibold text-[#648FC5]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Regenerate PDF from Profile
          </button>

          <a
            href={portfolioApi.getResumeDownloadUrl()}
            className="inline-flex items-center rounded-xl border border-white/10 bg-[#11151D] px-4 py-2 text-xs font-medium text-[#ECEEF3]"
          >
            Download Active PDF
          </a>
        </div>
      </div>

      <div className="hairline-border rounded-2xl bg-[#171C26]/85 p-6">
        <h3 className="font-display text-base font-semibold text-[#ECEEF3]">
          Uploaded Media Assets ({media.length})
        </h3>
        <div className="mt-3 space-y-2">
          {media.map((asset) => (
            <div key={asset.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#11151D] px-4 py-2.5 text-xs">
              <div className="truncate">
                <span className="font-medium text-[#ECEEF3]">{asset.original_filename || asset.filename}</span>
                <span className="ml-2 font-mono text-[#80B9C7]">{asset.public_url}</span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await portfolioApi.deleteMedia(asset.id);
                  await refetch();
                  onUpdated();
                  onNotify("Asset removed.");
                }}
                className="text-[#929BAA] hover:text-[#A94E55]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handlePasswordChange} className="hairline-border space-y-3 rounded-2xl bg-[#171C26]/85 p-6">
        <h3 className="font-display text-base font-semibold text-[#ECEEF3]">
          Rotate Admin Password
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="password"
            required
            placeholder="Current password"
            value={currentPw}
            onChange={(e) => setCurrentPw(e.target.value)}
            className="rounded-xl border border-white/[0.08] bg-[#11151D] px-3.5 py-2 text-sm text-[#ECEEF3]"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="New password (min 8 chars)"
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
            className="rounded-xl border border-white/[0.08] bg-[#11151D] px-3.5 py-2 text-sm text-[#ECEEF3]"
          />
        </div>
        <button type="submit" className="rounded-xl border border-white/15 bg-[#11151D] px-4 py-2 text-xs font-semibold text-[#ECEEF3] hover:border-[#D98245]">
          Update Password
        </button>
      </form>
    </div>
  );
}
