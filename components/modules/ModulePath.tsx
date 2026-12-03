import Link from "next/link";
import { ArrowRight, BookOpenCheck, GitBranch } from "lucide-react";
import type { ModuleMeta } from "@/lib/types";

interface ModulePathProps {
  prerequisites: ModuleMeta[];
  dependents: ModuleMeta[];
}

export function ModulePath({ prerequisites, dependents }: ModulePathProps) {
  if (prerequisites.length === 0 && dependents.length === 0) return null;

  return (
    <section className="container-page pt-4" aria-labelledby="module-path-heading">
      <div className="mx-auto max-w-6xl rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="module-path-heading" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-700">
            <GitBranch className="h-3.5 w-3.5" /> Learning path
          </h2>
          <Link href="/curriculum/" className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted hover:text-brand-700">
            Browse all courses →
          </Link>
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          <div className="rounded-xl border border-line bg-mist-50/70 p-3.5">
            <p className="inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
              <BookOpenCheck className="h-3.5 w-3.5" /> Before this course
            </p>
            {prerequisites.length > 0 ? (
              <ul className="mt-2 space-y-1.5">
                {prerequisites.map((entry) => (
                  <li key={entry.slug}>
                    <Link href={`/learn/${entry.slug}/`} className="group flex items-start gap-2 text-xs leading-5 text-body hover:text-brand-700">
                      <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-brand-400 transition group-hover:translate-x-0.5" />
                      <span>
                        <span className="font-semibold text-navy group-hover:text-brand-700">{entry.title}</span>
                        <span className="ml-1 text-[10px] text-muted">· {entry.track}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs leading-5 text-body">
                This is a starting course. It assumes curiosity and careful reading rather than a specific prerequisite.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-line bg-mist-50/70 p-3.5">
            <p className="inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
              <GitBranch className="h-3.5 w-3.5" /> Leads on to
            </p>
            {dependents.length > 0 ? (
              <ul className="mt-2 space-y-1.5">
                {dependents.map((entry) => (
                  <li key={entry.slug}>
                    <Link href={`/learn/${entry.slug}/`} className="group flex items-start gap-2 text-xs leading-5 text-body hover:text-brand-700">
                      <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-brand-400 transition group-hover:translate-x-0.5" />
                      <span>
                        <span className="font-semibold text-navy group-hover:text-brand-700">{entry.title}</span>
                        <span className="ml-1 text-[10px] text-muted">· {entry.track}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs leading-5 text-body">
                No later course lists this one as a prerequisite yet. It still stands alone as a complete module.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
