import { GoogleGenerativeAI, Part } from "@google/generative-ai";
import type { AIAnalysisResult } from "@/types";

const MODEL = "gemini-2.5-flash-lite";

let client: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
    client = new GoogleGenerativeAI(apiKey);
  }
  return client;
}

const SYSTEM_PROMPT = `You are a nutrition analysis assistant. Given a description, image, or audio of food, identify each food item and estimate its nutritional content.

Return ONLY a valid JSON object — no markdown, no code fences, no explanation — with this exact structure:
{
  "items": [
    {
      "name": "food name",
      "servingSize": "e.g. 150g or 1 cup",
      "calories": 250,
      "protein": 30,
      "carbs": 15,
      "fat": 8,
      "confidence": "high"
    }
  ],
  "totalCalories": 250,
  "totalProtein": 30,
  "totalCarbs": 15,
  "totalFat": 8,
  "notes": "brief note about estimation quality or assumptions"
}

Rules:
- calories are in kcal, macros in grams
- values are per serving as described/shown (not per 100g)
- confidence is "high" when the food is clearly identifiable, "medium" when partially visible or ambiguous, "low" when guessing
- include ALL visible/mentioned food items as separate entries in items[]
- totalCalories/Protein/Carbs/Fat must equal the sum of all items
- if nothing identifiable is found, return items: [] with all totals at 0`;

function extractJson(text: string): string {
  // Strip markdown code fences if Gemini wraps the response
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) return fenceMatch[1].trim();
  // Find the first { … } block
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end !== -1) return text.slice(start, end + 1);
  return text.trim();
}

export async function analyzeText(description: string): Promise<AIAnalysisResult> {
  const model = getClient().getGenerativeModel({ model: MODEL });
  const prompt = `${SYSTEM_PROMPT}\n\nAnalyze this food description:\n"${description}"`;
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  return JSON.parse(extractJson(text)) as AIAnalysisResult;
}

export async function analyzeImage(
  base64Data: string,
  mimeType: string
): Promise<AIAnalysisResult> {
  const model = getClient().getGenerativeModel({ model: MODEL });
  const imagePart: Part = { inlineData: { data: base64Data, mimeType } };
  const textPart: Part = {
    text: `${SYSTEM_PROMPT}\n\nAnalyze all the food items visible in this image and estimate the nutrition for the full meal shown.`,
  };
  const result = await model.generateContent([textPart, imagePart]);
  const text = result.response.text();
  return JSON.parse(extractJson(text)) as AIAnalysisResult;
}

export async function analyzeVoice(
  base64Data: string,
  mimeType: string
): Promise<AIAnalysisResult> {
  const model = getClient().getGenerativeModel({ model: MODEL });
  const audioPart: Part = { inlineData: { data: base64Data, mimeType } };
  const textPart: Part = {
    text: `${SYSTEM_PROMPT}\n\nListen to the audio. The speaker is describing food they ate or want to log. Identify all the food items mentioned and estimate their nutrition.`,
  };
  const result = await model.generateContent([textPart, audioPart]);
  const text = result.response.text();
  return JSON.parse(extractJson(text)) as AIAnalysisResult;
}
