import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Upload } from "lucide-react";
import { portfolioApi, resolveAssetUrl } from "../../services/api";
import type { Profile } from "../../types/portfolio";

interface Props {
  profile: Profile;
  onUpdated: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function AdminProfilePanel({ profile, onUpdated, onNotify }: Props) {
  const [form, setForm] = useState({
    full_name: profile.full_name,
    headline: profile.headline,
    introduction: profile.introduction,
    biography: profile.biography,
    career_goal: profile.career_goal,
    hobbies: profile.hobbies.join(", "),
    technical_interests: profile.technical_interests.join(", "),
    animated_roles: profile.animated_roles.join(", "),
    email: profile.email,
    profile_image: profile.profile_image,
    resume_url: profile.resume_url || "/api/v1/resume/download",
    linkedin_url: profile.linkedin_url,
    github_url: profile.github_url,
    graduation_year: profile.graduation_year,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      full_name: profile.full_name,
      headline: profile.headline,
      introduction: profile.introduction,
      biography: profile.biography,
      career_goal: profile.career_goal,
      hobbies: profile.hobbies.join(", "),
      technical_interests: profile.technical_interests.join(", "),
      animated_roles: profile.animated_roles.join(", "),
      email: profile.email,
      profile_image: profile.profile_image,
      resume_url: profile.resume_url || "/api/v1/resume/download",
      linkedin_url: profile.linkedin_url,
      github_url: profile.github_url,
      graduation_year: profile.graduation_year,
    });
  }, [profile]);

  const splitCsv = (val: string) =>
    val
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await portfolioApi.updateProfile({
        ...form,
        hobbies: splitCsv(form.hobbies),
        technical_interests: splitCsv(form.technical_interests),
        animated_roles: splitCsv(form.animated_roles),
        graduation_year: Number(form.graduation_year),
        profile_asset_id: profile.profile_asset_id,
        resume_asset_id: profile.resume_asset_id,
      });
      onUpdated();
      onNotify("Profile updated in PostgreSQL.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to save profile.", true);
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const updated = await portfolioApi.uploadProfilePhoto(file);
      setForm((prev) => ({ ...prev, profile_image: updated.profile_image }));
      onUpdated();
      onNotify("Profile photograph uploaded and optimized.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Photo upload failed.", true);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-white/[0.08] bg-[#11151D] px-3.5 py-2 text-sm text-[#ECEEF3] focus:border-[#D98245] focus:outline-none";

  return (
    <div className="space-y-6">
      {/* Photo Upload Card */}
      <div className="hairline-border flex flex-wrap items-center gap-6 rounded-2xl bg-[#171C26]/85 p-6">
        <img
          src={resolveAssetUrl(form.profile_image) || resolveAssetUrl("/images/kewin-profile.jpg")}
          alt="Profile preview"
          className="h-24 w-20 rounded-xl border border-white/10 object-cover object-top"
        />
        <div>
          <h3 className="font-display text-base font-semibold text-[#ECEEF3]">
            Profile Photograph
          </h3>
          <p className="mt-1 text-xs text-[#929BAA]">
            JPG, PNG or WEBP up to 5 MB. Automatically optimized on upload.
          </p>
          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#D98245]/40 bg-[#D98245]/10 px-4 py-2 text-xs font-semibold text-[#D98245] hover:bg-[#D98245]/20">
            <Upload className="h-3.5 w-3.5" />
            Upload Replacement Photo
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoUpload} />
          </label>
        </div>
      </div>

      {/* Profile Metadata Form */}
      <form onSubmit={handleSave} className="hairline-border space-y-4 rounded-2xl bg-[#171C26]/85 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">Full Name</label>
            <input className={inputCls} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">Headline</label>
            <input className={inputCls} value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">Email</label>
            <input className={inputCls} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">Graduation Year</label>
            <input className={inputCls} type="number" value={form.graduation_year} onChange={(e) => setForm({ ...form, graduation_year: Number(e.target.value) })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">LinkedIn URL</label>
            <input className={inputCls} value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">GitHub URL</label>
            <input className={inputCls} value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} required />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs text-[#929BAA]">Hero Introduction</label>
          <textarea className={inputCls} rows={2} value={form.introduction} onChange={(e) => setForm({ ...form, introduction: e.target.value })} required />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#929BAA]">About Biography</label>
          <textarea className={inputCls} rows={5} value={form.biography} onChange={(e) => setForm({ ...form, biography: e.target.value })} required />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#929BAA]">Career Goal</label>
          <textarea className={inputCls} rows={2} value={form.career_goal} onChange={(e) => setForm({ ...form, career_goal: e.target.value })} required />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">Hobbies (comma separated)</label>
            <input className={inputCls} value={form.hobbies} onChange={(e) => setForm({ ...form, hobbies: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">Technical Interests (comma separated)</label>
            <input className={inputCls} value={form.technical_interests} onChange={(e) => setForm({ ...form, technical_interests: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#929BAA]">Hero Animated Roles (comma separated)</label>
            <input className={inputCls} value={form.animated_roles} onChange={(e) => setForm({ ...form, animated_roles: e.target.value })} />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#D98245] px-5 py-2.5 text-sm font-semibold text-[#090B10] hover:opacity-95 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Profile Changes"}
        </button>
      </form>
    </div>
  );
}
