import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import ProjectsDirectory from '@/components/ProjectsDirectory';
import VolunteerCTA from '@/components/VolunteerCTA';
import { getProjects } from '@/lib/projects';
import { getCmsPrograms } from '@/lib/cmsServer';

export const metadata = {
  title: 'Field Projects | Helping Hearts NGO',
  description:
    'Explore active projects across our care pathways and community programmes by Helping Hearts NGO.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ProjectsIndexPage() {
  const [allProjects, programs] = await Promise.all([
    getProjects(),
    getCmsPrograms(),
  ]);

  const directoryProjects = allProjects.filter(
    (p) => p.category !== 'welfare_of_needy'
  );

  return (
    <>
      <PageHeader
        eyebrow="Field Initiatives"
        title="Our Field Projects"
        description="Dedicated initiatives across our care pathways and programmes — from emergency street rescue and psychiatric rehabilitation to dignified residential care and livelihood reintegration."
        breadcrumb="Projects"
      />

      <section className="py-16 lg:py-24 bg-brand-cream dark:bg-[#081021] min-h-[60vh] transition-colors">
        <div className="container mx-auto px-4 max-w-6xl">
          <ProjectsDirectory
            projects={directoryProjects}
            programs={programs}
          />

          <div className="mt-14 text-center">
            <Link
              href="/programs"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white dark:bg-[#0f1c36] text-gray-700 dark:text-slate-200 hover:text-brand-blue dark:hover:text-blue-300 font-bold border border-gray-200 dark:border-slate-700 shadow-sm transition"
            >
              <i className="fa-solid fa-arrow-left text-xs"></i>
              Back to Our Programs
            </Link>
          </div>
        </div>
      </section>

      <VolunteerCTA />
    </>
  );
}
