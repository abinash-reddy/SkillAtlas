import { NextRequest } from "next/server";
import { z } from "zod";
import { runSkillMappingAgent } from "@/lib/ai/agent";
import { getRoles, upsertEmployee } from "@/lib/store";
import type { AgentStreamEvent } from "@/lib/types";

export const dynamic = "force-dynamic";

const AnalyzeRequestSchema = z.object({
  rawText: z.string().min(20, "Please provide at least 20 characters of employee data."),
  sourceType: z.enum(["pdf", "csv", "text"]).default("text"),
  targetRoleId: z.string().min(1),
  overrideName: z.string().optional(),
  overrideTitle: z.string().optional(),
  overrideDepartment: z.string().optional(),
});

export async function POST(req: NextRequest) {
  let body: z.infer<typeof AnalyzeRequestSchema>;
  try {
    const json = await req.json();
    body = AnalyzeRequestSchema.parse(json);
  } catch (err) {
    return new Response(
      JSON.stringify({
        error:
          err instanceof z.ZodError
            ? err.issues.map((i) => i.message).join("; ")
            : "Invalid analysis request.",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const roles = getRoles();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: AgentStreamEvent) => {
        const chunk = `data: ${JSON.stringify(event)}\n\n`;
        controller.enqueue(encoder.encode(chunk));
      };

      try {
        const { employee, trace } = await runSkillMappingAgent({
          rawText: body.rawText,
          sourceType: body.sourceType,
          targetRoleId: body.targetRoleId,
          roles,
          overrideName: body.overrideName,
          overrideTitle: body.overrideTitle,
          overrideDepartment: body.overrideDepartment,
          emit: send,
        });

        upsertEmployee(employee);
        send({ type: "complete", employee, trace });
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Both AI providers failed to complete the analysis.";
        send({
          type: "error",
          message:
            "SkillAtlas could not complete the AI analysis right now. Please check your GEMINI_API_KEY and GROQ_API_KEY in .env.local and try again.",
          details: message,
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
