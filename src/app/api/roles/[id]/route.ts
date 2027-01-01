import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { deleteRole, getRoleById, upsertRole } from "@/lib/store";
import { SkillCategorySchema } from "@/lib/types";

export const dynamic = "force-dynamic";

const RoleUpdateSchema = z.object({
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

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const role = getRoleById(id);
  if (!role) {
    return NextResponse.json({ error: "Role not found." }, { status: 404 });
  }
  return NextResponse.json({ role });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = RoleUpdateSchema.parse(body);
    const updated = upsertRole({ id, ...parsed });
    return NextResponse.json({ role: updated });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof z.ZodError
            ? err.issues.map((i) => i.message).join("; ")
            : err instanceof Error
              ? err.message
              : "Failed to update role.",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const ok = deleteRole(id);
  if (!ok) {
    return NextResponse.json({ error: "Role not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
