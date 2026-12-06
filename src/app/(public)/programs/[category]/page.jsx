import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import ProgrammeCategoryTabs from '@/components/ProgrammeCategoryTabs';
import ProgrammeCategoryDetails from '@/components/ProgrammeCategoryDetails';
import ProgrammeSheltersGrid from '@/components/ProgrammeSheltersGrid';
import PathwayProjectsSection from '@/components/PathwayProjectsSection';
import PathwayEventsSection from '@/components/PathwayEventsSection';
import VolunteerCTA from '@/components/VolunteerCTA';
import { CATEGORY_MAP } from '@/lib/shelterCategories';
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

function buildProgrammeCategory(allPrograms, categoryId) {
  const cmsProgram = resolveProgram(allPrograms, categoryId);
  const fallback = CATEGORY_MAP[categoryId] || null;

  if (!cmsProgram && !fallback) return null;

  return {
    ...(fallback || {}),
    ...(cmsProgram || {}),
    id: cmsProgram?.id || fallback?.id || categoryId,
    slug: cmsProgram?.slug || fallback?.slug || categoryId,
    badge:
      cmsProgram?.badge ||
      fallback?.badge ||
      cmsProgram?.categoryLabel ||
      cmsProgram?.title ||
      'Care Pathway',
    icon: cmsProgram?.icon || fallback?.icon || 'fa-solid fa-hand-holding-heart',
    tone: cmsProgram?.tone || fallback?.tone || 'blue',
    image:
      cmsProgram?.image ||
      fallback?.image ||
      '/images/programs/independence-day.jpg',
    imageAlt: cmsProgram?.imageAlt || fallback?.imageAlt || cmsProgram?.title || '',
    objectives: Array.isArray(cmsProgram?.objectives)
      ? cmsProgram.objectives
      : fallback?.objectives || [],
    impactMetrics: Array.isArray(cmsProgram?.impactMetrics)
      ? cmsProgram.impactMetrics
      : fallback?.impactMetrics || [],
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
  const matchingProjects = allProjects.filter(
    (p) => p.category !== 'welfare_of_needy' && matchesProgram(p, category)
  );
  const matchingEvents = allEvents.filter((ev) => matchesProgram(ev, category));

  // Build dynamic sibling tabs for programmes in the same category
  const siblingTabs = allPrograms.filter(
    (p) =>
      p.category === category.category &&
      (category.category !== 'welfare_of_homeless' || p.slug !== 'emergency-care')
  );

  const shelterCounts = Object.fromEntries(
    siblingTabs.map((prog) => [
      prog.id,
      allShelters.filter((s) => matchesProgram(s, prog)).length,
    ])
  );

  const categoryEyebrow = formatCategoryLabel(category.category, allPrograms);

  return (
    <>
      <PageHeader
        eyebrow={categoryEyebrow}
        title={category.title}
        description={category.tagline || category.shortDescription}
        breadcrumb={category.title}
      />

      <section className="py-16 lg:py-24 bg-brand-cream min-h-screen">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Top Quick Program Tabs (dynamic from live CMS programs) */}
          {siblingTabs.length > 1 && (
            <ProgrammeCategoryTabs
              programs={siblingTabs}
              activeCategory={category.slug}
              shelterCounts={shelterCounts}
            />
          )}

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

          {/* Back to main overview */}
          <div className="mt-16 text-center">
            <Link
              href="/programs"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-gray-700 hover:text-brand-blue font-bold border border-gray-200 shadow-sm transition"
            >
              <i className="fa-solid fa-arrow-left"></i>
              Back to Programmes Overview
            </Link>
          </div>
        </div>
      </section>

      <VolunteerCTA data={home.volunteerCta} />
    </>
  );
}
