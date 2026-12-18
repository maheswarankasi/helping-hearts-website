import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import ProgrammeCategoryDetails from '@/components/ProgrammeCategoryDetails';
import ProgrammeSheltersGrid from '@/components/ProgrammeSheltersGrid';
import PathwayProjectsSection from '@/components/PathwayProjectsSection';
import PathwayEventsSection from '@/components/PathwayEventsSection';
import VolunteerCTA from '@/components/VolunteerCTA';
import { getShelters } from '@/lib/shelters';
import { getProjects } from '@/lib/projects';
import { getEvents } from '@/lib/events';
import { getCmsPrograms, getHomeContent } from '@/lib/cmsServer';
import {
  formatCategoryLabel,
  matchesProgram,
  resolveProgram,
} from '@/lib/programs';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function buildProgrammeCategory(allPrograms, categoryId) {
  const cmsProgram = resolveProgram(allPrograms, categoryId);
  if (!cmsProgram) return null;

  return {
    ...cmsProgram,
    id: cmsProgram.id || categoryId,
    slug: cmsProgram.slug || categoryId,
    badge:
      cmsProgram.badge ||
      cmsProgram.categoryLabel ||
      cmsProgram.title ||
      'Care Pathway',
    icon: cmsProgram.icon || 'fa-solid fa-hand-holding-heart',
    tone: cmsProgram.tone || 'blue',
    image: cmsProgram.image || '',
    imageAlt: cmsProgram.imageAlt || cmsProgram.title || '',
    objectives: Array.isArray(cmsProgram.objectives)
      ? cmsProgram.objectives
      : [],
    impactMetrics: Array.isArray(cmsProgram.impactMetrics)
      ? cmsProgram.impactMetrics
      : [],
  };
}

export async function generateMetadata({ params }) {
  const { category: rawCategory } = await params;
  const categoryId = String(rawCategory || '').toLowerCase();
  const allPrograms = await getCmsPrograms();
  const category = buildProgrammeCategory(allPrograms, categoryId);

  if (!category) {
    return { title: 'Programme Not Found | Helping Hearts NGO' };
  }

  return {
    title: `${category.title} | Helping Hearts NGO`,
    description: category.tagline || category.shortDescription || '',
  };
}

export default async function ProgrammeCategoryPage({ params }) {
  const { category: rawCategory } = await params;
  const categoryId = String(rawCategory || '').toLowerCase();

  // Fetch all live data in parallel
  const [allPrograms, allShelters, allProjects, allEvents, home] =
    await Promise.all([
      getCmsPrograms(),
      getShelters(),
      getProjects(),
      getEvents(),
      getHomeContent(),
    ]);

  const category = buildProgrammeCategory(allPrograms, categoryId);
  if (!category) {
    notFound();
  }

  // Dynamically match all Shelters, Projects, and Events linked to this program
  const matchingShelters = allShelters.filter((s) =>
    matchesProgram(s, category)
  );
  const matchingProjects = allProjects.filter((p) =>
    matchesProgram(p, category)
  );
  const matchingEvents = allEvents.filter((ev) => matchesProgram(ev, category));

  const categoryEyebrow = formatCategoryLabel(category.category, allPrograms);
  const stepText = category.step ? `Step ${category.step}` : null;

  return (
    <>
      <PageHeader
        eyebrow={categoryEyebrow}
        title={category.title}
        description={category.tagline || category.shortDescription}
        breadcrumb={category.title}
      />

      <section className="py-12 lg:py-20 bg-brand-cream dark:bg-[#081021] min-h-screen transition-colors">
        <div className="container mx-auto px-4 max-w-6xl space-y-10">
          {/* Top Back to Programs Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 md:px-6 md:py-5 bg-white dark:bg-[#0f1c36] rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs">
            <Link
              href="/programs"
              className="group inline-flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-slate-200 hover:text-brand-blue dark:hover:text-blue-300 transition-colors"
            >
              <i className="fa-solid fa-arrow-left text-xs transition-transform group-hover:-translate-x-1 shrink-0"></i>
              <span>Back to Programs</span>
            </Link>

            {(stepText || category.badge) && (
              <span className="text-xs font-bold uppercase tracking-wider text-brand-blue dark:text-blue-300">
                {[stepText, category.badge].filter(Boolean).join(' · ')}
              </span>
            )}
          </div>

          {/* Detailed Program Narrative, Objectives & Per-Program Impact Metrics */}
          <ProgrammeCategoryDetails category={category} />

          {/* Shelters Linked to this Program — only shown when shelters exist */}
          {matchingShelters.length > 0 && (
            <div id="shelters-list" className="pt-8">
              <ProgrammeSheltersGrid
                shelters={matchingShelters}
                categoryTitle={category.title}
                categoryId={category.slug}
                program={category}
              />
            </div>
          )}

          {/* Projects Linked to this Program — only rendered when projects exist */}
          {matchingProjects.length > 0 && (
            <div id="projects-list" className="pt-10">
              <PathwayProjectsSection
                projects={matchingProjects}
                pathwayLabel={category.title}
              />
            </div>
          )}

          {/* Events Linked to this Program — only rendered when events exist */}
          {matchingEvents.length > 0 && (
            <div id="events-list" className="pt-10">
              <PathwayEventsSection
                events={matchingEvents}
                programLabel={category.title}
              />
            </div>
          )}

          {/* Back to main Programs overview */}
          <div className="pt-4 text-center">
            <Link
              href="/programs"
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white dark:bg-[#0f1c36] text-gray-700 dark:text-slate-200 hover:text-brand-blue dark:hover:text-blue-300 font-bold border border-gray-200 dark:border-slate-700 shadow-sm transition"
            >
              <i className="fa-solid fa-arrow-left text-xs transition-transform group-hover:-translate-x-1 shrink-0"></i>
              <span>Back to Programs</span>
            </Link>
          </div>
        </div>
      </section>

      <VolunteerCTA data={home.volunteerCta} />
    </>
  );
}
