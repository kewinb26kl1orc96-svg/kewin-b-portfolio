import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Download, Github, Linkedin, Mail, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import { PortraitFrame } from "../components/PortraitFrame";
import { portfolioApi } from "../services/api";
import type { Profile } from "../types/portfolio";

interface HeroSectionProps {
  profile: Profile | null;
}

export function HeroSection({ profile }: HeroSectionProps) {
  const interests =
    profile?.animated_roles && profile.animated_roles.length > 0
      ? profile.animated_roles
      : ["Exploring circuits", "Learning C", "Building with ESP and sensors"];

  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % interests.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [interests.length]);

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 md:pb-24 md:pt-20">
      <div className="grid items-center gap-12 lg:grid-cols-[1.25fr_0.95fr]">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-[#11151D] px-3.5 py-1.5"
          >
            <span className="h-2 w-2 rounded-full bg-[#D98245]" />
            <span className="font-mono text-xs text-[#929BAA]">
              KPR Institute of Engineering and Technology · Class of {profile?.graduation_year || 2030}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="mt-6 font-display text-5xl font-bold tracking-tight text-[#ECEEF3] sm:text-6xl lg:text-7xl"
          >
            {profile?.full_name || "Kewin B"}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-3 font-display text-xl font-medium text-[#648FC5] sm:text-2xl"
          >
            {profile?.headline || "ECE Student & Creative Learner"}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-5 max-w-xl text-base leading-relaxed text-[#929BAA] sm:text-lg"
          >
            {profile?.introduction ||
              "Curious about electronics, learning to code and inspired by great stories."}
          </motion.p>

          {/* Animated technical focus readout */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-6 inline-flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#11151D]/90 px-4 py-2.5"
          >
            <Terminal className="h-4 w-4 text-[#D98245]" />
            <span className="font-mono text-xs uppercase tracking-wider text-[#929BAA]">Focus:</span>
            <motion.span
              key={roleIndex}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="font-mono text-sm font-medium text-[#80B9C7]"
            >
              {interests[roleIndex]}
            </motion.span>
          </motion.div>

          {/* Primary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D98245] to-[#C66F34] px-5 py-3 text-sm font-semibold text-[#090B10] shadow-amber-glow transition-transform hover:-translate-y-0.5"
            >
              View Projects
              <ArrowRight className="h-4 w-4" />
            </Link>

            <a
              href={portfolioApi.getResumeDownloadUrl()}
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-[#11151D] px-5 py-3 text-sm font-semibold text-[#ECEEF3] transition-colors hover:border-[#648FC5]/50 hover:text-[#648FC5]"
            >
              <Download className="h-4 w-4" />
              Download Resume
            </a>

            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-transparent px-4 py-3 text-sm font-medium text-[#929BAA] transition-colors hover:border-white/20 hover:text-[#ECEEF3]"
            >
              <Mail className="h-4 w-4" />
              Contact Me
            </Link>
          </motion.div>

          {/* Verified External Channels */}
          <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-white/[0.07] pt-6 text-xs text-[#929BAA]">
            <a
              href={profile?.github_url || "https://github.com/kewinb26kl1orc96-svg"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 transition-colors hover:text-[#ECEEF3]"
            >
              <Github className="h-4 w-4 text-[#648FC5]" />
              github.com/kewinb26kl1orc96-svg
            </a>
            <a
              href={profile?.linkedin_url || "https://www.linkedin.com/in/kewin-b-813879457"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 transition-colors hover:text-[#ECEEF3]"
            >
              <Linkedin className="h-4 w-4 text-[#D98245]" />
              LinkedIn Profile
            </a>
          </div>
        </div>

        <PortraitFrame
          imageUrl={profile?.profile_image}
          alt="Portrait of Kewin B in a black blazer and white shirt"
        />
      </div>
    </section>
  );
}
