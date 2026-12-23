export function AmbientBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Subtle radial ambient lighting (restrained orange & muted blue) */}
      <div
        className="absolute -right-40 -top-40 h-[540px] w-[540px] rounded-full opacity-[0.09] blur-[130px]"
        style={{ background: "radial-gradient(circle, #D98245 0%, transparent 70%)" }}
      />
      <div
        className="absolute -bottom-48 -left-36 h-[560px] w-[560px] rounded-full opacity-[0.09] blur-[140px]"
        style={{ background: "radial-gradient(circle, #648FC5 0%, transparent 70%)" }}
      />

      {/* Precision SVG PCB / circuit trace grid */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.045]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="circuit-grid" width="120" height="120" patternUnits="userSpaceOnUse">
            <path
              d="M 0 30 H 42 L 56 44 H 120 M 30 0 V 42 L 44 56 V 120 M 90 0 V 26 L 76 40"
              fill="none"
              stroke="#80B9C7"
              strokeWidth="0.7"
            />
            <circle cx="56" cy="44" r="1.8" fill="#D98245" />
            <circle cx="44" cy="56" r="1.6" fill="#648FC5" />
            <circle cx="76" cy="40" r="1.4" fill="#929BAA" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#circuit-grid)" />
      </svg>

      {/* Subtle film grain */}
      <div className="film-grain absolute inset-0" />
    </div>
  );
}
