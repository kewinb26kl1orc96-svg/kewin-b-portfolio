interface StatusBadgeProps {
  label: string;
  tone?: "orange" | "blue" | "cyan" | "gold" | "crimson" | "neutral";
}

const TONE_CLASSES: Record<NonNullable<StatusBadgeProps["tone"]>, string> = {
  orange: "border-[#D98245]/35 bg-[#D98245]/10 text-[#D98245]",
  blue: "border-[#648FC5]/35 bg-[#648FC5]/10 text-[#648FC5]",
  cyan: "border-[#80B9C7]/35 bg-[#80B9C7]/10 text-[#80B9C7]",
  gold: "border-[#C5A46D]/35 bg-[#C5A46D]/10 text-[#C5A46D]",
  crimson: "border-[#A94E55]/35 bg-[#A94E55]/10 text-[#A94E55]",
  neutral: "border-white/10 bg-white/[0.04] text-[#929BAA]",
};

export function StatusBadge({ label, tone = "neutral" }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wide ${TONE_CLASSES[tone]}`}
    >
      {label}
    </span>
  );
}
