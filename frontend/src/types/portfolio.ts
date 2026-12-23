export interface Profile {
  id: number;
  full_name: string;
  headline: string;
  introduction: string;
  biography: string;
  career_goal: string;
  hobbies: string[];
  technical_interests: string[];
  animated_roles: string[];
  email: string;
  profile_image: string;
  resume_url: string | null;
  linkedin_url: string;
  github_url: string;
  graduation_year: number;
  profile_asset_id: number | null;
  resume_asset_id: number | null;
  updated_at: string;
}

export interface Project {
  id: number;
  title: string;
  slug: string;
  description: string;
  detailed_description: string;
  technologies: string[];
  github_url: string | null;
  live_url: string | null;
  image_url: string | null;
  image_asset_id: number | null;
  project_status: string;
  featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: number;
  name: string;
  category: string;
  proficiency_level: string | null;
  description: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface EducationItem {
  id: number;
  institution: string;
  degree: string;
  department: string | null;
  academic_year: string;
  graduation_year: number | null;
  score: string | null;
  description: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Certification {
  id: number;
  title: string;
  issuing_organisation: string;
  issue_date: string | null;
  certificate_image: string | null;
  certificate_asset_id: number | null;
  verification_url: string | null;
  description: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Achievement {
  id: number;
  title: string;
  description: string;
  category: string;
  achievement_date: string | null;
  image_url: string | null;
  image_asset_id: number | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface PortfolioBundle {
  profile: Profile | null;
  projects: Project[];
  skills: Skill[];
  education: EducationItem[];
  certifications: Certification[];
  achievements: Achievement[];
}

export interface ContactSubmission {
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  website?: string;
}

export interface ContactMessage {
  id: number;
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  submission_date: string;
  status: "new" | "read" | "replied" | "archived";
}

export interface MediaAsset {
  id: number;
  filename: string;
  original_filename: string | null;
  storage_path: string;
  public_url: string;
  file_type: string;
  mime_type: string | null;
  size_bytes: number;
  uploaded_by_id: number | null;
  uploaded_at: string;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
  last_login: string | null;
}

export interface DashboardStats {
  projects_count: number;
  skills_count: number;
  education_count: number;
  certifications_count: number;
  achievements_count: number;
  unread_messages_count: number;
  total_messages_count: number;
  media_assets_count: number;
}
