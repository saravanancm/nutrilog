"use client";

import { useState, useEffect, useCallback } from "react";
import type { Food, LogEntry, DailyTotals, AIFoodItem, MealCategory } from "@/types";
import MacroSummary from "./MacroSummary";
import FoodSearch from "./FoodSearch";
import FoodLog from "./FoodLog";
import AITextInput from "./AITextInput";
import AIImageInput from "./AIImageInput";
import AIVoiceInput from "./AIVoiceInput";

type AddMode = "quick" | "text" | "photo" | "voice";

const MEALS: { id: MealCategory; label: string; icon: string; timeHint: string }[] = [
  { id: "breakfast", label: "Breakfast", icon: "🌅", timeHint: "6am–11am" },
  { id: "lunch",     label: "Lunch",     icon: "☀️",  timeHint: "11am–3pm" },
  { id: "dinner",    label: "Dinner",    icon: "🌙", timeHint: "5pm–10pm" },
  { id: "snack",     label: "Snack",     icon: "🍎", timeHint: "Any time" },
];

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function computeTotals(entries: LogEntry[]): DailyTotals {
  return entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein: acc.protein + e.protein,
      carbs: acc.carbs + e.carbs,
      fat: acc.fat + e.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

function guessMeal(): MealCategory {
  const h = new Date().getHours();
  if (h >= 6 && h < 11) return "breakfast";
  if (h >= 11 && h < 15) return "lunch";
  if (h >= 17 && h < 22) return "dinner";
  return "snack";
}

export default function CalorieTracker() {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [date] = useState(todayStr());
  const [activeTab, setActiveTab] = useState<"add" | "log">("add");
  const [addMode, setAddMode] = useState<AddMode>("quick");
  const [activeMeal, setActiveMeal] = useState<MealCategory>(guessMeal);

  const loadLog = useCallback(async () => {
    const res = await fetch(`/api/log?date=${date}`);
    const data = await res.json();
    setEntries(data);
  }, [date]);

  useEffect(() => {
    loadLog();
  }, [loadLog]);

  const addToLog = useCallback(
    async (payload: {
      foodId: string;
      foodName: string;
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
    }): Promise<LogEntry | null> => {
      const res = await fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, date, servings: 1, meal: activeMeal }),
      });
      if (!res.ok) return null;
      const entry: LogEntry = await res.json();
      setEntries((prev) => [...prev, entry]);
      return entry;
    },
    [date, activeMeal]
  );

  const handleAddFood = async (food: Food) => {
    await addToLog({
      foodId: food.id,
      foodName: food.name,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
    });
    setActiveTab("log");
  };

  const handleAddAIItems = async (items: AIFoodItem[]) => {
    for (const item of items) {
      await addToLog({
        foodId: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        foodName: item.name,
        calories: item.calories,
        protein: item.protein,
        carbs: item.carbs,
        fat: item.fat,
      });
    }
    setActiveTab("log");
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/log/${id}`, { method: "DELETE" });
    if (res.ok || res.status === 204) {
      setEntries((prev) => prev.filter((e) => e.id !== id));
    }
  };

  const totals = computeTotals(entries);

  const displayDate = new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const addModes: { id: AddMode; label: string; icon: string }[] = [
    { id: "quick", label: "Quick Add", icon: "⚡" },
    { id: "text",  label: "Describe",  icon: "✍️" },
    { id: "photo", label: "Photo",     icon: "📷" },
    { id: "voice", label: "Voice",     icon: "🎙️" },
  ];

  return (
    <div className="min-h-screen bg-slate-950">
      {/* App Header */}
      <header className="sticky top-0 z-10 bg-slate-950/90 backdrop-blur-sm border-b border-slate-800">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-base shadow-lg shadow-emerald-500/30">
              🥗
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-100 leading-none">NutriLog</h1>
              <p className="text-[11px] text-slate-500 mt-0.5">{displayDate}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-500 font-medium">{Math.round(totals.calories)}</span>
            <span className="text-xs text-slate-600">/</span>
            <span className="text-xs text-slate-400">2000 kcal</span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        {/* Daily summary */}
        <MacroSummary totals={totals} />

        {/* Primary tabs */}
        <div className="flex gap-1 bg-slate-900 rounded-xl p-1 border border-slate-800">
          <button
            onClick={() => setActiveTab("add")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "add"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            Add Food
          </button>
          <button
            onClick={() => setActiveTab("log")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "log"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            Today&apos;s Log
            {entries.length > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center w-5 h-5 bg-white/20 rounded-full text-[10px] font-bold">
                {entries.length}
              </span>
            )}
          </button>
        </div>

        {/* Add Food tab */}
        {activeTab === "add" && (
          <div className="space-y-4">
            {/* Meal selector */}
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                Logging for
              </p>
              <div className="grid grid-cols-4 gap-2">
                {MEALS.map((meal) => (
                  <button
                    key={meal.id}
                    onClick={() => setActiveMeal(meal.id)}
                    className={`flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl border text-xs font-medium transition-all ${
                      activeMeal === meal.id
                        ? "bg-emerald-600/20 border-emerald-500 text-emerald-300 shadow-sm shadow-emerald-500/10"
                        : "bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700 hover:text-slate-300"
                    }`}
                  >
                    <span className="text-base">{meal.icon}</span>
                    <span>{meal.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Input mode selector */}
            <div className="flex gap-1 bg-slate-900/60 rounded-xl p-1 border border-slate-800">
              {addModes.map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setAddMode(mode.id)}
                  className={`flex-1 flex flex-col items-center gap-0.5 py-2 rounded-lg text-[11px] font-medium transition-colors ${
                    addMode === mode.id
                      ? "bg-slate-800 text-slate-100 shadow-sm"
                      : "text-slate-600 hover:text-slate-400"
                  }`}
                >
                  <span className="text-sm">{mode.icon}</span>
                  {mode.label}
                </button>
              ))}
            </div>

            {/* Mode content */}
            {addMode === "quick" && <FoodSearch onAdd={handleAddFood} />}

            {addMode === "text" && (
              <AIPanel title="Describe Your Meal" badge="Gemini AI">
                <AITextInput onAdd={handleAddAIItems} />
              </AIPanel>
            )}
            {addMode === "photo" && (
              <AIPanel title="Analyze a Photo" badge="Gemini AI">
                <AIImageInput onAdd={handleAddAIItems} />
              </AIPanel>
            )}
            {addMode === "voice" && (
              <AIPanel title="Record or Upload Audio" badge="Gemini AI">
                <AIVoiceInput onAdd={handleAddAIItems} />
              </AIPanel>
            )}
          </div>
        )}

        {/* Today's Log tab */}
        {activeTab === "log" && (
          <FoodLog entries={entries} onDelete={handleDelete} />
        )}
      </main>
    </div>
  );
}

function AIPanel({
  title,
  badge,
  children,
}: {
  title: string;
  badge: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 p-4">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-base">✨</span>
        <p className="text-sm font-semibold text-slate-200">{title}</p>
        <span className="ml-auto text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-semibold">
          {badge}
        </span>
      </div>
      {children}
    </div>
  );
}
