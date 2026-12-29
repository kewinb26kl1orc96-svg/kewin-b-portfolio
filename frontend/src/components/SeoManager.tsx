import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_URL =
  (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ||
  "https://kewinb26kl1orc96-svg.github.io/kewin-b-portfolio";

interface RouteMeta {
  title: string;
  description: string;
  robots?: string;
}

const ROUTE_META: Record<string, RouteMeta> = {
  "/": {
    title: "Kewin B — ECE Student & Creative Learner",
    description:
      "Engineering portfolio of Kewin B — B.E. Electronics and Communication Engineering student at KPRIET exploring embedded systems, sensors, C programming, and creative storytelling.",
  },
  "/about": {
    title: "About — Kewin B",
    description:
      "Learn about Kewin B's Electronics and Communication Engineering journey at KPRIET, embedded systems goals, and creative interests.",
  },
  "/skills": {
    title: "Skills & Technical Interests — Kewin B",
    description:
      "Programming foundations in C, practical electronics with sensors, motors, and ESP boards, and technical interests across IoT, Embedded Systems, Robotics, VLSI, and AI.",
  },
  "/projects": {
    title: "Engineering Projects — Kewin B",
    description:
      "Hardware and embedded electronics projects by Kewin B including Smart Sole for Diabetic Patients, Fire and Smoke Sensor, and Water Level Indicator.",
  },
  "/education": {
    title: "Education — Kewin B",
    description:
      "Academic record of Kewin B: B.E. Electronics and Communication Engineering at KPRIET (Class of 2030), Class 12, and Class 10 results.",
  },
  "/certifications": {
    title: "Certifications — Kewin B",
    description:
      "Verified certifications and technical credentials gallery for Kewin B.",
  },
  "/achievements": {
    title: "Achievements & Activities — Kewin B",
    description:
      "Hackathon participation, drawing competitions, and engineering milestones of Kewin B.",
  },
  "/contact": {
    title: "Contact — Kewin B",
    description:
      "Connect with Kewin B via email, LinkedIn, GitHub, or the direct portfolio contact form.",
  },
  "/admin/login": {
    title: "Admin Sign In — Kewin B",
    description: "Private portfolio administration login.",
    robots: "noindex, nofollow",
  },
  "/admin": {
    title: "Admin Dashboard — Kewin B",
    description: "Private portfolio content management dashboard.",
    robots: "noindex, nofollow",
  },
};

function upsertMeta(attr: "name" | "property", key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function setPageSeo(pathname: string, override?: Partial<RouteMeta>): void {
  const cleanPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const fallback: RouteMeta = {
    title: "Kewin B — ECE Student & Creative Learner",
    description: ROUTE_META["/"].description,
  };
  const base = ROUTE_META[cleanPath] || fallback;
  const meta: RouteMeta = { ...base, ...override };
  const canonicalUrl = cleanPath === "/" ? `${SITE_URL}/` : `${SITE_URL}${cleanPath}`;

  document.title = meta.title;
  upsertMeta("name", "description", meta.description);
  upsertMeta("name", "robots", meta.robots || "index, follow");
  upsertMeta("property", "og:url", canonicalUrl);
  upsertMeta("property", "og:title", meta.title);
  upsertMeta("property", "og:description", meta.description);
  upsertMeta("name", "twitter:title", meta.title);
  upsertMeta("name", "twitter:description", meta.description);

  let canonicalLink = document.head.querySelector('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement("link");
    canonicalLink.setAttribute("rel", "canonical");
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute("href", canonicalUrl);
}

export function SeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    setPageSeo(pathname);
  }, [pathname]);

  return null;
}
