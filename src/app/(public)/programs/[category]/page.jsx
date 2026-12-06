import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import ProgrammeCategoryTabs from '@/components/ProgrammeCategoryTabs';
import ProgrammeCategoryDetails from '@/components/ProgrammeCategoryDetails';
import ProgrammeSheltersGrid from '@/components/ProgrammeSheltersGrid';
import PathwayProjectsSection from '@/components/PathwayProjectsSection';
import VolunteerCTA from '@/components/VolunteerCTA';
import { CATEGORY_MAP } from '@/lib/shelterCategories';
import { getShelters } from '@/lib/shelters';
import { getProjects } from '@/lib/projects';
import { getCmsProgramBySlug, getHomeContent } from '@/lib/cmsServer';

export const dynamic = 'force-dynamic';

async function resolveProgrammeCategory(categoryId) {
  const cmsProgram = await getCmsProgramBySlug(categoryId);
  const fallback = CATEGORY_MAP[categoryId] || null;

  if (!cmsProgram && !fallback) return null;

  return {
    ...(fallback || {}),
    ...(cmsProgram || {}),
    id: cmsProgram?.slug || fallback?.id || categoryId,
    slug: cmsProgram?.slug || fallback?.slug || categoryId,
    badge:
      cmsProgram?.badge ||
      fallback?.badge ||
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
  const category = await resolveProgrammeCategory(categoryId);

  if (!category) {
    return { title: 'Programme Category Not Found | Helping Hearts NGO' };
  }

  return {
    title: `${category.title} | Helping Hearts NGO`,
    description: category.tagline || category.shortDescription || '',
  };
}

export default async function ProgrammeCategoryPage({ params }) {
  const { category: rawCategory } = await params;
  const categoryId = String(rawCategory || '').toLowerCase();

  const category = await resolveProgrammeCategory(categoryId);
  if (!category) {
    notFound();
  }

  // Fetch shelters, projects, and home CTA in parallel
  const [allShelters, matchingProjects, home] = await Promise.all([
    getShelters(),
    getProjects({ category: 'welfare_of_homeless', pathway: categoryId }),
    getHomeContent(),
  ]);
  const matchingShelters = allShelters.filter((s) => s.category === categoryId);

  const shelterCounts = {
    'long-term': allShelters.filter((s) => s.category === 'long-term').length,
    'mid-term': allShelters.filter((s) => s.category === 'mid-term').length,
    livelihood: allShelters.filter((s) => s.category === 'livelihood').length,
  };

  return (
    <>
      <PageHeader
        eyebrow="Our Programmes & Shelter Models"
        title={category.title}
        description={category.tagline || category.shortDescription}
        breadcrumb={category.title}
      />

      <section className="py-16 lg:py-24 bg-brand-cream min-h-screen">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Top Quick Category Tabs */}
          <ProgrammeCategoryTabs
            activeCategory={categoryId}
            shelterCounts={shelterCounts}
          />

          {/* Detailed Category Narrative, Objectives & Per-Program Impact Metrics */}
          <ProgrammeCategoryDetails category={category} />

          {/* Shelters Filtered for this Category */}
          {matchingShelters.length > 0 && (
            <div id="shelters-list" className="pt-8">
              <ProgrammeSheltersGrid
                shelters={matchingShelters}
                categoryTitle={category.title}
                categoryId={categoryId}
              />
            </div>
          )}

          {/* Projects Filtered for this Care Pathway — only rendered when projects exist */}
          {matchingProjects.length > 0 && (
            <div id="projects-list" className="pt-10">
              <PathwayProjectsSection
                projects={matchingProjects}
                pathwayLabel={category.title}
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
