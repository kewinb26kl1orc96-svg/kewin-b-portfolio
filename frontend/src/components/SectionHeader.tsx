import type { ReactNode } from "react";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function SectionHeader({ eyebrow, title, subtitle, action }: SectionHeaderProps) {
  return (
    <div className="mb-10 flex flex-col gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <div className="mb-2 flex items-center gap-2.5">
          <span className="h-[1px] w-6 bg-gradient-to-r from-[#D98245] to-[#648FC5]" />
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#D98245]">
            {eyebrow}
          </span>
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#ECEEF3] md:text-4xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2.5 text-base leading-relaxed text-[#929BAA]">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
