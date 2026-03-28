"use client";

import { useState, useRef, useCallback } from "react";
import type { AIAnalysisResult, AIFoodItem } from "@/types";
import AIResultCard from "./AIResultCard";

interface Props {
  onAdd: (items: AIFoodItem[]) => Promise<void>;
}

const ACCEPTED_AUDIO = "audio/wav,audio/mpeg,audio/mp4,audio/webm,audio/ogg,audio/flac,audio/aac";

export default function AIVoiceInput({ onAdd }: Props) {
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [selected, setSelected] = useState<boolean[]>([]);
  const [adding, setAdding] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetResult = () => {
    setResult(null);
    setSelected([]);
    setError(null);
  };

  const startRecording = async () => {
    resetResult();
    setAudioBlob(null);
    setAudioUrl(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/ogg";
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);
      };
      recorder.start(250);
      recorderRef.current = recorder;
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    } catch {
      setError("Microphone access denied. Please allow microphone permission and try again.");
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    setRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    resetResult();
    setAudioBlob(f);
    setAudioUrl(URL.createObjectURL(f));
  }, []);

  const analyze = async (blob: Blob) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const form = new FormData();
      const ext = blob.type.includes("webm") ? "webm" : blob.type.includes("ogg") ? "ogg" : "wav";
      form.append("audio", blob, `recording.${ext}`);
      const res = await fetch("/api/ai/voice", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "AI request failed");
      if (!data.items?.length) {
        setError("No food items detected. Try describing your meal more clearly.");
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
      setAudioBlob(null);
      setAudioUrl(null);
      setResult(null);
      setSelected([]);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } finally {
      setAdding(false);
    }
  };

  const reset = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    resetResult();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const selectedCount = selected.filter(Boolean).length;
  const mins = String(Math.floor(recordSeconds / 60)).padStart(2, "0");
  const secs = String(recordSeconds % 60).padStart(2, "0");

  return (
    <div className="space-y-4">
      {/* Record button */}
      {!audioBlob && (
        <div className="flex flex-col items-center gap-4 py-6">
          <button
            onClick={recording ? stopRecording : startRecording}
            className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl transition-all shadow-lg ${
              recording
                ? "bg-rose-500 hover:bg-rose-400 animate-pulse scale-110"
                : "bg-emerald-600 hover:bg-emerald-500"
            }`}
          >
            {recording ? "⏹" : "🎙️"}
          </button>
          {recording ? (
            <div className="text-center">
              <p className="text-rose-400 text-sm font-semibold animate-pulse">Recording… {mins}:{secs}</p>
              <p className="text-slate-500 text-xs mt-1">Tap to stop when done</p>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-slate-300 text-sm font-medium">Tap to start recording</p>
              <p className="text-slate-500 text-xs mt-1">Describe the food you ate in your own words</p>
            </div>
          )}
        </div>
      )}

      {/* Divider */}
      {!audioBlob && (
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-slate-700" />
          <span className="text-xs text-slate-500">or upload a file</span>
          <div className="flex-1 h-px bg-slate-700" />
        </div>
      )}

      {/* File upload */}
      {!audioBlob && (
        <>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-semibold transition-colors"
          >
            Upload audio file
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_AUDIO}
            onChange={handleFileUpload}
            className="hidden"
          />
        </>
      )}

      {/* Audio preview */}
      {audioBlob && audioUrl && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-300">
              🎵 Audio ready
              {!recording && recordSeconds > 0 && (
                <span className="text-slate-500 font-normal"> ({mins}:{secs})</span>
              )}
            </p>
            <button onClick={reset} className="text-xs text-slate-500 hover:text-slate-300">
              Remove
            </button>
          </div>
          <audio controls src={audioUrl} className="w-full h-8" style={{ height: "32px" }} />
        </div>
      )}

      {audioBlob && !result && (
        <button
          onClick={() => analyze(audioBlob)}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Spinner />
              Analyzing with AI…
            </>
          ) : (
            <>
              <span>✨</span> Analyze audio
            </>
          )}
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
            onClick={reset}
            className="w-full py-2 text-sm text-slate-500 hover:text-slate-300"
          >
            Try again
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
