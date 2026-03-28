import { NextRequest, NextResponse } from "next/server";
import { searchFoods } from "@/lib/foods";

export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const results = searchFoods(q);
  return NextResponse.json(results);
}
