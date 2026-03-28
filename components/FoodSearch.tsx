"use client";

import { useState, useEffect, useCallback } from "react";
import type { Food } from "@/types";
import FoodCard from "./FoodCard";

interface Props {
  onAdd: (food: Food) => void;
}

export default function FoodSearch({ onAdd }: Props) {
  const [query, setQuery] = useState("");
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFoods = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/foods?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setFoods(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchFoods(query), 200);
    return () => clearTimeout(timer);
  }, [query, fetchFoods]);

  return (
    <div>
      {/* Search input */}
      <div className="relative mb-3">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
        </span>
        <input
          type="text"
          placeholder="Search foods — chicken, dal, eggs…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-10 pr-10 py-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600/30 text-sm transition-colors"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-300 rounded-full hover:bg-slate-700 transition-colors text-xs"
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      {/* Result count */}
      <p className="text-xs text-slate-600 mb-3 px-0.5">
        {loading
          ? "Searching…"
          : query
          ? `${foods.length} result${foods.length !== 1 ? "s" : ""} for "${query}"`
          : `${foods.length} foods available`}
      </p>

      {/* Loading skeletons */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-slate-900 rounded-xl h-36 animate-pulse border border-slate-800" />
          ))}
        </div>
      ) : foods.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {foods.map((food) => (
            <FoodCard key={food.id} food={food} onAdd={onAdd} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-14 text-center">
          <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-2xl mb-3 border border-slate-700">
            🔍
          </div>
          <p className="text-slate-400 text-sm font-medium mb-1">No foods found</p>
          <p className="text-slate-600 text-xs">Try &ldquo;Describe&rdquo; or &ldquo;Photo&rdquo; mode for unlisted foods</p>
        </div>
      )}
    </div>
  );
}
