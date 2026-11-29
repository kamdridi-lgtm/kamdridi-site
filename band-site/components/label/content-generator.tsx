"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Download, ImageIcon, Play, Sparkles } from "lucide-react";

type ContentResult = {
  script: string;
  imageUrl: string;
  generation?: {
    script?: string;
    image?: string;
    voicePreview?: string;
  };
};

export function ContentGenerator() {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ContentResult | null>(null);
  const [error, setError] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);

  const synth = typeof window !== "undefined" ? window.speechSynthesis : null;

  const generateContent = async () => {
    setLoading(true);
    setResult(null);
    setError("");

    try {
      const res = await fetch("/api/studio/content-factory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
        cache: "no-store"
      });
      const data = (await res.json()) as ContentResult & { error?: string };

      if (!res.ok) {
        throw new Error(data.error || "Content generation failed.");
      }
      if (!data.imageUrl || !data.script) {
        throw new Error("The generator returned an incomplete asset.");
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Content generation failed.");
    } finally {
      setLoading(false);
    }
  };

  const assignPreviewVoice = (utterance: SpeechSynthesisUtterance, voices: SpeechSynthesisVoice[]) => {
    const preferredNames = ["Zira", "Hazel", "Samantha", "Victoria", "Karen", "Tessa", "Moira"];
    const preferred =
      voices.find((voice) => preferredNames.some((name) => voice.name.toLowerCase().includes(name.toLowerCase()))) ||
      voices.find((voice) => /en(-|_)/i.test(voice.lang)) ||
      voices[0];
    if (preferred) utterance.voice = preferred;
  };

  const playPreview = () => {
    if (!synth || !result) return;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(result.script);
    const voices = synth.getVoices();
    assignPreviewVoice(utterance, voices);
    utterance.pitch = 0.9;
    utterance.rate = 1;

    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    synth.speak(utterance);
  };

  useEffect(() => {
    return () => {
      synth?.cancel();
    };
  }, [synth]);

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="label-panel">
        <p className="text-xs uppercase tracking-[0.28em] text-[#f4c66a]">Factory Controls</p>
        <h2 className="mt-4 font-display text-4xl uppercase tracking-[0.08em] text-white">
          Social Asset Builder
        </h2>
        <p className="mt-4 text-sm leading-7 text-stone-400">
          Creates a real social-post package: a short script plus a persistent 9:16 generated image stored in the label media system.
          The audio button is only a browser voice preview; this tool does not claim to render a finished video or cloned voice.
        </p>

        <div className="mt-8 grid gap-4">
          <input
            type="text"
            placeholder="Optional topic — tour date, release, lore, song..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            maxLength={500}
            className="label-input"
          />
          <button
            onClick={generateContent}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#f4c66a] px-5 py-4 text-xs font-bold uppercase tracking-[0.2em] text-black transition hover:bg-[#ffd989] disabled:opacity-50"
          >
            {loading ? <Sparkles className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
            {loading ? "Generating Script + Visual..." : "Generate Social Asset"}
          </button>
          {error ? (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </div>
          ) : null}
        </div>
      </div>

      <div className="label-panel flex flex-col items-center justify-center">
        {result ? (
          <div className="w-full max-w-sm">
            <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl border border-[#f4c66a]/20 shadow-[0_20px_50px_rgba(244,198,106,0.15)]">
              <Image
                src={result.imageUrl}
                alt="Generated vertical social asset"
                fill
                className={`object-cover transition-all duration-700 ${isPlaying ? "scale-105 saturate-150" : "scale-100"}`}
                unoptimized
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6">
                <p className="text-sm font-semibold leading-relaxed text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                  “{result.script}”
                </p>
              </div>
              <button
                onClick={playPreview}
                aria-label="Play browser voice preview"
                className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#f4c66a]/50 bg-black/60 text-[#f4c66a] backdrop-blur-md transition hover:scale-110 hover:bg-[#f4c66a] hover:text-black"
              >
                <Play className="ml-1 h-8 w-8" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button onClick={playPreview} className="label-action">
                Browser Voice Preview
              </button>
              <a
                href={result.imageUrl}
                target="_blank"
                rel="noreferrer"
                className="label-action flex items-center justify-center gap-2"
              >
                <Download className="h-4 w-4" /> Open Image Asset
              </a>
            </div>

            {result.generation ? (
              <div className="mt-4 rounded-lg border border-white/10 bg-black/30 p-3 text-[11px] leading-5 text-stone-500">
                Script: {result.generation.script || "—"} · Visual: {result.generation.image || "—"} · Audio: {result.generation.voicePreview || "—"}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="flex aspect-[9/16] w-full max-w-sm flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-black/30 p-8 text-center">
            <ImageIcon className="mb-4 h-12 w-12 text-stone-600" />
            <p className="text-sm text-stone-500">9:16 Social Asset</p>
            <p className="mt-2 text-xs text-stone-600">The generated image and script will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
