import { useState, type ChangeEvent, type FormEvent } from "react";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { portfolioApi } from "../../services/api";
import type { Achievement, Certification, EducationItem, Skill } from "../../types/portfolio";

interface CollectionsProps {
  skills: Skill[];
  education: EducationItem[];
  certifications: Certification[];
  achievements: Achievement[];
  section: "skills" | "education" | "certifications" | "achievements";
  onUpdated: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function AdminCollectionsPanel({
  skills,
  education,
  certifications,
  achievements,
  section,
  onUpdated,
  onNotify,
}: CollectionsProps) {
  const [editId, setEditId] = useState<number | null>(null);
  const [fields, setFields] = useState<Record<string, string | number>>({});

  const reset = () => {
    setEditId(null);
    setFields({});
  };

  const inputCls =
    "w-full rounded-xl border border-white/[0.08] bg-[#11151D] px-3.5 py-2 text-sm text-[#ECEEF3] focus:border-[#D98245] focus:outline-none";

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>, category: string, targetKey: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const asset = await portfolioApi.uploadMedia(file, category);
      setFields((prev) => ({ ...prev, [targetKey]: asset.public_url, asset_id: asset.id }));
      onNotify("File uploaded.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Upload failed.", true);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (section === "skills") {
        const payload = {
          name: String(fields.name || ""),
          category: String(fields.category || "Programming"),
          proficiency_level: fields.proficiency_level ? String(fields.proficiency_level) : null,
          description: fields.description ? String(fields.description) : null,
          display_order: Number(fields.display_order || 0),
        };
        if (editId) await portfolioApi.updateSkill(editId, payload);
        else await portfolioApi.createSkill(payload);
      } else if (section === "education") {
        const payload = {
          institution: String(fields.institution || ""),
          degree: String(fields.degree || ""),
          department: fields.department ? String(fields.department) : null,
          academic_year: String(fields.academic_year || ""),
          graduation_year: fields.graduation_year ? Number(fields.graduation_year) : null,
          score: fields.score ? String(fields.score) : null,
          description: fields.description ? String(fields.description) : null,
          display_order: Number(fields.display_order || 0),
        };
        if (editId) await portfolioApi.updateEducation(editId, payload);
        else await portfolioApi.createEducation(payload);
      } else if (section === "certifications") {
        const payload = {
          title: String(fields.title || ""),
          issuing_organisation: String(fields.issuing_organisation || ""),
          issue_date: fields.issue_date ? String(fields.issue_date) : null,
          certificate_image: fields.certificate_image ? String(fields.certificate_image) : null,
          certificate_asset_id: fields.asset_id ? Number(fields.asset_id) : null,
          verification_url: fields.verification_url ? String(fields.verification_url) : null,
          description: fields.description ? String(fields.description) : null,
          display_order: Number(fields.display_order || 0),
        };
        if (editId) await portfolioApi.updateCertification(editId, payload);
        else await portfolioApi.createCertification(payload);
      } else {
        const payload = {
          title: String(fields.title || ""),
          description: String(fields.description || ""),
          category: String(fields.category || "Hackathon"),
          achievement_date: fields.achievement_date ? String(fields.achievement_date) : null,
          image_url: fields.image_url ? String(fields.image_url) : null,
          image_asset_id: fields.asset_id ? Number(fields.asset_id) : null,
          display_order: Number(fields.display_order || 0),
        };
        if (editId) await portfolioApi.updateAchievement(editId, payload);
        else await portfolioApi.createAchievement(payload);
      }
      reset();
      onUpdated();
      onNotify("Saved successfully.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Operation failed.", true);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      if (section === "skills") await portfolioApi.deleteSkill(id);
      else if (section === "education") await portfolioApi.deleteEducation(id);
      else if (section === "certifications") await portfolioApi.deleteCertification(id);
      else await portfolioApi.deleteAchievement(id);
      if (editId === id) reset();
      onUpdated();
      onNotify("Deleted entry.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Delete failed.", true);
    }
  };

  const items =
    section === "skills"
      ? skills.map((s) => ({ id: s.id, title: s.name, subtitle: s.category, raw: s }))
      : section === "education"
      ? education.map((e) => ({
          id: e.id,
          title: e.degree,
          subtitle: `${e.institution} · ${e.score || e.academic_year}`,
          raw: e,
        }))
      : section === "certifications"
      ? certifications.map((c) => ({ id: c.id, title: c.title, subtitle: c.issuing_organisation, raw: c }))
      : achievements.map((a) => ({ id: a.id, title: a.title, subtitle: a.category, raw: a }));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={handleSubmit} className="hairline-border space-y-3.5 rounded-2xl bg-[#171C26]/85 p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold capitalize text-[#ECEEF3]">
            {editId ? `Edit ${section}` : `Add ${section}`}
          </h3>
          {editId && (
            <button type="button" onClick={reset} className="text-xs text-[#929BAA]">
              Cancel
            </button>
          )}
        </div>

        {section === "skills" && (
          <>
            <input className={inputCls} placeholder="Skill name (e.g. Pointers)" value={String(fields.name || "")} onChange={(e) => setFields({ ...fields, name: e.target.value })} required />
            <select className={inputCls} value={String(fields.category || "Programming")} onChange={(e) => setFields({ ...fields, category: e.target.value })}>
              <option value="Programming">Programming</option>
              <option value="Electronics">Electronics</option>
              <option value="Technical Interests">Technical Interests</option>
            </select>
            <textarea className={inputCls} rows={2} placeholder="Description" value={String(fields.description || "")} onChange={(e) => setFields({ ...fields, description: e.target.value })} />
          </>
        )}

        {section === "education" && (
          <>
            <input className={inputCls} placeholder="Institution" value={String(fields.institution || "")} onChange={(e) => setFields({ ...fields, institution: e.target.value })} required />
            <input className={inputCls} placeholder="Degree / Class" value={String(fields.degree || "")} onChange={(e) => setFields({ ...fields, degree: e.target.value })} required />
            <div className="grid gap-3 sm:grid-cols-2">
              <input className={inputCls} placeholder="Academic Year" value={String(fields.academic_year || "")} onChange={(e) => setFields({ ...fields, academic_year: e.target.value })} required />
              <input className={inputCls} placeholder="Score (e.g. 96.6%)" value={String(fields.score || "")} onChange={(e) => setFields({ ...fields, score: e.target.value })} />
            </div>
            <textarea className={inputCls} rows={2} placeholder="Description" value={String(fields.description || "")} onChange={(e) => setFields({ ...fields, description: e.target.value })} />
          </>
        )}

        {section === "certifications" && (
          <>
            <input className={inputCls} placeholder="Certificate Title" value={String(fields.title || "")} onChange={(e) => setFields({ ...fields, title: e.target.value })} required />
            <input className={inputCls} placeholder="Issuing Organisation" value={String(fields.issuing_organisation || "")} onChange={(e) => setFields({ ...fields, issuing_organisation: e.target.value })} required />
            <div className="grid gap-3 sm:grid-cols-2">
              <input className={inputCls} placeholder="Issue Date (e.g. Dec 2026)" value={String(fields.issue_date || "")} onChange={(e) => setFields({ ...fields, issue_date: e.target.value })} />
              <input className={inputCls} placeholder="Verification URL" value={String(fields.verification_url || "")} onChange={(e) => setFields({ ...fields, verification_url: e.target.value })} />
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#648FC5]/40 bg-[#648FC5]/10 px-3.5 py-2 text-xs text-[#648FC5]">
              <Upload className="h-3.5 w-3.5" />
              Upload Certificate Image / PDF
              <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => handleUpload(e, "certificates", "certificate_image")} />
            </label>
          </>
        )}

        {section === "achievements" && (
          <>
            <input className={inputCls} placeholder="Achievement Title" value={String(fields.title || "")} onChange={(e) => setFields({ ...fields, title: e.target.value })} required />
            <div className="grid gap-3 sm:grid-cols-2">
              <input className={inputCls} placeholder="Category (e.g. Hackathon)" value={String(fields.category || "")} onChange={(e) => setFields({ ...fields, category: e.target.value })} required />
              <input className={inputCls} placeholder="Date / Venue" value={String(fields.achievement_date || "")} onChange={(e) => setFields({ ...fields, achievement_date: e.target.value })} />
            </div>
            <textarea className={inputCls} rows={3} placeholder="Description" value={String(fields.description || "")} onChange={(e) => setFields({ ...fields, description: e.target.value })} required />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#648FC5]/40 bg-[#648FC5]/10 px-3.5 py-2 text-xs text-[#648FC5]">
              <Upload className="h-3.5 w-3.5" />
              Upload Photo (optional)
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e, "projects", "image_url")} />
            </label>
          </>
        )}

        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#D98245] px-4 py-2 text-sm font-semibold text-[#090B10]">
          <Plus className="h-4 w-4" />
          {editId ? "Save Changes" : "Add Entry"}
        </button>
      </form>

      <div className="space-y-2.5">
        {items.length === 0 ? (
          <div className="hairline-border rounded-2xl bg-[#11151D] p-6 text-sm text-[#929BAA]">
            No entries yet. Use the form to add records.
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="hairline-border flex items-center justify-between gap-3 rounded-xl bg-[#11151D] px-4 py-3">
              <div>
                <div className="text-sm font-semibold text-[#ECEEF3]">{item.title}</div>
                <div className="text-xs text-[#929BAA]">{item.subtitle}</div>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditId(item.id);
                    setFields(item.raw as unknown as Record<string, string | number>);
                  }}
                  className="rounded-lg border border-white/10 p-1.5 text-[#929BAA] hover:text-[#D98245]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="rounded-lg border border-white/10 p-1.5 text-[#929BAA] hover:text-[#A94E55]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
