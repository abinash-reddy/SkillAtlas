import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { SkillCategory } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const CATEGORY_COLORS: Record<SkillCategory, string> = {
  Programming: "#1E40AF", // Royal Cobalt
  Cloud: "#0D9488",       // Jade Teal
  Data: "#0284C7",        // Cerulean
  "AI/ML": "#7C3AED",     // Plum Indigo
  Tools: "#475569",       // Steel Slate
  "Soft Skills": "#E15A3A", // Terracotta Coral
  Domain: "#D97706",      // Marigold Amber
};

export function getScoreTone(score: number): {
  text: string;
  bg: string;
  border: string;
  hex: string;
} {
  if (score >= 80) {
    return {
      text: "text-[#0F766E]",
      bg: "bg-[#0D9488]/12",
      border: "border-[#0D9488]/30",
      hex: "#0D9488",
    };
  }
  if (score >= 60) {
    return {
      text: "text-[#1E40AF]",
      bg: "bg-[#1E40AF]/10",
      border: "border-[#1E40AF]/25",
      hex: "#1E40AF",
    };
  }
  if (score >= 40) {
    return {
      text: "text-[#B45309]",
      bg: "bg-[#D97706]/12",
      border: "border-[#D97706]/30",
      hex: "#D97706",
    };
  }
  return {
    text: "text-[#DC2626]",
    bg: "bg-[#DC2626]/10",
    border: "border-[#DC2626]/25",
    hex: "#DC2626",
  };
}

export function getPriorityTone(priority: string): string {
  switch (priority) {
    case "Critical":
      return "bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/25";
    case "High":
      return "bg-[#E15A3A]/12 text-[#C2410C] border-[#E15A3A]/30";
    case "Medium":
      return "bg-[#1E40AF]/10 text-[#1E40AF] border-[#1E40AF]/25";
    default:
      return "bg-[#0D9488]/12 text-[#0F766E] border-[#0D9488]/30";
  }
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function getHeatCellColor(level: number): string {
  switch (level) {
    case 5:
      return "#0D9488";
    case 4:
      return "rgba(13, 148, 136, 0.58)";
    case 3:
      return "rgba(30, 64, 175, 0.52)";
    case 2:
      return "rgba(30, 64, 175, 0.22)";
    case 1:
      return "rgba(217, 119, 6, 0.24)";
    default:
      return "#F2EFE9";
  }
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}
