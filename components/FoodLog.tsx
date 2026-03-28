"use client";

import type { LogEntry, MealCategory } from "@/types";

interface Props {
  entries: LogEntry[];
  onDelete: (id: number) => void;
}

const MEAL_ORDER: MealCategory[] = ["breakfast", "lunch", "dinner", "snack"];

const MEAL_META: Record<MealCategory, { label: string; icon: string; color: string; bg: string }> = {
  breakfast: { label: "Breakfast", icon: "🌅", color: "text-amber-400",   bg: "bg-amber-500/10 border-amber-500/20" },
  lunch:     { label: "Lunch",     icon: "☀️",  color: "text-sky-400",    bg: "bg-sky-500/10 border-sky-500/20" },
  dinner:    { label: "Dinner",    icon: "🌙",  color: "text-violet-400", bg: "bg-violet-500/10 border-violet-500/20" },
  snack:     { label: "Snack",     icon: "🍎",  color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
};

export default function FoodLog({ entries, onDelete }: Props) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center text-3xl mb-4 border border-slate-700">
          🍽️
        </div>
        <p className="text-slate-300 font-medium mb-1">Nothing logged yet</p>
        <p className="text-slate-500 text-sm">Switch to Add Food to log your first meal</p>
      </div>
    );
  }

  // Group entries by meal
  const grouped = MEAL_ORDER.reduce<Record<MealCategory, LogEntry[]>>(
    (acc, meal) => {
      acc[meal] = entries.filter((e) => (e.meal ?? "snack") === meal);
      return acc;
    },
    { breakfast: [], lunch: [], dinner: [], snack: [] }
  );

  const totalCalories = entries.reduce((s, e) => s + e.calories, 0);

  return (
    <div className="space-y-5">
      {/* Daily total row */}
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
          {entries.length} item{entries.length !== 1 ? "s" : ""} today
        </p>
        <p className="text-sm font-bold text-slate-300">
          {Math.round(totalCalories)} <span className="text-slate-500 font-normal text-xs">kcal total</span>
        </p>
      </div>

      {MEAL_ORDER.map((meal) => {
        const mealEntries = grouped[meal];
        if (mealEntries.length === 0) return null;
        const meta = MEAL_META[meal];
        const mealCalories = mealEntries.reduce((s, e) => s + e.calories, 0);

        return (
          <div key={meal}>
            {/* Meal section header */}
            <div className={`flex items-center justify-between px-3 py-2 rounded-t-xl border ${meta.bg} mb-0`}>
              <div className="flex items-center gap-2">
                <span className="text-sm">{meta.icon}</span>
                <span className={`text-xs font-semibold uppercase tracking-wider ${meta.color}`}>
                  {meta.label}
                </span>
              </div>
              <span className="text-xs text-slate-400 font-medium">
                {Math.round(mealCalories)} kcal
              </span>
            </div>

            {/* Entries */}
            <div className="rounded-b-xl overflow-hidden border border-t-0 border-slate-800 divide-y divide-slate-800/80">
              {mealEntries.map((entry) => (
                <FoodEntryRow key={entry.id} entry={entry} onDelete={onDelete} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function FoodEntryRow({ entry, onDelete }: { entry: LogEntry; onDelete: (id: number) => void }) {
  return (
    <div className="flex items-center gap-3 bg-slate-900 px-4 py-3 group hover:bg-slate-800/60 transition-colors">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-100 truncate">{entry.foodName}</p>
        <p className="text-xs text-slate-500 mt-0.5">
          {entry.servings} serving{entry.servings !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Macros — hidden on very small screens */}
      <div className="hidden sm:flex items-center gap-3 text-xs shrink-0">
        <span className="text-sky-400 font-medium">{Math.round(entry.protein)}g<span className="text-slate-600 font-normal"> P</span></span>
        <span className="text-violet-400 font-medium">{Math.round(entry.carbs)}g<span className="text-slate-600 font-normal"> C</span></span>
        <span className="text-rose-400 font-medium">{Math.round(entry.fat)}g<span className="text-slate-600 font-normal"> F</span></span>
      </div>

      <div className="shrink-0 text-right min-w-[48px]">
        <p className="text-amber-400 font-bold text-sm">{Math.round(entry.calories)}</p>
        <p className="text-slate-600 text-[10px]">kcal</p>
      </div>

      <button
        onClick={() => onDelete(entry.id)}
        className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-slate-700 hover:text-rose-400 hover:bg-rose-500/10 transition-all opacity-0 group-hover:opacity-100"
        title="Remove"
        aria-label="Remove entry"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14H6L5 6" />
          <path d="M10 11v6M14 11v6" />
          <path d="M9 6V4h6v2" />
        </svg>
      </button>
    </div>
  );
}
