import Link from "next/link";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  href?: string;
}

export function LogoMark({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="skillatlas-logo-grad"
          x1="8"
          y1="8"
          x2="56"
          y2="56"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1E40AF" />
          <stop offset="55%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#E15A3A" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#FFFFFF" />
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="14.5"
        stroke="#E4DFD5"
        strokeWidth="2"
      />
      <circle
        cx="32"
        cy="32"
        r="20"
        stroke="url(#skillatlas-logo-grad)"
        strokeWidth="1.6"
        strokeOpacity="0.45"
        strokeDasharray="4 3"
      />
      <g
        stroke="url(#skillatlas-logo-grad)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M32 11 L44 20 L20 28 L44 36 L20 44 L32 53" />
        <path d="M11 32 L20 28" strokeOpacity="0.55" />
        <path d="M44 36 L53 32" strokeOpacity="0.55" />
      </g>
      <circle cx="32" cy="11" r="3.4" fill="#1E40AF" />
      <circle cx="32" cy="53" r="3.4" fill="#0D9488" />
      <circle cx="11" cy="32" r="2.6" fill="#1E40AF" />
      <circle cx="53" cy="32" r="2.6" fill="#E15A3A" />
      <circle cx="44" cy="20" r="3" fill="#2563EB" />
      <circle cx="20" cy="28" r="3" fill="#0D9488" />
      <circle cx="44" cy="36" r="3" fill="#0F766E" />
      <circle cx="20" cy="44" r="3" fill="#E15A3A" />
      <circle cx="32" cy="32" r="2.3" fill="#141926" />
    </svg>
  );
}

export function Logo({ size = "md", showText = true, href = "/" }: LogoProps) {
  const iconClass =
    size === "sm" ? "w-7 h-7" : size === "lg" ? "w-11 h-11" : "w-9 h-9";
  const textClass =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  const content = (
    <span className="inline-flex items-center gap-2.5 group select-none">
      <span className="relative transition-transform duration-300 group-hover:scale-105 shadow-sm rounded-xl">
        <LogoMark className={iconClass} />
      </span>
      {showText && (
        <span
          className={`font-display font-bold tracking-tight ${textClass} text-[#141926]`}
        >
          Skill
          <span className="bg-gradient-to-r from-[#1E40AF] to-[#0D9488] bg-clip-text text-transparent">
            Atlas
          </span>
        </span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center focus:outline-none">
        {content}
      </Link>
    );
  }
  return content;
}
