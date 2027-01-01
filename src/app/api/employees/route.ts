import { NextRequest, NextResponse } from "next/server";
import { getEmployees } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const search = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";
    const department = req.nextUrl.searchParams.get("department")?.trim() ?? "";
    const roleId = req.nextUrl.searchParams.get("roleId")?.trim() ?? "";

    let employees = getEmployees();

    if (department && department !== "all") {
      employees = employees.filter(
        (e) => e.department.toLowerCase() === department.toLowerCase()
      );
    }

    if (roleId && roleId !== "all") {
      employees = employees.filter((e) => e.targetRoleId === roleId);
    }

    if (search) {
      employees = employees.filter((e) => {
        const inSkills = e.skills.some((s) =>
          s.name.toLowerCase().includes(search)
        );
        return (
          e.name.toLowerCase().includes(search) ||
          e.title.toLowerCase().includes(search) ||
          e.department.toLowerCase().includes(search) ||
          inSkills
        );
      });
    }

    return NextResponse.json({ employees });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load employees." },
      { status: 500 }
    );
  }
}
