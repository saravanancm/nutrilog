import { NextRequest, NextResponse } from "next/server";
import { analyzeVoice } from "@/lib/gemini";

const ALLOWED_MIME_TYPES = new Set([
  "audio/wav",
  "audio/wave",
  "audio/x-wav",
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/webm",
  "audio/ogg",
  "audio/flac",
  "audio/aac",
]);

const MAX_BYTES = 20 * 1024 * 1024; // 20 MB

/**
 * POST /api/ai/voice
 * Body: multipart/form-data with field "audio" (File)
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

  const file = formData.get("audio");
  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { error: "audio field is required (File)" },
      { status: 400 }
    );
  }

  const mimeType = file.type || "audio/wav";
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    return NextResponse.json(
      { error: `Unsupported audio type: ${mimeType}. Use WAV, MP3, MP4, WebM, OGG, FLAC, or AAC.` },
      { status: 415 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  if (arrayBuffer.byteLength > MAX_BYTES) {
    return NextResponse.json(
      { error: "Audio exceeds 20 MB limit" },
      { status: 413 }
    );
  }

  const base64Data = Buffer.from(arrayBuffer).toString("base64");

  try {
    const result = await analyzeVoice(base64Data, mimeType);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gemini request failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
