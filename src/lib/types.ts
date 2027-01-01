import { z } from "zod";

export const SKILL_CATEGORIES = [
  "Programming",
  "Cloud",
  "Data",
  "AI/ML",
  "Tools",
  "Soft Skills",
  "Domain",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export const SkillCategorySchema = z.enum(SKILL_CATEGORIES);

export const RawExtractedSkillSchema = z.object({
  name: z.string().min(1),
  evidence: z.string().min(1),
  context: z.string().optional().default(""),
});

export const ExtractorOutputSchema = z.object({
  candidateName: z.string().min(1),
  title: z.string().optional().default("Team Member"),
  department: z.string().optional().default("Engineering"),
  summary: z.string().min(1),
  rawSkills: z.array(RawExtractedSkillSchema).min(1),
});

export const NormalizedSkillSchema = z.object({
  name: z.string().min(1),
  category: SkillCategorySchema,
  proficiency: z.number().int().min(1).max(5),
  evidence: z.string().min(1),
});

export const NormalizerOutputSchema = z.object({
  skills: z.array(NormalizedSkillSchema).min(1),
});

export const RoleFitScoreSchema = z.object({
  roleId: z.string().min(1),
  roleName: z.string().min(1),
  score: z.number().min(0).max(100),
  rationale: z.string().min(1),
  matchedSkills: z.array(z.string()).default([]),
});

export const RoleMatcherOutputSchema = z.object({
  roleFits: z.array(RoleFitScoreSchema).min(1),
});

export const GapItemSchema = z.object({
  skill: z.string().min(1),
  category: SkillCategorySchema,
  requiredLevel: z.number().int().min(1).max(5),
  currentLevel: z.number().int().min(0).max(5),
  gap: z.number().int().min(1).max(5),
  priority: z.enum(["Critical", "High", "Medium", "Low"]),
  reason: z.string().min(1),
});

export const GapAnalyzerOutputSchema = z.object({
  targetRoleId: z.string().min(1),
  targetRoleName: z.string().min(1),
  overallReadiness: z.number().min(0).max(100),
  summary: z.string().min(1),
  gaps: z.array(GapItemSchema),
});

export const LearningWeekSchema = z.object({
  week: z.number().int().min(1).max(24),
  title: z.string().min(1),
  focusSkills: z.array(z.string()).min(1),
  topics: z.array(z.string()).min(1),
  practiceProject: z.string().min(1),
  milestone: z.string().min(1),
  estimatedHours: z.number().min(1).max(40).default(6),
});

export const LearningPathOutputSchema = z.object({
  durationWeeks: z.number().int().min(1).max(24),
  objective: z.string().min(1),
  weeks: z.array(LearningWeekSchema).min(1),
});

export const ChatResponseSchema = z.object({
  answer: z.string().min(1),
  highlightedEmployees: z.array(z.string()).default([]),
  keyInsights: z.array(z.string()).default([]),
  recommendedAction: z.string().optional().default(""),
});

export interface RoleRequirement {
  skill: string;
  category: SkillCategory;
  requiredLevel: number; // 1-5
  weight: number; // 1-3 importance
}

export interface RoleProfile {
  id: string;
  name: string;
  department: string;
  description: string;
  color: string;
  requirements: RoleRequirement[];
}

export type NormalizedSkill = z.infer<typeof NormalizedSkillSchema>;
export type RoleFitScore = z.infer<typeof RoleFitScoreSchema>;
export type GapItem = z.infer<typeof GapItemSchema>;
export type LearningWeek = z.infer<typeof LearningWeekSchema>;

export interface AgentTraceStep {
  step: number;
  key: "extract" | "normalize" | "match" | "gap" | "plan";
  label: string;
  preferredProvider: "gemini" | "groq";
  providerUsed: "gemini" | "groq" | null;
  modelUsed: string | null;
  status: "pending" | "running" | "done" | "fallback" | "error";
  durationMs: number;
  summary?: string;
  fallbackReason?: string;
}

export interface EmployeeProfile {
  id: string;
  name: string;
  title: string;
  department: string;
  email: string;
  avatarSeed: string;
  avatarGradient: [string, string];
  summary: string;
  targetRoleId: string;
  sourceType: "seed" | "pdf" | "csv" | "text";
  skills: NormalizedSkill[];
  roleFits: RoleFitScore[];
  gapAnalysis: z.infer<typeof GapAnalyzerOutputSchema>;
  learningPath: z.infer<typeof LearningPathOutputSchema>;
  agentTrace?: AgentTraceStep[];
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseSchema {
  roles: RoleProfile[];
  employees: EmployeeProfile[];
  updatedAt: string;
}

export interface DashboardPayload {
  totalEmployees: number;
  totalRoles: number;
  totalUniqueSkills: number;
  averageRoleReadiness: number;
  topSkills: Array<{
    name: string;
    category: SkillCategory;
    count: number;
    avgProficiency: number;
  }>;
  biggestGaps: Array<{
    skill: string;
    category: SkillCategory;
    affectedEmployees: number;
    avgGap: number;
    criticalCount: number;
  }>;
  skillsByCategory: Array<{
    category: SkillCategory;
    count: number;
    avgProficiency: number;
    color: string;
  }>;
  heatmap: {
    skills: string[];
    rows: Array<{
      employeeId: string;
      employeeName: string;
      title: string;
      scores: Record<string, number>;
    }>;
  };
  readinessDistribution: Array<{
    name: string;
    readiness: number;
    targetRole: string;
  }>;
}

export type AgentStreamEvent =
  | { type: "step_start"; step: AgentTraceStep }
  | { type: "step_complete"; step: AgentTraceStep }
  | { type: "step_error"; step: AgentTraceStep; error: string }
  | { type: "complete"; employee: EmployeeProfile; trace: AgentTraceStep[] }
  | { type: "error"; message: string; details?: string };
