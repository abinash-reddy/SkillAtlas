import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") ?? "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");

      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "No file uploaded." },
          { status: 400 }
        );
      }

      const fileName = file.name.toLowerCase();
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (fileName.endsWith(".pdf")) {
        const pdfParseModule = await import("pdf-parse");
        const pdfParse =
          (pdfParseModule as unknown as { default?: (b: Buffer) => Promise<{ text: string }> })
            .default ?? (pdfParseModule as unknown as (b: Buffer) => Promise<{ text: string }>);
        const parsed = await pdfParse(buffer);
        const text = (parsed.text ?? "").trim();
        if (!text) {
          return NextResponse.json(
            { error: "Could not extract text from this PDF. Try pasting the text instead." },
            { status: 400 }
          );
        }
        return NextResponse.json({
          sourceType: "pdf",
          fileName: file.name,
          text,
          preview: text.slice(0, 600),
          charCount: text.length,
        });
      }

      if (fileName.endsWith(".csv")) {
        const csvText = buffer.toString("utf-8");
        const parsed = Papa.parse<Record<string, string>>(csvText, {
          header: true,
          skipEmptyLines: true,
        });
        if (!parsed.data || parsed.data.length === 0) {
          return NextResponse.json(
            { error: "CSV file appears empty or improperly formatted." },
            { status: 400 }
          );
        }

        const formattedRows = parsed.data.map((row, idx) => {
          const pairs = Object.entries(row)
            .filter(([, v]) => String(v ?? "").trim().length > 0)
            .map(([k, v]) => `${k}: ${String(v).trim()}`)
            .join(" | ");
          return `Row ${idx + 1}: ${pairs}`;
        });

        const text = formattedRows.join("\n");
        return NextResponse.json({
          sourceType: "csv",
          fileName: file.name,
          rowCount: parsed.data.length,
          columns: parsed.meta.fields ?? [],
          text,
          preview: text.slice(0, 600),
          charCount: text.length,
        });
      }

      // Plain text / markdown fallback
      const text = buffer.toString("utf-8").trim();
      if (!text) {
        return NextResponse.json(
          { error: "Uploaded file is empty." },
          { status: 400 }
        );
      }
      return NextResponse.json({
        sourceType: "text",
        fileName: file.name,
        text,
        preview: text.slice(0, 600),
        charCount: text.length,
      });
    }

    const body = (await req.json()) as { text?: string };
    const text = body.text?.trim() ?? "";
    if (!text) {
      return NextResponse.json(
        { error: "Please paste resume or employee skill text." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      sourceType: "text",
      fileName: "pasted-text.txt",
      text,
      preview: text.slice(0, 600),
      charCount: text.length,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Failed to parse uploaded input: ${err.message}`
            : "Failed to parse uploaded input.",
      },
      { status: 500 }
    );
  }
}
