import Link from 'next/link';
import { notFound } from 'next/navigation';
import SmartImage from '@/components/SmartImage';
import RichText from '@/components/RichText';
import PhotoGallery from '@/components/PhotoGallery';
import VolunteerCTA from '@/components/VolunteerCTA';
import ScrollReveal from '@/components/animations/ScrollReveal';
import { getProjectById } from '@/lib/projects';
import { getCmsPrograms } from '@/lib/cmsServer';
import { formatCategoryLabel, resolveProgram } from '@/lib/programs';
import { isRichEmpty } from '@/lib/richText';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project || project.category === 'welfare_of_needy') {
    return { title: 'Project Not Found | Helping Hearts NGO' };
  }

  return {
    title: `${project.titleText || 'Project'} | Helping Hearts NGO`,
    description: (project.descriptionText || '').slice(0, 160),
  };
}

export default async function ProjectDetailsPage({ params }) {
  const { id } = await params;
  const [project, allPrograms] = await Promise.all([
    getProjectById(id),
    getCmsPrograms(),
  ]);

  // Welfare of Needy People projects are rendered inline on /programs only.
  if (!project || project.category === 'welfare_of_needy') {
    notFound();
  }

  const linkedProgram = resolveProgram(allPrograms, project);
  const categoryLabel = formatCategoryLabel(
    linkedProgram?.category || project.category,
    allPrograms
  );
  const hasDescription = !isRichEmpty(project.description);
  const hasBenefits = !isRichEmpty(project.benefits);
  const galleryImages = Array.isArray(project.images)
    ? project.images.filter(Boolean)
    : [];

  return (
    <>
      {/* Hero Banner */}
      <section className="relative pt-36 pb-16 lg:pt-44 lg:pb-24 bg-brand-blue dark:bg-[#061028] overflow-hidden">
        {project.image && (
          <SmartImage
            src={project.image}
            alt={project.titleText}
            fill
            priority
            sizes="100vw"
            quality={65}
            className="object-cover"
          />
        )}
        <div className="absolute inset-0 hero-overlay"></div>

        <div className="container mx-auto px-4 max-w-5xl relative z-10">
          <ScrollReveal variant="fade-up">
            <nav className="text-sm text-blue-100 font-medium mb-6 flex flex-wrap items-center gap-2">
              <Link href="/" className="hover:text-white transition">
                Home
              </Link>
              <span className="text-white/40">/</span>
              <Link href="/projects" className="hover:text-white transition">
                Projects
              </Link>
              {linkedProgram && (
                <>
                  <span className="text-white/40">/</span>
                  <Link
                    href={`/programs/${linkedProgram.slug}`}
                    className="hover:text-white transition"
                  >
                    {linkedProgram.title}
                  </Link>
                </>
              )}
            </nav>

            {linkedProgram && (
              <p className="text-xs font-bold uppercase tracking-widest text-blue-200 mb-3">
                {categoryLabel} · {linkedProgram.title}
              </p>
            )}

            <h1 className="font-heading text-3xl md:text-5xl lg:text-6xl font-black text-white leading-[1.12]">
              <RichText
                value={project.title}
                className="[&>p]:mb-0 [&_a]:text-white [&_a]:underline"
              />
            </h1>
          </ScrollReveal>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 lg:py-20 bg-brand-cream dark:bg-[#081021] overflow-hidden transition-colors">
        <div className="container mx-auto px-4 max-w-5xl space-y-10">
          {/* Project Description */}
          {(hasDescription || hasBenefits) && (
            <ScrollReveal variant="fade-up">
              <div className="bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-12">
                <h2 className="font-heading text-2xl md:text-3xl font-black text-gray-900 dark:text-white mb-2">
                  About This Project
                </h2>
                <div className="w-16 h-1.5 bg-brand-red rounded-full mb-8"></div>

                {hasDescription && (
                  <RichText
                    value={project.description}
                    className="text-gray-700 dark:text-slate-300 leading-relaxed text-base md:text-lg"
                  />
                )}

                {hasBenefits && (
                  <div
                    className={`${
                      hasDescription
                        ? 'mt-8 pt-6 border-t border-gray-100 dark:border-slate-800'
                        : ''
                    } text-sm md:text-base font-bold text-brand-blue dark:text-blue-300 flex items-start gap-2.5`}
                  >
                    <i className="fa-solid fa-chart-simple mt-1 shrink-0"></i>
                    <RichText
                      value={project.benefits}
                      className="[&>p]:mb-2 [&>p:last-child]:mb-0 [&_ul]:mb-0 [&_ol]:mb-0"
                    />
                  </div>
                )}
              </div>
            </ScrollReveal>
          )}

          {/* Multi-Image Photo Gallery */}
          {galleryImages.length > 0 && (
            <ScrollReveal variant="fade-up">
              <div className="bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-12">
                <PhotoGallery
                  images={galleryImages}
                  title="Project Gallery"
                  alt={project.titleText}
                />
              </div>
            </ScrollReveal>
          )}

          {/* Bottom Navigation */}
          <ScrollReveal
            variant="fade-up"
            className="pt-4 flex flex-wrap items-center justify-center gap-4"
          >
            <Link
              href="/projects"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full border-2 border-brand-blue dark:border-blue-400 text-brand-blue dark:text-blue-300 font-bold font-heading hover:bg-brand-blue hover:text-white dark:hover:bg-blue-500 dark:hover:border-blue-500 dark:hover:text-white transition-all shadow-sm"
            >
              <i className="fa-solid fa-arrow-left text-xs"></i>
              All Projects
            </Link>

            {linkedProgram && (
              <Link
                href={`/programs/${linkedProgram.slug}`}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-brand-blue text-white font-bold font-heading hover:bg-brand-red transition-all shadow-sm"
              >
                <span>Explore {linkedProgram.shortTitle || linkedProgram.title}</span>
                <i className="fa-solid fa-arrow-right text-xs"></i>
              </Link>
            )}
          </ScrollReveal>
        </div>
      </section>

      <VolunteerCTA />
    </>
  );
}
