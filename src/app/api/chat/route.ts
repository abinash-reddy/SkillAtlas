import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateStructuredJSON } from "@/lib/ai/provider";
import { getEmployees, getRoles } from "@/lib/store";
import { ChatResponseSchema } from "@/lib/types";

export const dynamic = "force-dynamic";

const ChatRequestSchema = z.object({
  question: z.string().min(2).max(1000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      })
    )
    .optional()
    .default([]),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const { question, history } = ChatRequestSchema.parse(json);

    const employees = getEmployees();
    const roles = getRoles();

    const compactEmployees = employees.map((e) => ({
      name: e.name,
      title: e.title,
      department: e.department,
      targetRole: e.gapAnalysis?.targetRoleName,
      readiness: e.gapAnalysis?.overallReadiness,
      skills: e.skills.map((s) => `${s.name} (${s.proficiency}/5, ${s.category})`),
      topGaps: (e.gapAnalysis?.gaps ?? [])
        .slice(0, 4)
        .map((g) => `${g.skill} [${g.priority}]`),
    }));

    const compactRoles = roles.map((r) => ({
      name: r.name,
      department: r.department,
      requirements: r.requirements.map(
        (req) => `${req.skill} (Lv.${req.requiredLevel})`
      ),
    }));

    const recentHistory = history
      .slice(-6)
      .map((m) => `${m.role === "user" ? "User" : "SkillAtlas"}: ${m.content}`)
      .join("\n");

    const aiResult = await generateStructuredJSON({
      preferredProvider: "gemini",
      systemPrompt:
        "You are Ask SkillAtlas, an expert HR and engineering workforce intelligence assistant. Answer strictly from the provided employee skill inventory and role profiles. Cite exact employee names, proficiency levels (x/5), readiness percentages, and concrete gaps. Never invent employees or skills that are not in the data.",
      userPrompt: `Employee Data (${employees.length} employees):\n${JSON.stringify(
        compactEmployees,
        null,
        2
      )}\n\nRole Benchmarks (${roles.length} roles):\n${JSON.stringify(
        compactRoles,
        null,
        2
      )}\n\nRecent conversation:\n${recentHistory || "(none)"}\n\nQuestion: ${question}\n\nRespond with STRICT JSON:\n{\n  "answer": "Clear, structured answer referencing real employee names and proficiency levels",\n  "highlightedEmployees": ["Exact Employee Name 1", "Exact Employee Name 2"],\n  "keyInsights": ["Short insight 1", "Short insight 2", "Short insight 3"],\n  "recommendedAction": "1 crisp next step for the HR manager or team lead"\n}`,
      schema: ChatResponseSchema,
    });

    const employeeMap = new Map(
      employees.map((e) => [e.name.toLowerCase(), { id: e.id, name: e.name, title: e.title }])
    );

    const matchedEmployees = aiResult.data.highlightedEmployees
      .map((name) => employeeMap.get(name.toLowerCase()))
      .filter(Boolean);

    return NextResponse.json({
      ...aiResult.data,
      matchedEmployees,
      providerUsed: aiResult.providerUsed,
      modelUsed: aiResult.modelUsed,
      didFallback: aiResult.didFallback,
      durationMs: aiResult.durationMs,
    });
  } catch (err) {
    const details = err instanceof Error ? err.message : "Unknown AI error.";
    return NextResponse.json(
      {
        error:
          "Ask SkillAtlas couldn't reach Gemini or Groq right now. Add valid GEMINI_API_KEY and/or GROQ_API_KEY values in .env.local and try again.",
        details,
      },
      { status: 503 }
    );
  }
}
