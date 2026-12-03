"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Check, NotebookPen } from "lucide-react";

const STORAGE_KEY = "cyberlab:chapter-reflections";
const EVENT_NAME = "cyberlab:chapter-reflections-change";

type Reflections = Record<string, string>;

function readReflections(): Reflections {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : {};
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
    );
  } catch {
    return {};
  }
}

export function ChapterReflection({ level }: { level: number }) {
  const pathname = usePathname();
  const key = `${pathname ?? "chapter"}:${level}`;
  const [draft, setDraft] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const subscribe = useCallback((onStoreChange: () => void) => {
    window.addEventListener("storage", onStoreChange);
    window.addEventListener(EVENT_NAME, onStoreChange);
    return () => {
      window.removeEventListener("storage", onStoreChange);
      window.removeEventListener(EVENT_NAME, onStoreChange);
    };
  }, []);

  const getSnapshot = useCallback(() => readReflections()[key] ?? "", [key]);
  const stored = useSyncExternalStore(subscribe, getSnapshot, () => "");
  const value = draft ?? stored;

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function update(next: string) {
    setDraft(next);
    setSaved(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      try {
        const reflections = readReflections();
        if (next.trim()) reflections[key] = next;
        else delete reflections[key];
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reflections));
        window.dispatchEvent(new Event(EVENT_NAME));
        setSaved(true);
      } catch {
        // Reflection notes are a convenience; the course remains usable without storage.
      }
    }, 450);
  }

  return (
    <details className="not-prose group my-6 rounded-2xl border border-line bg-mist-50/80 p-4 open:border-brand-200 open:bg-white">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-700">
        <NotebookPen className="h-3.5 w-3.5" aria-hidden />
        Explain it back to yourself
        <span className="ml-auto font-mono text-[9px] font-medium normal-case tracking-normal text-muted">
          {value.trim() ? `${value.trim().split(/\s+/).length} words` : "optional"}
        </span>
      </summary>
      <label htmlFor={`reflection-${level}`} className="mt-3 block text-xs leading-5 text-body">
        In one or two sentences, what changed in your mental model after this chapter? Writing it in your own words is
        the quickest way to find the gap.
      </label>
      <textarea
        id={`reflection-${level}`}
        value={value}
        onChange={(event) => update(event.target.value)}
        rows={3}
        placeholder="The key idea I can now explain is…"
        className="mt-2 w-full resize-y rounded-xl border border-line bg-white p-3 text-sm leading-6 text-navy placeholder:text-muted focus:border-brand-300 focus:outline-none"
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-[10px] leading-4 text-muted">Saved only in this browser. No account, no server.</p>
        <span
          className={`inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 transition ${saved ? "opacity-100" : "opacity-0"}`}
          aria-live="polite"
        >
          <Check className="h-3 w-3" /> saved
        </span>
      </div>
    </details>
  );
}
