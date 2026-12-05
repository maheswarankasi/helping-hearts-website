import Link from 'next/link';
import { notFound } from 'next/navigation';
import SmartImage from '@/components/SmartImage';
import RichText from '@/components/RichText';
import PhotoGallery from '@/components/PhotoGallery';
import VolunteerCTA from '@/components/VolunteerCTA';
import ScrollReveal from '@/components/animations/ScrollReveal';
import { getPathwayInfo, getProjectById } from '@/lib/projects';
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
    title: `${project.titleText} | Helping Hearts NGO`,
    description: project.descriptionText.slice(0, 160),
  };
}

export default async function ProjectDetailsPage({ params }) {
  const { id } = await params;
  const project = await getProjectById(id);

  // Welfare of Needy People projects are rendered inline on /programs only.
  if (!project || project.category === 'welfare_of_needy') {
    notFound();
  }

  const pathwayInfo = getPathwayInfo(project.pathway);
  const hasBenefits = !isRichEmpty(project.benefits);
  const galleryImages = project.images ?? [];

  return (
    <>
      {/* Hero Banner */}
      <section className="relative pt-36 pb-16 lg:pt-44 lg:pb-24 bg-brand-blue overflow-hidden">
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
              {pathwayInfo && (
                <>
                  <span className="text-white/40">/</span>
                  <Link
                    href={pathwayInfo.href}
                    className="hover:text-white transition"
                  >
                    {pathwayInfo.label}
                  </Link>
                </>
              )}
            </nav>

            {pathwayInfo && (
              <p className="text-xs font-bold uppercase tracking-widest text-blue-200 mb-3">
                Welfare of Homeless People · {pathwayInfo.label}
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
      <section className="py-16 lg:py-20 bg-brand-cream overflow-hidden">
        <div className="container mx-auto px-4 max-w-5xl space-y-10">
          {/* Project Description */}
          <ScrollReveal variant="fade-up">
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8 md:p-12">
              <h2 className="font-heading text-2xl md:text-3xl font-black text-gray-900 mb-2">
                About This Project
              </h2>
              <div className="w-16 h-1.5 bg-brand-red rounded-full mb-8"></div>

              <RichText
                value={project.description}
                className="text-gray-700 leading-relaxed text-base md:text-lg"
              />
            </div>
          </ScrollReveal>

          {/* Key Benefits */}
          {hasBenefits && (
            <ScrollReveal variant="fade-up">
              <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8 md:p-12">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-brand-softblue text-brand-blue flex items-center justify-center text-xl shrink-0">
                    <i className="fa-solid fa-circle-check"></i>
                  </div>
                  <div>
                    <h2 className="font-heading text-2xl md:text-3xl font-black text-gray-900">
                      Key Benefits & Impact
                    </h2>
                  </div>
                </div>

                <RichText
                  value={project.benefits}
                  className="text-gray-700 leading-relaxed text-base md:text-lg"
                />
              </div>
            </ScrollReveal>
          )}

          {/* Multi-Image Photo Gallery */}
          {galleryImages.length > 0 && (
            <ScrollReveal variant="fade-up">
              <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8 md:p-12">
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
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full border-2 border-brand-blue text-brand-blue font-bold font-heading hover:bg-brand-blue hover:text-white transition-all shadow-sm"
            >
              <i className="fa-solid fa-arrow-left text-xs"></i>
              All Projects
            </Link>

            {pathwayInfo && (
              <Link
                href={pathwayInfo.href}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-brand-blue text-white font-bold font-heading hover:bg-brand-red transition-all shadow-sm"
              >
                <span>Explore {pathwayInfo.shortLabel}</span>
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
