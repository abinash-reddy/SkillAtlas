import {
  ExtractorOutputSchema,
  GapAnalyzerOutputSchema,
  LearningPathOutputSchema,
  NormalizerOutputSchema,
  RoleMatcherOutputSchema,
  SKILL_CATEGORIES,
  type AgentStreamEvent,
  type AgentTraceStep,
  type EmployeeProfile,
  type RoleProfile,
} from "../types";
import { generateStructuredJSON } from "./provider";

const AVATAR_GRADIENTS: Array<[string, string]> = [
  ["#7C5CFF", "#2DD4BF"],
  ["#2DD4BF", "#38BDF8"],
  ["#A78BFA", "#F472B6"],
  ["#6366F1", "#7C5CFF"],
  ["#38BDF8", "#2DD4BF"],
  ["#FBBF24", "#7C5CFF"],
];

function slugifyId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 28);
  return `emp-${base || "member"}-${Date.now().toString(36).slice(-4)}`;
}

export interface RunAgentInput {
  rawText: string;
  sourceType: "pdf" | "csv" | "text";
  targetRoleId: string;
  roles: RoleProfile[];
  overrideName?: string;
  overrideTitle?: string;
  overrideDepartment?: string;
  emit: (event: AgentStreamEvent) => void;
}

export async function runSkillMappingAgent(
  input: RunAgentInput
): Promise<{ employee: EmployeeProfile; trace: AgentTraceStep[] }> {
  const { rawText, sourceType, targetRoleId, roles, emit } = input;
  const targetRole =
    roles.find((r) => r.id === targetRoleId) ?? roles[0];

  const trace: AgentTraceStep[] = [
    {
      step: 1,
      key: "extract",
      label: "Skill Extractor",
      preferredProvider: "gemini",
      providerUsed: null,
      modelUsed: null,
      status: "pending",
      durationMs: 0,
    },
    {
      step: 2,
      key: "normalize",
      label: "Skill Normalizer",
      preferredProvider: "gemini",
      providerUsed: null,
      modelUsed: null,
      status: "pending",
      durationMs: 0,
    },
    {
      step: 3,
      key: "match",
      label: "Role Matcher",
      preferredProvider: "groq",
      providerUsed: null,
      modelUsed: null,
      status: "pending",
      durationMs: 0,
    },
    {
      step: 4,
      key: "gap",
      label: "Gap Analyzer",
      preferredProvider: "groq",
      providerUsed: null,
      modelUsed: null,
      status: "pending",
      durationMs: 0,
    },
    {
      step: 5,
      key: "plan",
      label: "Learning Path Planner",
      preferredProvider: "gemini",
      providerUsed: null,
      modelUsed: null,
      status: "pending",
      durationMs: 0,
    },
  ];

  const updateStep = (
    idx: number,
    patch: Partial<AgentTraceStep>,
    eventType: "step_start" | "step_complete" | "step_error",
    error?: string
  ) => {
    trace[idx] = { ...trace[idx], ...patch };
    if (eventType === "step_error") {
      emit({ type: "step_error", step: trace[idx], error: error ?? "Step failed" });
    } else if (eventType === "step_start") {
      emit({ type: "step_start", step: trace[idx] });
    } else {
      emit({ type: "step_complete", step: trace[idx] });
    }
  };

  // STEP 1: Skill Extractor (Gemini)
  updateStep(0, { status: "running" }, "step_start");
  const extractResult = await generateStructuredJSON({
    preferredProvider: "gemini",
    systemPrompt:
      "You are SkillAtlas Step 1 (Skill Extractor). Extract every concrete technical, tool, cloud, data, AI/ML, domain, and soft skill from the provided employee resume, CSV, or profile text. Include a short verbatim evidence quote for every skill.",
    userPrompt: `Source text (${sourceType}):\n"""\n${rawText.slice(0, 12000)}\n"""\n\nReturn JSON strictly matching:\n{\n  "candidateName": "Full Name",\n  "title": "Current Job Title",\n  "department": "Department",\n  "summary": "2-sentence concise professional summary",\n  "rawSkills": [{ "name": "Skill Name", "evidence": "short quote from source text", "context": "where/how used" }]\n}`,
    schema: ExtractorOutputSchema,
  }).catch((err) => {
    const msg = err instanceof Error ? err.message : "Skill extraction failed.";
    updateStep(0, { status: "error" }, "step_error", msg);
    throw err;
  });

  const extracted = extractResult.data;
  const candidateName = input.overrideName?.trim() || extracted.candidateName;
  const candidateTitle = input.overrideTitle?.trim() || extracted.title || "Team Member";
  const candidateDepartment =
    input.overrideDepartment?.trim() || extracted.department || "Engineering";

  updateStep(
    0,
    {
      status: extractResult.didFallback ? "fallback" : "done",
      providerUsed: extractResult.providerUsed,
      modelUsed: extractResult.modelUsed,
      durationMs: extractResult.durationMs,
      fallbackReason: extractResult.fallbackReason,
      summary: `Extracted ${extracted.rawSkills.length} raw skills with evidence quotes for ${candidateName}.`,
    },
    "step_complete"
  );

  // STEP 2: Skill Normalizer (Gemini)
  updateStep(1, { status: "running" }, "step_start");
  const normalizeResult = await generateStructuredJSON({
    preferredProvider: "gemini",
    systemPrompt: `You are SkillAtlas Step 2 (Skill Normalizer). Deduplicate and merge synonymous skills, map each skill to a clean taxonomy using ONLY these exact categories: ${SKILL_CATEGORIES.join(", ")}. Align canonical names to industry standards (e.g., "React.js"/"ReactJS" -> "React", "K8s" -> "Kubernetes", "Postgres" -> "PostgreSQL", "TailwindCSS" -> "CSS & Tailwind"). Assign realistic proficiency from 1 (beginner) to 5 (expert) based on evidence depth.`,
    userPrompt: `Raw extracted skills for ${candidateName}:\n${JSON.stringify(extracted.rawSkills, null, 2)}\n\nCanonical role skill terms to prefer when equivalent:\n${JSON.stringify(
      Array.from(new Set(roles.flatMap((r) => r.requirements.map((q) => q.skill))))
    )}\n\nReturn JSON strictly matching:\n{\n  "skills": [{ "name": "Canonical Skill", "category": "One of the 7 allowed categories", "proficiency": 1-5 integer, "evidence": "concise evidence quote" }]\n}`,
    schema: NormalizerOutputSchema,
  }).catch((err) => {
    const msg = err instanceof Error ? err.message : "Skill normalization failed.";
    updateStep(1, { status: "error" }, "step_error", msg);
    throw err;
  });

  const normalizedSkills = normalizeResult.data.skills;
  updateStep(
    1,
    {
      status: normalizeResult.didFallback ? "fallback" : "done",
      providerUsed: normalizeResult.providerUsed,
      modelUsed: normalizeResult.modelUsed,
      durationMs: normalizeResult.durationMs,
      fallbackReason: normalizeResult.fallbackReason,
      summary: `Normalized into ${normalizedSkills.length} unique taxonomy skills across categories.`,
    },
    "step_complete"
  );

  // STEP 3: Role Matcher (Groq)
  updateStep(2, { status: "running" }, "step_start");
  const matchResult = await generateStructuredJSON({
    preferredProvider: "groq",
    systemPrompt:
      "You are SkillAtlas Step 3 (Role Matcher). Score how well the employee's normalized skills fit EVERY provided role profile on a 0-100 scale, considering required proficiency levels and requirement weights.",
    userPrompt: `Employee: ${candidateName} (${candidateTitle})\nSkills:\n${JSON.stringify(
      normalizedSkills,
      null,
      2
    )}\n\nRoles to score:\n${JSON.stringify(roles, null, 2)}\n\nReturn JSON strictly matching:\n{\n  "roleFits": [{ "roleId": "exact role id", "roleName": "exact role name", "score": 0-100 number, "rationale": "1-sentence rationale", "matchedSkills": ["Skill A", "Skill B"] }]\n}`,
    schema: RoleMatcherOutputSchema,
  }).catch((err) => {
    const msg = err instanceof Error ? err.message : "Role matching failed.";
    updateStep(2, { status: "error" }, "step_error", msg);
    throw err;
  });

  const roleFits = [...matchResult.data.roleFits].sort((a, b) => b.score - a.score);
  updateStep(
    2,
    {
      status: matchResult.didFallback ? "fallback" : "done",
      providerUsed: matchResult.providerUsed,
      modelUsed: matchResult.modelUsed,
      durationMs: matchResult.durationMs,
      fallbackReason: matchResult.fallbackReason,
      summary: `Top match: ${roleFits[0]?.roleName ?? targetRole.name} (${Math.round(roleFits[0]?.score ?? 0)}% fit).`,
    },
    "step_complete"
  );

  // STEP 4: Gap Analyzer (Groq)
  updateStep(3, { status: "running" }, "step_start");
  const gapResult = await generateStructuredJSON({
    preferredProvider: "groq",
    systemPrompt: `You are SkillAtlas Step 4 (Gap Analyzer). Compare the employee's normalized skills against the chosen target role requirements. List EVERY missing or weak skill (where currentLevel < requiredLevel), ranked by priority (Critical, High, Medium, Low). Use ONLY these exact categories: ${SKILL_CATEGORIES.join(", ")}.`,
    userPrompt: `Employee: ${candidateName}\nCurrent skills:\n${JSON.stringify(
      normalizedSkills,
      null,
      2
    )}\n\nTarget Role:\n${JSON.stringify(targetRole, null, 2)}\n\nReturn JSON strictly matching:\n{\n  "targetRoleId": "${targetRole.id}",\n  "targetRoleName": "${targetRole.name}",\n  "overallReadiness": 0-100 number,\n  "summary": "2-sentence readiness summary",\n  "gaps": [{ "skill": "Skill Name", "category": "Allowed category", "requiredLevel": 1-5, "currentLevel": 0-5, "gap": 1-5, "priority": "Critical|High|Medium|Low", "reason": "concise explanation" }]\n}`,
    schema: GapAnalyzerOutputSchema,
  }).catch((err) => {
    const msg = err instanceof Error ? err.message : "Gap analysis failed.";
    updateStep(3, { status: "error" }, "step_error", msg);
    throw err;
  });

  const gapAnalysis = gapResult.data;
  updateStep(
    3,
    {
      status: gapResult.didFallback ? "fallback" : "done",
      providerUsed: gapResult.providerUsed,
      modelUsed: gapResult.modelUsed,
      durationMs: gapResult.durationMs,
      fallbackReason: gapResult.fallbackReason,
      summary: `Readiness ${Math.round(gapAnalysis.overallReadiness)}% — identified ${gapAnalysis.gaps.length} gap${gapAnalysis.gaps.length === 1 ? "" : "s"} for ${targetRole.name}.`,
    },
    "step_complete"
  );

  // STEP 5: Learning Path Planner (Gemini)
  updateStep(4, { status: "running" }, "step_start");
  const planResult = await generateStructuredJSON({
    preferredProvider: "gemini",
    systemPrompt:
      "You are SkillAtlas Step 5 (Learning Path Planner). Create a practical, concrete week-by-week upskilling roadmap (4 to 8 weeks) tailored specifically to the employee's highest-priority gaps for their target role. Include concrete topics, a hands-on practice project, and a measurable milestone every week.",
    userPrompt: `Employee: ${candidateName} (${candidateTitle})\nTarget Role: ${targetRole.name}\nGap Analysis:\n${JSON.stringify(
      gapAnalysis,
      null,
      2
    )}\n\nReturn JSON strictly matching:\n{\n  "durationWeeks": 4-8 integer,\n  "objective": "1-2 sentence roadmap goal",\n  "weeks": [{ "week": 1, "title": "Week Title", "focusSkills": ["Skill"], "topics": ["Topic 1", "Topic 2"], "practiceProject": "Concrete hands-on project", "milestone": "Measurable deliverable", "estimatedHours": 4-12 }]\n}`,
    schema: LearningPathOutputSchema,
  }).catch((err) => {
    const msg = err instanceof Error ? err.message : "Learning path planning failed.";
    updateStep(4, { status: "error" }, "step_error", msg);
    throw err;
  });

  const learningPath = planResult.data;
  updateStep(
    4,
    {
      status: planResult.didFallback ? "fallback" : "done",
      providerUsed: planResult.providerUsed,
      modelUsed: planResult.modelUsed,
      durationMs: planResult.durationMs,
      fallbackReason: planResult.fallbackReason,
      summary: `Built a ${learningPath.durationWeeks}-week upskilling plan with ${learningPath.weeks.length} milestones.`,
    },
    "step_complete"
  );

  const id = slugifyId(candidateName);
  const gradient = AVATAR_GRADIENTS[Math.floor(Math.random() * AVATAR_GRADIENTS.length)];
  const now = new Date().toISOString();
  const safeEmail = `${candidateName.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@skillatlas.io`;

  const employee: EmployeeProfile = {
    id,
    name: candidateName,
    title: candidateTitle,
    department: candidateDepartment,
    email: safeEmail,
    avatarSeed: id,
    avatarGradient: gradient,
    summary: extracted.summary,
    targetRoleId: targetRole.id,
    sourceType,
    skills: normalizedSkills,
    roleFits,
    gapAnalysis,
    learningPath,
    agentTrace: trace,
    createdAt: now,
    updatedAt: now,
  };

  return { employee, trace };
}
