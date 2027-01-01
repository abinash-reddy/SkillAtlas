import { NextResponse } from "next/server";
import { buildDashboardPayload } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = buildDashboardPayload();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to compute dashboard metrics.",
      },
      { status: 500 }
    );
  }
}
