"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import type { CourseChapter } from "@/lib/types";

const STORAGE_KEY = "cyberlab:chapter-progress";
const EVENT_NAME = "cyberlab:chapter-progress-change";

type ChapterProgress = Record<string, number[]>;

function readProgress(): ChapterProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : {};
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};

    const result: ChapterProgress = {};
    for (const [slug, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!Array.isArray(value)) continue;
      result[slug] = [...new Set(value.filter((entry): entry is number => typeof entry === "number"))];
    }
    return result;
  } catch {
    return {};
  }
}

function showChapter(level: number) {
  // The depth provider listens for this event so a chapter link works even
  // while a single-lens reading mode is active.
  window.dispatchEvent(new CustomEvent("cyberlab:show-chapter", { detail: level }));
}

export function ChapterTracker({ slug, chapters }: { slug: string; chapters: CourseChapter[] }) {
  const [progress, setProgress] = useState<ChapterProgress>({});

  useEffect(() => {
    const sync = () => setProgress(readProgress());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(EVENT_NAME, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(EVENT_NAME, sync);
    };
  }, []);

  const completed = useMemo(() => new Set(progress[slug] ?? []), [progress, slug]);
  const percent = chapters.length > 0 ? Math.round((completed.size / chapters.length) * 100) : 0;

  const toggle = useCallback(
    (level: number) => {
      const current = new Set(readProgress()[slug] ?? []);
      if (current.has(level)) current.delete(level);
      else current.add(level);

      const next = { ...readProgress(), [slug]: [...current].sort() };
      setProgress(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event(EVENT_NAME));
      } catch {
        // Progress is a convenience; the course remains usable without storage.
      }
    },
    [slug],
  );

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Your chapter path</p>
        <span className="font-mono text-[10px] font-bold text-brand-700">
          {completed.size}/{chapters.length}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-mist-200">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-coral-400 transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>

      <ul className="mt-3 space-y-2">
        {chapters.map((chapter) => {
          const done = completed.has(chapter.level);
          return (
            <li
              key={chapter.level}
              className={`flex items-start gap-2 rounded-xl border p-2.5 transition ${
                done ? "border-emerald-200 bg-emerald-50/70" : "border-line bg-white hover:border-brand-200"
              }`}
            >
              <button
                type="button"
                onClick={() => toggle(chapter.level)}
                aria-pressed={done}
                aria-label={`${done ? "Mark chapter unread" : "Mark chapter read"}: L${chapter.level} ${chapter.title}`}
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                  done
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-line-strong bg-white text-muted hover:border-brand-300 hover:text-brand-700"
                }`}
              >
                {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3 w-3" />}
              </button>
              <button
                type="button"
                onClick={() => showChapter(chapter.level)}
                className="group min-w-0 flex-1 text-left"
              >
                <span className="flex items-center gap-1.5">
                  <span className="font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-muted">
                    L{chapter.level}
                  </span>
                  <span className={`text-[11px] font-semibold leading-4 ${done ? "text-emerald-900" : "text-navy group-hover:text-brand-700"}`}>
                    {chapter.title}
                  </span>
                  <ArrowRight className="ml-auto h-3 w-3 shrink-0 text-brand-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[10px] leading-4 text-muted">
        Tick a chapter when you can explain it in your own words. Progress stays in this browser.
      </p>
    </div>
  );
}
