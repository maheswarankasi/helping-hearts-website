import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import ProjectsDirectory from '@/components/ProjectsDirectory';
import VolunteerCTA from '@/components/VolunteerCTA';
import { getProjects } from '@/lib/projects';

export const metadata = {
  title: 'Homeless Welfare Projects | Helping Hearts NGO',
  description:
    'Explore active projects across Emergency Care, Medium-Term Rehabilitation, Long-Term Residential Care, and Livelihood Development by Helping Hearts NGO.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ProjectsIndexPage() {
  const homelessProjects = await getProjects({
    category: 'welfare_of_homeless',
  });

  return (
    <>
      <PageHeader
        eyebrow="Welfare of Homeless People"
        title="Our Field Projects"
        description="Dedicated initiatives across our four care pathways—from emergency street rescue and psychiatric rehabilitation to dignified residential care and livelihood reintegration."
        breadcrumb="Projects"
      />

      <section className="py-16 lg:py-24 bg-brand-cream min-h-[60vh]">
        <div className="container mx-auto px-4 max-w-6xl">
          <ProjectsDirectory projects={homelessProjects} />

          <div className="mt-14 text-center">
            <Link
              href="/programs"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-gray-700 hover:text-brand-blue font-bold border border-gray-200 shadow-sm transition"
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
