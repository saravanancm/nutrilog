import { NextRequest, NextResponse } from "next/server";
import { getLog, addEntry } from "@/lib/db";
import type { MealCategory } from "@/types";

const VALID_MEALS: MealCategory[] = ["breakfast", "lunch", "dinner", "snack"];

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date") ?? new Date().toISOString().slice(0, 10);
  const entries = await getLog(date);
  return NextResponse.json(entries);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { date, foodId, foodName, servings, calories, protein, carbs, fat, meal } = body;

  if (!date || !foodId || !foodName || servings == null) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const safeMeal: MealCategory = VALID_MEALS.includes(meal) ? meal : "snack";

  const entry = await addEntry({ date, foodId, foodName, servings, calories, protein, carbs, fat, meal: safeMeal });
  return NextResponse.json(entry, { status: 201 });
}
