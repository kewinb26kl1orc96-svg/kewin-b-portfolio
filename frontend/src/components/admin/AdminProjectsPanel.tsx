import { useState, type ChangeEvent, type FormEvent } from "react";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { portfolioApi } from "../../services/api";
import type { Project } from "../../types/portfolio";

interface Props {
  projects: Project[];
  onUpdated: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

const EMPTY_FORM = {
  title: "",
  slug: "",
  description: "",
  detailed_description: "",
  technologies: "",
  github_url: "",
  live_url: "",
  image_url: "",
  image_asset_id: null as number | null,
  project_status: "Academic Project",
  featured: true,
  display_order: 1,
};

export function AdminProjectsPanel({ projects, onUpdated, onNotify }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const startEdit = (p: Project) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      slug: p.slug,
      description: p.description,
      detailed_description: p.detailed_description,
      technologies: p.technologies.join(", "),
      github_url: p.github_url || "",
      live_url: p.live_url || "",
      image_url: p.image_url || "",
      image_asset_id: p.image_asset_id,
      project_status: p.project_status,
      featured: p.featured,
      display_order: p.display_order,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const asset = await portfolioApi.uploadMedia(file, "projects");
      setForm((prev) => ({ ...prev, image_url: asset.public_url, image_asset_id: asset.id }));
      onNotify("Project image uploaded.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Upload failed.", true);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      slug:
        form.slug ||
        form.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      description: form.description,
      detailed_description: form.detailed_description,
      technologies: form.technologies
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      github_url: form.github_url || null,
      live_url: form.live_url || null,
      image_url: form.image_url || null,
      image_asset_id: form.image_asset_id,
      project_status: form.project_status,
      featured: form.featured,
      display_order: Number(form.display_order),
    };

    try {
      if (editingId) {
        await portfolioApi.updateProject(editingId, payload);
        onNotify("Project updated.");
      } else {
        await portfolioApi.createProject(payload);
        onNotify("Project created.");
      }
      resetForm();
      onUpdated();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Save failed.", true);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await portfolioApi.deleteProject(id);
      if (editingId === id) resetForm();
      onUpdated();
      onNotify("Project deleted.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Delete failed.", true);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-white/[0.08] bg-[#11151D] px-3.5 py-2 text-sm text-[#ECEEF3] focus:border-[#D98245] focus:outline-none";

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.95fr]">
      <form onSubmit={handleSubmit} className="hairline-border space-y-4 rounded-2xl bg-[#171C26]/85 p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#ECEEF3]">
            {editingId ? "Edit Project" : "Add New Project"}
          </h3>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs text-[#929BAA] hover:text-[#ECEEF3]">
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">Title</label>
            <input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">Slug (lowercase-hyphens)</label>
            <input className={inputCls} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto-from-title" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">Status</label>
            <input className={inputCls} value={form.project_status} onChange={(e) => setForm({ ...form, project_status: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">Display Order</label>
            <input className={inputCls} type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs text-[#929BAA]">Summary Description</label>
          <textarea className={inputCls} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#929BAA]">Detailed Description</label>
          <textarea className={inputCls} rows={4} value={form.detailed_description} onChange={(e) => setForm({ ...form, detailed_description: e.target.value })} required />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#929BAA]">Technologies (comma separated)</label>
          <input className={inputCls} value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">GitHub URL</label>
            <input className={inputCls} value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">Live URL (optional)</label>
            <input className={inputCls} value={form.live_url} onChange={(e) => setForm({ ...form, live_url: e.target.value })} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#648FC5]/40 bg-[#648FC5]/10 px-3.5 py-2 text-xs font-medium text-[#648FC5]">
            <Upload className="h-3.5 w-3.5" />
            Upload Project Image
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleImageUpload} />
          </label>
          {form.image_url && <span className="font-mono text-xs text-[#80B9C7]">{form.image_url}</span>}
          <label className="ml-auto inline-flex items-center gap-2 text-xs text-[#ECEEF3]">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
            Featured on Home
          </label>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[#D98245] px-5 py-2.5 text-sm font-semibold text-[#090B10]"
        >
          <Plus className="h-4 w-4" />
          {editingId ? "Update Project" : "Create Project"}
        </button>
      </form>

      <div className="space-y-3">
        {projects.map((p) => (
          <div key={p.id} className="hairline-border flex items-start justify-between gap-3 rounded-2xl bg-[#11151D] p-4">
            <div>
              <div className="font-display text-sm font-semibold text-[#ECEEF3]">{p.title}</div>
              <div className="mt-1 font-mono text-[11px] text-[#80B9C7]">{p.project_status}</div>
              <p className="mt-1 text-xs text-[#929BAA]">{p.description}</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <button
                type="button"
                onClick={() => startEdit(p)}
                className="rounded-lg border border-white/10 p-1.5 text-[#929BAA] hover:text-[#D98245]"
                aria-label="Edit project"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(p.id)}
                className="rounded-lg border border-white/10 p-1.5 text-[#929BAA] hover:text-[#A94E55]"
                aria-label="Delete project"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
