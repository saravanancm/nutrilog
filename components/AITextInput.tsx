"use client";

import { useState } from "react";
import type { AIAnalysisResult, AIFoodItem } from "@/types";
import AIResultCard from "./AIResultCard";

interface Props {
  onAdd: (items: AIFoodItem[]) => Promise<void>;
}

export default function AITextInput({ onAdd }: Props) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [selected, setSelected] = useState<boolean[]>([]);
  const [adding, setAdding] = useState(false);

  const analyze = async () => {
    if (!description.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/ai/text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: description.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "AI request failed");
      if (!data.items?.length) {
        setError("No food items found. Try a more specific description.");
        return;
      }
      setResult(data);
      setSelected(data.items.map(() => true));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggle = (i: number) =>
    setSelected((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  const handleAdd = async () => {
    if (!result) return;
    const items = result.items.filter((_, i) => selected[i]);
    if (!items.length) return;
    setAdding(true);
    try {
      await onAdd(items);
      setDescription("");
      setResult(null);
      setSelected([]);
    } finally {
      setAdding(false);
    }
  };

  const selectedCount = selected.filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Describe what you ate
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) analyze();
          }}
          placeholder="e.g. grilled chicken breast with basmati rice and a small salad"
          rows={3}
          className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-sm resize-none"
        />
        <p className="text-xs text-slate-600 mt-1">Tip: be specific about portions for better estimates (e.g. "2 chapatis", "1 bowl")</p>
      </div>

      <button
        onClick={analyze}
        disabled={!description.trim() || loading}
        className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Spinner />
            Analyzing with AI…
          </>
        ) : (
          <>
            <span>✨</span> Analyze with AI
          </>
        )}
      </button>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-300">
              Found {result.items.length} item{result.items.length !== 1 ? "s" : ""}
              {result.notes && (
                <span className="text-slate-500 font-normal"> — {result.notes}</span>
              )}
            </p>
            <button
              onClick={() => setSelected(result.items.map(() => !selected.every(Boolean)))}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              {selected.every(Boolean) ? "Deselect all" : "Select all"}
            </button>
          </div>

          <div className="space-y-2">
            {result.items.map((item, i) => (
              <AIResultCard
                key={i}
                item={item}
                checked={selected[i] ?? true}
                onToggle={() => toggle(i)}
              />
            ))}
          </div>

          {selectedCount > 0 && (
            <button
              onClick={handleAdd}
              disabled={adding}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {adding ? <Spinner /> : null}
              Add {selectedCount} item{selectedCount !== 1 ? "s" : ""} to log
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}
