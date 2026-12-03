import Link from "next/link";
import { BookMarked, ChevronDown } from "lucide-react";
import { Cite } from "@/components/citations/Cite";
import type { GlossaryEntry } from "@/lib/types";

export function ModuleGlossary({ slug, entries }: { slug: string; entries: GlossaryEntry[] }) {
  if (entries.length === 0) return null;

  return (
    <section className="mt-12" aria-labelledby="module-glossary-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-700">
            <BookMarked className="h-3.5 w-3.5" /> Key terms in this course
          </p>
          <h2 id="module-glossary-heading" className="mt-1 text-xl font-bold text-navy">
            The vocabulary worth keeping
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-body">
            Expand a term for a short definition, its aliases and the primary source. Every entry is also
            cross-linked from the shared glossary.
          </p>
        </div>
        <Link href="/glossary/" className="text-[10px] font-bold uppercase tracking-[0.1em] text-brand-700 hover:underline">
          Open the full glossary →
        </Link>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {entries.map((entry) => (
          <details
            key={entry.id}
            id={`course-glossary-${entry.id}`}
            className="group rounded-xl border border-line bg-white p-3.5 shadow-card open:border-brand-200 open:bg-brand-50/30"
          >
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3">
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-navy">{entry.term}</span>
                {entry.aliases && entry.aliases.length > 0 ? (
                  <span className="mt-0.5 block font-mono text-[9px] text-muted">{entry.aliases.join(" · ")}</span>
                ) : null}
              </span>
              <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-brand-400 transition group-open:rotate-180" aria-hidden />
            </summary>
            <p className="mt-2 text-xs leading-5 text-body">{entry.definition}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {(entry.citations ?? []).map((id) => (
                <Cite key={id} id={id} />
              ))}
              <Link
                href={`/glossary/#${entry.id}`}
                className="ml-auto font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-brand-700 hover:underline"
              >
                glossary entry →
              </Link>
            </div>
          </details>
        ))}
      </div>
      <p className="mt-2 text-[10px] leading-4 text-muted">
        Looking for a term that is not here? Search the <Link href="/glossary/" className="font-semibold text-brand-700 hover:underline">full glossary</Link>{" "}
        or open an issue with the course “{slug}”.
      </p>
    </section>
  );
}
