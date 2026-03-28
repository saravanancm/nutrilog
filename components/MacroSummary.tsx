"use client";

import type { DailyTotals } from "@/types";

interface Props {
  totals: DailyTotals;
  goal?: number;
}

// Typical daily macro targets (used for individual macro progress bars)
const MACRO_GOALS = { protein: 150, carbs: 250, fat: 65 };

function calorieBarColor(pct: number): string {
  if (pct >= 110) return "bg-rose-500";
  if (pct >= 95)  return "bg-orange-500";
  if (pct >= 75)  return "bg-amber-400";
  return "bg-emerald-500";
}

function calorieTextColor(pct: number, over: boolean): string {
  if (over)       return "text-rose-400";
  if (pct >= 95)  return "text-orange-400";
  if (pct >= 75)  return "text-amber-400";
  return "text-emerald-400";
}

export default function MacroSummary({ totals, goal = 2000 }: Props) {
  const pct = Math.min((totals.calories / goal) * 100, 110);
  const displayPct = Math.min(pct, 100);
  const over = totals.calories > goal;
  const remaining = goal - totals.calories;

  return (
    <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 space-y-4">
      {/* Calorie headline */}
      <div>
        <div className="flex items-end justify-between mb-2">
          <div className="flex items-baseline gap-1.5">
            <span className={`text-4xl font-bold tabular-nums ${calorieTextColor(pct, over)}`}>
              {Math.round(totals.calories)}
            </span>
            <span className="text-slate-500 text-sm">/ {goal} kcal</span>
          </div>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
            over
              ? "bg-rose-500/15 text-rose-400 border border-rose-500/20"
              : "bg-slate-800 text-slate-400 border border-slate-700"
          }`}>
            {over
              ? `+${Math.round(Math.abs(remaining))} over`
              : `${Math.round(remaining)} left`}
          </span>
        </div>

        {/* Calorie progress bar */}
        <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out ${calorieBarColor(pct)}`}
            style={{ width: `${displayPct}%` }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-slate-600">0</span>
          <span className="text-[10px] text-slate-600">{Math.round(pct)}%</span>
        </div>
      </div>

      {/* Macro grid */}
      <div className="grid grid-cols-3 gap-3">
        <MacroCard
          label="Protein"
          value={Math.round(totals.protein)}
          goal={MACRO_GOALS.protein}
          color="sky"
        />
        <MacroCard
          label="Carbs"
          value={Math.round(totals.carbs)}
          goal={MACRO_GOALS.carbs}
          color="violet"
        />
        <MacroCard
          label="Fat"
          value={Math.round(totals.fat)}
          goal={MACRO_GOALS.fat}
          color="rose"
        />
      </div>
    </div>
  );
}

function MacroCard({
  label,
  value,
  goal,
  color,
}: {
  label: string;
  value: number;
  goal: number;
  color: "sky" | "violet" | "rose";
}) {
  const pct = Math.min((value / goal) * 100, 100);

  const styles = {
    sky:    { text: "text-sky-400",    bar: "bg-sky-500",    bg: "bg-sky-500/10",    border: "border-sky-500/20" },
    violet: { text: "text-violet-400", bar: "bg-violet-500", bg: "bg-violet-500/10", border: "border-violet-500/20" },
    rose:   { text: "text-rose-400",   bar: "bg-rose-500",   bg: "bg-rose-500/10",   border: "border-rose-500/20" },
  }[color];

  return (
    <div className={`rounded-xl p-3 border ${styles.bg} ${styles.border}`}>
      <p className={`text-xl font-bold tabular-nums ${styles.text}`}>{value}g</p>
      <p className="text-slate-500 text-xs mt-0.5 mb-2">{label}</p>
      <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${styles.bar}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-[10px] text-slate-600 mt-1 text-right">/ {goal}g</p>
    </div>
  );
}
