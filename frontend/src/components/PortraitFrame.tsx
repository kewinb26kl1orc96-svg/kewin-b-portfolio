import { motion } from "framer-motion";
import { resolveAssetUrl } from "../services/api";

interface PortraitFrameProps {
  imageUrl?: string | null;
  alt: string;
  compact?: boolean;
}

export function PortraitFrame({ imageUrl, alt, compact = false }: PortraitFrameProps) {
  const src = resolveAssetUrl(imageUrl) || resolveAssetUrl("/images/kewin-profile.jpg");

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`relative mx-auto w-full ${compact ? "max-w-[290px]" : "max-w-[360px]"}`}
    >
      {/* Restrained geometric seal ring behind portrait */}
      <svg
        viewBox="0 0 360 420"
        className="pointer-events-none absolute -inset-4 h-[calc(100%+32px)] w-[calc(100%+32px)]"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 28 86 V 20 L 44 4 H 170"
          stroke="#D98245"
          strokeWidth="1.25"
          strokeOpacity="0.55"
        />
        <path
          d="M 332 334 V 400 L 316 416 H 190"
          stroke="#648FC5"
          strokeWidth="1.25"
          strokeOpacity="0.55"
        />
        <circle cx="44" cy="4" r="2.5" fill="#D98245" fillOpacity="0.8" />
        <circle cx="316" cy="416" r="2.5" fill="#648FC5" fillOpacity="0.8" />
      </svg>

      {/* Dark bezel housing original portrait cleanly */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#11151D] p-2 shadow-ambient">
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#171C26]">
          <img
            src={src}
            alt={alt}
            className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.02]"
          />
          {/* Subtle edge vignette to harmonize studio lighting into dark obsidian palette */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(9,11,16,0.06) 0%, rgba(9,11,16,0.0) 58%, rgba(9,11,16,0.58) 100%)",
            }}
          />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#090B10]/80 px-3 py-2 backdrop-blur-md">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#ECEEF3]">
              Kewin B
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#80B9C7]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D98245]" />
              ECE · 2030
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
