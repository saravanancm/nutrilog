"use client";

import { useState, useRef, useCallback } from "react";
import type { AIAnalysisResult, AIFoodItem } from "@/types";
import AIResultCard from "./AIResultCard";

interface Props {
  onAdd: (items: AIFoodItem[]) => Promise<void>;
}

const ACCEPTED = "image/jpeg,image/png,image/webp,image/heic,image/heif";

export default function AIImageInput({ onAdd }: Props) {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [selected, setSelected] = useState<boolean[]>([]);
  const [adding, setAdding] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const resetResult = () => {
    setResult(null);
    setSelected([]);
    setError(null);
  };

  const applyFile = (f: File) => {
    resetResult();
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) applyFile(f);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith("image/")) applyFile(f);
  }, []);

  const analyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const form = new FormData();
      form.append("image", file);
      const res = await fetch("/api/ai/image", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "AI request failed");
      if (!data.items?.length) {
        setError("No food items detected. Try a clearer photo with food visible.");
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
      setPreview(null);
      setFile(null);
      setResult(null);
      setSelected([]);
      if (inputRef.current) inputRef.current.value = "";
    } finally {
      setAdding(false);
    }
  };

  const selectedCount = selected.filter(Boolean).length;

  return (
    <div className="space-y-4">
      {/* Drop zone / preview */}
      {preview ? (
        <div className="relative rounded-xl overflow-hidden border border-slate-700">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Meal preview" className="w-full max-h-72 object-cover" />
          <button
            onClick={() => { setPreview(null); setFile(null); resetResult(); if (inputRef.current) inputRef.current.value = ""; }}
            className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm"
          >
            ✕
          </button>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`rounded-xl border-2 border-dashed cursor-pointer transition-colors py-12 flex flex-col items-center gap-3 ${
            dragging ? "border-emerald-500 bg-emerald-500/5" : "border-slate-700 hover:border-slate-500"
          }`}
        >
          <span className="text-4xl">📷</span>
          <p className="text-sm text-slate-300 font-medium">Drop a photo or click to upload</p>
          <p className="text-xs text-slate-500">JPEG, PNG, WebP, HEIC — max 10 MB</p>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        onChange={handleFileChange}
        className="hidden"
      />

      {file && !result && (
        <button
          onClick={analyze}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Spinner />
              Analyzing image with AI…
            </>
          ) : (
            <>
              <span>✨</span> Analyze photo
            </>
          )}
        </button>
      )}

      {!file && (
        <button
          onClick={() => inputRef.current?.click()}
          className="w-full py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-semibold transition-colors"
        >
          Choose photo
        </button>
      )}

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

          <button
            onClick={() => { setPreview(null); setFile(null); resetResult(); if (inputRef.current) inputRef.current.value = ""; }}
            className="w-full py-2 text-sm text-slate-500 hover:text-slate-300"
          >
            Try another photo
          </button>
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
