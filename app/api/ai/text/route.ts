import { NextRequest, NextResponse } from "next/server";
import { analyzeText } from "@/lib/gemini";

/**
 * POST /api/ai/text
 * Body: { description: string }
 * Returns: AIAnalysisResult
 */
export async function POST(req: NextRequest) {
  let body: { description?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const description = body.description?.trim();
  if (!description) {
    return NextResponse.json(
      { error: "description is required" },
      { status: 400 }
    );
  }

  try {
    const result = await analyzeText(description);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gemini request failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
