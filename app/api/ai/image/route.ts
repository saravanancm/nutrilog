import { NextRequest, NextResponse } from "next/server";
import { analyzeImage } from "@/lib/gemini";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * POST /api/ai/image
 * Body: multipart/form-data with field "image" (File)
 * Returns: AIAnalysisResult
 */
export async function POST(req: NextRequest) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data" },
      { status: 400 }
    );
  }

  const file = formData.get("image");
  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { error: "image field is required (File)" },
      { status: 400 }
    );
  }

  const mimeType = file.type || "image/jpeg";
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    return NextResponse.json(
      { error: `Unsupported image type: ${mimeType}. Use JPEG, PNG, WebP, HEIC, or HEIF.` },
      { status: 415 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  if (arrayBuffer.byteLength > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image exceeds 10 MB limit" },
      { status: 413 }
    );
  }

  const base64Data = Buffer.from(arrayBuffer).toString("base64");

  try {
    const result = await analyzeImage(base64Data, mimeType);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gemini request failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
