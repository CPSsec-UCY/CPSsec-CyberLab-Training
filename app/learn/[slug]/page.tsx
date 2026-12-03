import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { mdxOptions } from "@/lib/mdx";
import { mdxComponents } from "@/components/mdx";
import { getAdjacentModules, getModule, getModuleDependents, getModuleSlugs, getModulesBySlugs } from "@/lib/modules";
import { getCitations } from "@/lib/citations";
import { glossaryTermsForModule } from "@/lib/glossary";
import { ModuleHeader } from "@/components/modules/ModuleHeader";
import { ModuleNav } from "@/components/modules/ModuleNav";
import { ModulePath } from "@/components/modules/ModulePath";
import { ModuleGlossary } from "@/components/modules/ModuleGlossary";
import { ModuleReferences } from "@/components/citations/ModuleReferences";
import { CourseOverview } from "@/components/course/CourseOverview";
import { DepthLensProvider } from "@/components/depth/DepthLensProvider";
import { DepthLensSwitcher } from "@/components/depth/DepthLensSwitcher";

export const dynamicParams = false;

export function generateStaticParams() {
  return getModuleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const learningModule = getModule(slug);
  if (!learningModule) return { title: "Module not found" };
  return {
    title: learningModule.title,
    description: learningModule.summary,
    openGraph: {
      title: learningModule.title,
      description: learningModule.summary,
    },
  };
}

export default async function ModulePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const learningModule = getModule(slug);
  if (!learningModule) notFound();

  const { prev, next } = getAdjacentModules(learningModule.slug);
  const citations = getCitations(learningModule.citations);
  const prerequisites = getModulesBySlugs(learningModule.prerequisites);
  const dependents = getModuleDependents(learningModule.slug);
  const glossaryEntries = glossaryTermsForModule(learningModule.slug);

  return (
    <article>
      <ModuleHeader module={learningModule} citationCount={citations.length} />

      <CourseOverview module={learningModule} />
      <ModulePath prerequisites={prerequisites} dependents={dependents} />
      <div className="container-page py-6">
        <DepthLensProvider>
          <DepthLensSwitcher />
          <div className="mx-auto mt-6 max-w-4xl">
            <MDXRemote source={learningModule.content} components={mdxComponents} options={mdxOptions} />
          </div>
        </DepthLensProvider>

        <div className="mx-auto max-w-4xl">
          <ModuleGlossary slug={learningModule.slug} entries={glossaryEntries} />
          <ModuleReferences ids={learningModule.citations} />
          <ModuleNav prev={prev} next={next} />
        </div>
      </div>
    </article>
  );
}
