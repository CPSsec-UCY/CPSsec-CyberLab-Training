import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, FlaskConical } from "lucide-react";
import { getLab, LABS } from "@/lib/labs";

export function generateStaticParams() {
  return LABS.map((lab) => ({ visualizer: lab.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ visualizer: string }> }): Promise<Metadata> {
  const { visualizer } = await params;
  const lab = getLab(visualizer);
  if (!lab) return { title: "Visualizer not found" };
  return { title: `${lab.title} — embeddable workbench`, description: lab.description };
}

export default async function VisualizerEmbedPage({ params }: { params: Promise<{ visualizer: string }> }) {
  const { visualizer } = await params;
  const lab = getLab(visualizer);
  if (!lab) notFound();
  const Lab = await lab.load();

  return (
    <main className="min-h-screen bg-mist-50 px-3 py-5 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <Link href={lab.course} className="text-[11px] font-bold text-brand-700 hover:underline">
            Back to course
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-muted">
              <FlaskConical className="h-3 w-3" /> simulated interactive lab
            </span>
            <Link
              href={`/labs/${lab.slug}/`}
              className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-brand-700 hover:border-brand-300"
            >
              Full workbench <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
        <h1 className="mb-4 text-lg font-bold text-navy sm:text-xl">{lab.title}</h1>
        <Lab />
      </div>
    </main>
  );
}
