"use client";

import type { Food } from "@/types";

interface Props {
  food: Food;
  onAdd: (food: Food) => void;
}

const CATEGORY_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  indian:   { bg: "bg-orange-500/15 border-orange-500/20", text: "text-orange-300", label: "Indian" },
  american: { bg: "bg-blue-500/15 border-blue-500/20",     text: "text-blue-300",   label: "American" },
  common:   { bg: "bg-slate-700/60 border-slate-600/30",   text: "text-slate-400",  label: "Common" },
};

export default function FoodCard({ food, onAdd }: Props) {
  const cat = CATEGORY_STYLES[food.category] ?? CATEGORY_STYLES.common;

  return (
    <div className="group bg-slate-900 rounded-xl p-4 flex flex-col gap-3 border border-slate-800 hover:border-slate-700 hover:bg-slate-800/70 transition-all duration-150 cursor-pointer">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-slate-100 text-sm leading-snug line-clamp-2">
            {food.name}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {food.servingSize}{food.servingUnit}
          </p>
        </div>
        <span className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded-md border font-medium ${cat.bg} ${cat.text}`}>
          {cat.label}
        </span>
      </div>

      {/* Macros */}
      <div className="grid grid-cols-4 gap-0.5 text-center bg-slate-800/50 rounded-lg p-2">
        <MacroCell value={food.calories} unit="kcal" color="text-amber-400" />
        <MacroCell value={food.protein} unit="P" color="text-sky-400" />
        <MacroCell value={food.carbs} unit="C" color="text-violet-400" />
        <MacroCell value={food.fat} unit="F" color="text-rose-400" />
      </div>

      {/* Add button */}
      <button
        onClick={() => onAdd(food)}
        className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:scale-[0.97] text-white text-xs font-bold tracking-wide transition-all duration-100 shadow-sm shadow-emerald-900/50"
      >
        + Add
      </button>
    </div>
  );
}

function MacroCell({ value, unit, color }: { value: number; unit: string; color: string }) {
  return (
    <div>
      <p className={`text-xs font-bold ${color}`}>{value}</p>
      <p className="text-[9px] text-slate-600 font-medium">{unit}</p>
    </div>
  );
}
