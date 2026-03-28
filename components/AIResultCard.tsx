"use client";

import type { AIFoodItem } from "@/types";

interface Props {
  item: AIFoodItem;
  checked: boolean;
  onToggle: () => void;
}

const CONFIDENCE: Record<AIFoodItem["confidence"], { bg: string; text: string; dot: string }> = {
  high:   { bg: "bg-emerald-500/10 border-emerald-500/20", text: "text-emerald-400", dot: "bg-emerald-400" },
  medium: { bg: "bg-amber-500/10 border-amber-500/20",     text: "text-amber-400",   dot: "bg-amber-400" },
  low:    { bg: "bg-slate-700/40 border-slate-600/30",     text: "text-slate-500",   dot: "bg-slate-500" },
};

export default function AIResultCard({ item, checked, onToggle }: Props) {
  const conf = CONFIDENCE[item.confidence];

  return (
    <button
      onClick={onToggle}
      className={`w-full text-left rounded-xl border p-4 transition-all duration-150 ${
        checked
          ? "border-emerald-600/50 bg-emerald-500/8 shadow-sm shadow-emerald-900/30"
          : "border-slate-800 bg-slate-900/60 opacity-55"
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Custom checkbox */}
        <span
          className={`mt-0.5 shrink-0 w-5 h-5 rounded-md flex items-center justify-center border-2 transition-all ${
            checked
              ? "bg-emerald-500 border-emerald-500 shadow-sm shadow-emerald-500/30"
              : "border-slate-700 bg-transparent"
          }`}
        >
          {checked && (
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>

        <div className="flex-1 min-w-0">
          {/* Name + confidence */}
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <p className="font-semibold text-sm text-slate-100 truncate">{item.name}</p>
            <span className={`shrink-0 flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${conf.bg} ${conf.text}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${conf.dot}`} />
              {item.confidence}
            </span>
          </div>

          <p className="text-xs text-slate-500 mb-2.5">{item.servingSize}</p>

          {/* Macro row */}
          <div className="grid grid-cols-4 gap-1 text-center bg-slate-800/50 rounded-lg px-2 py-1.5">
            <div>
              <p className="text-xs font-bold text-amber-400">{Math.round(item.calories)}</p>
              <p className="text-[9px] text-slate-600">kcal</p>
            </div>
            <div>
              <p className="text-xs font-bold text-sky-400">{Math.round(item.protein)}g</p>
              <p className="text-[9px] text-slate-600">protein</p>
            </div>
            <div>
              <p className="text-xs font-bold text-violet-400">{Math.round(item.carbs)}g</p>
              <p className="text-[9px] text-slate-600">carbs</p>
            </div>
            <div>
              <p className="text-xs font-bold text-rose-400">{Math.round(item.fat)}g</p>
              <p className="text-[9px] text-slate-600">fat</p>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
