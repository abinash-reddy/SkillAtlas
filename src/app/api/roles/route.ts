import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getRoles, upsertRole } from "@/lib/store";
import { SkillCategorySchema } from "@/lib/types";

export const dynamic = "force-dynamic";

const RolePayloadSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(80),
  department: z.string().min(2).max(60),
  description: z.string().min(5).max(400),
  color: z.string().min(4).max(20).default("#7C5CFF"),
  requirements: z
    .array(
      z.object({
        skill: z.string().min(1).max(60),
        category: SkillCategorySchema,
        requiredLevel: z.number().int().min(1).max(5),
        weight: z.number().int().min(1).max(3).default(2),
      })
    )
    .min(1),
});

export async function GET() {
  try {
    return NextResponse.json({ roles: getRoles() });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load roles." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RolePayloadSchema.parse(body);
    const id =
      parsed.id?.trim() ||
      parsed.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    const role = upsertRole({ ...parsed, id });
    return NextResponse.json({ role }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof z.ZodError
            ? err.issues.map((i) => i.message).join("; ")
            : err instanceof Error
              ? err.message
              : "Invalid role payload.",
      },
      { status: 400 }
    );
  }
}
