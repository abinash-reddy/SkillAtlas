import { getInitials } from "@/lib/utils";

interface EmployeeAvatarProps {
  name: string;
  gradient: [string, string];
  size?: "sm" | "md" | "lg";
}

export function EmployeeAvatar({
  name,
  gradient,
  size = "md",
}: EmployeeAvatarProps) {
  const dims =
    size === "sm"
      ? "w-9 h-9 text-xs"
      : size === "lg"
        ? "w-16 h-16 text-xl"
        : "w-11 h-11 text-sm";
  const initials = getInitials(name);
  const id = `av-${name.replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <div
      className={`relative ${dims} shrink-0 rounded-2xl overflow-hidden flex items-center justify-center font-display font-bold text-white shadow-lg`}
      style={{
        background: `linear-gradient(135deg, ${gradient[0]} 0%, ${gradient[1]} 100%)`,
      }}
      aria-label={`${name} avatar illustration`}
    >
      {/* Subtle geometric avatar silhouette illustration */}
      <svg
        viewBox="0 0 64 64"
        className="absolute inset-0 w-full h-full opacity-30"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={id} cx="30%" cy="25%" r="75%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#0B1020" stopOpacity="0.2" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="32" fill={`url(#${id})`} />
        <circle cx="32" cy="24" r="11" fill="#0B1020" fillOpacity="0.35" />
        <path
          d="M12 58 C14 42, 50 42, 52 58 Z"
          fill="#0B1020"
          fillOpacity="0.35"
        />
      </svg>
      <span className="relative z-10 tracking-tight drop-shadow-sm">
        {initials}
      </span>
    </div>
  );
}
