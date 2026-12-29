import type {
  Achievement,
  AdminUser,
  Certification,
  ContactMessage,
  ContactSubmission,
  DashboardStats,
  EducationItem,
  MediaAsset,
  PortfolioBundle,
  Profile,
  Project,
  Skill,
} from "../types/portfolio";

const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") || "/api/v1";
const BACKEND_ORIGIN = RAW_API_BASE.startsWith("http") ? new URL(RAW_API_BASE).origin : "";
const BASE_PATH = import.meta.env.BASE_URL || "/";
const TOKEN_KEY = "kewin_portfolio_admin_token";

export function getApiBaseUrl(): string {
  return RAW_API_BASE;
}

export function withBasePath(path: string): string {
  const normalizedBase = BASE_PATH.endsWith("/") ? BASE_PATH : `${BASE_PATH}/`;
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  return `${normalizedBase}${cleanPath}`;
}

export function resolveAssetUrl(url: string | null | undefined): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/media/") || url.startsWith("/api/")) {
    return `${BACKEND_ORIGIN}${url}`;
  }
  if (url.startsWith("/")) {
    return withBasePath(url);
  }
  return url;
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function apiRequest<T>(path: string, options: RequestInit = {}, auth = false): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const res = await fetch(`${RAW_API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const contentType = res.headers.get("content-type") || "";
  const body = contentType.includes("application/json") ? await res.json() : await res.text();

  if (!res.ok) {
    const detail =
      typeof body === "object" && body !== null && "detail" in body
        ? String((body as { detail: unknown }).detail)
        : `Request failed with status ${res.status}`;
    throw new ApiError(detail, res.status);
  }

  return body as T;
}

export const portfolioApi = {
  // Public endpoints
  getBundle: () => apiRequest<PortfolioBundle>("/portfolio"),
  getProjectBySlug: (slug: string) => apiRequest<Project>(`/projects/${encodeURIComponent(slug)}`),
  submitContact: (payload: ContactSubmission) =>
    apiRequest<{ id: number; message: string; submission_date: string }>("/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getResumeDownloadUrl: () => `${RAW_API_BASE}/resume/download`,

  // Auth endpoints
  login: (username: string, password: string) =>
    apiRequest<{ access_token: string; token_type: string; expires_in: number }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  getMe: () => apiRequest<AdminUser>("/auth/me", {}, true),
  changePassword: (current_password: string, new_password: string) =>
    apiRequest<void>(
      "/auth/change-password",
      {
        method: "POST",
        body: JSON.stringify({ current_password, new_password }),
      },
      true
    ),

  // Admin CMS endpoints
  getStats: () => apiRequest<DashboardStats>("/admin/dashboard/stats", {}, true),
  updateProfile: (payload: Partial<Profile>) =>
    apiRequest<Profile>("/admin/profile", { method: "PUT", body: JSON.stringify(payload) }, true),
  uploadProfilePhoto: (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return apiRequest<Profile>("/admin/profile/photo", { method: "POST", body: fd }, true);
  },
  uploadResume: (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return apiRequest<MediaAsset>("/admin/resume", { method: "POST", body: fd }, true);
  },
  regenerateResume: () => apiRequest<Profile>("/admin/resume/generate", { method: "POST" }, true),
  uploadMedia: (file: File, category: string) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", category);
    return apiRequest<MediaAsset>("/admin/media/upload", { method: "POST", body: fd }, true);
  },
  listMedia: () => apiRequest<MediaAsset[]>("/admin/media", {}, true),
  deleteMedia: (id: number) => apiRequest<void>(`/admin/media/${id}`, { method: "DELETE" }, true),

  // Generic entity CRUD helpers
  createProject: (payload: Omit<Project, "id" | "created_at" | "updated_at">) =>
    apiRequest<Project>("/admin/projects", { method: "POST", body: JSON.stringify(payload) }, true),
  updateProject: (id: number, payload: Omit<Project, "id" | "created_at" | "updated_at">) =>
    apiRequest<Project>(`/admin/projects/${id}`, { method: "PUT", body: JSON.stringify(payload) }, true),
  deleteProject: (id: number) => apiRequest<void>(`/admin/projects/${id}`, { method: "DELETE" }, true),

  createSkill: (payload: Omit<Skill, "id" | "created_at" | "updated_at">) =>
    apiRequest<Skill>("/admin/skills", { method: "POST", body: JSON.stringify(payload) }, true),
  updateSkill: (id: number, payload: Omit<Skill, "id" | "created_at" | "updated_at">) =>
    apiRequest<Skill>(`/admin/skills/${id}`, { method: "PUT", body: JSON.stringify(payload) }, true),
  deleteSkill: (id: number) => apiRequest<void>(`/admin/skills/${id}`, { method: "DELETE" }, true),

  createEducation: (payload: Omit<EducationItem, "id" | "created_at" | "updated_at">) =>
    apiRequest<EducationItem>("/admin/education", { method: "POST", body: JSON.stringify(payload) }, true),
  updateEducation: (id: number, payload: Omit<EducationItem, "id" | "created_at" | "updated_at">) =>
    apiRequest<EducationItem>(`/admin/education/${id}`, { method: "PUT", body: JSON.stringify(payload) }, true),
  deleteEducation: (id: number) => apiRequest<void>(`/admin/education/${id}`, { method: "DELETE" }, true),

  createCertification: (payload: Omit<Certification, "id" | "created_at" | "updated_at">) =>
    apiRequest<Certification>("/admin/certifications", { method: "POST", body: JSON.stringify(payload) }, true),
  updateCertification: (id: number, payload: Omit<Certification, "id" | "created_at" | "updated_at">) =>
    apiRequest<Certification>(`/admin/certifications/${id}`, { method: "PUT", body: JSON.stringify(payload) }, true),
  deleteCertification: (id: number) =>
    apiRequest<void>(`/admin/certifications/${id}`, { method: "DELETE" }, true),

  createAchievement: (payload: Omit<Achievement, "id" | "created_at" | "updated_at">) =>
    apiRequest<Achievement>("/admin/achievements", { method: "POST", body: JSON.stringify(payload) }, true),
  updateAchievement: (id: number, payload: Omit<Achievement, "id" | "created_at" | "updated_at">) =>
    apiRequest<Achievement>(`/admin/achievements/${id}`, { method: "PUT", body: JSON.stringify(payload) }, true),
  deleteAchievement: (id: number) => apiRequest<void>(`/admin/achievements/${id}`, { method: "DELETE" }, true),

  listMessages: () => apiRequest<ContactMessage[]>("/admin/messages", {}, true),
  updateMessageStatus: (id: number, status: ContactMessage["status"]) =>
    apiRequest<ContactMessage>(`/admin/messages/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }, true),
  deleteMessage: (id: number) => apiRequest<void>(`/admin/messages/${id}`, { method: "DELETE" }, true),
};
