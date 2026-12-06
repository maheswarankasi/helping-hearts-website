import Link from 'next/link';
import { notFound } from 'next/navigation';
import PhotoGallery from '@/components/PhotoGallery';
import SmartImage from '@/components/SmartImage';
import RichText from '@/components/RichText';
import { isRichEmpty, toPlainText } from '@/lib/richText';
import VolunteerCTA from '@/components/VolunteerCTA';
import ScrollReveal from '@/components/animations/ScrollReveal';
import { getEventById } from '@/lib/events';
import { getCmsPrograms } from '@/lib/cmsServer';
import { resolveProgram } from '@/lib/programs';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const event = await getEventById(id);

  if (!event) return { title: 'Event not found | Helping Hearts NGO' };

  return {
    title: `${event.title} | Helping Hearts NGO`,
    description: toPlainText(event.summary).slice(0, 160),
  };
}

export default async function EventDetailsPage({ params }) {
  const { id } = await params;
  const [event, allPrograms] = await Promise.all([
    getEventById(id),
    getCmsPrograms(),
  ]);

  if (!event) notFound();

  const linkedProgram = resolveProgram(allPrograms, event);
  const galleryImages = Array.isArray(event.images)
    ? event.images.filter(Boolean)
    : [];
  const sponsorLogos = Array.isArray(event.sponsorLogos)
    ? event.sponsorLogos.filter(Boolean)
    : [];

  const aboutValue = event.description || event.summary;
  const hasAbout = !isRichEmpty(aboutValue);
  const hasImpact = !isRichEmpty(event.impact);
  const hasChiefGuest = !isRichEmpty(event.chiefGuest);
  const hasSponsorNames = !isRichEmpty(event.sponsors);
  const hasSponsors = hasSponsorNames || sponsorLogos.length > 0;
  const twoColDetails = hasImpact && hasChiefGuest;

  return (
    <>
      {/* Hero banner uses the first uploaded photo */}
      <section className="relative pt-36 pb-16 lg:pt-44 lg:pb-24 bg-brand-blue dark:bg-[#061028] overflow-hidden">
        {event.image && (
          <SmartImage
            src={event.image}
            alt={event.title}
            fill
            priority
            sizes="100vw"
            quality={60}
            className="object-cover"
          />
        )}
        <div className="absolute inset-0 hero-overlay"></div>

        <div className="container mx-auto px-4 max-w-5xl relative z-10">
          <ScrollReveal variant="fade-up">
            <nav className="text-sm text-blue-100 font-medium mb-6">
              <Link href="/" className="hover:text-white transition">
                Home
              </Link>
              <span className="mx-2 text-white/40">/</span>
              <Link href="/events" className="hover:text-white transition">
                Events
              </Link>
            </nav>

            <div className="flex flex-wrap items-center gap-3 mb-6">
              {linkedProgram && (
                <Link
                  href={`/programs/${linkedProgram.slug}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/25 bg-white/15 backdrop-blur-md text-white font-bold text-xs uppercase tracking-widest hover:bg-white/25 transition"
                >
                  <i className="fa-solid fa-layer-group text-brand-red"></i>{' '}
                  {linkedProgram.title}
                </Link>
              )}
              {event.dateLabel && (
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-white font-bold text-xs uppercase tracking-widest">
                  <i className="fa-solid fa-calendar-day text-brand-red"></i>{' '}
                  {event.dateLabel}
                </span>
              )}
              {event.location && (
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-white font-bold text-xs uppercase tracking-widest">
                  <i className="fa-solid fa-location-dot text-brand-red"></i>{' '}
                  {event.location}
                </span>
              )}
            </div>

            <h1 className="font-heading text-4xl md:text-6xl font-black text-white leading-[1.1]">
              {event.title}
            </h1>
          </ScrollReveal>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-brand-cream dark:bg-[#081021] overflow-hidden transition-colors">
        <div className="container mx-auto px-4 max-w-5xl">
          {hasAbout && (
            <ScrollReveal variant="fade-up">
              <div className="bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-12">
                <h2 className="font-heading text-3xl font-black text-gray-900 dark:text-white mb-2">
                  About This Event
                </h2>
                <div className="w-16 h-2 bg-brand-red rounded-full mb-8"></div>

                <RichText
                  value={aboutValue}
                  className="text-gray-600 dark:text-slate-300 leading-relaxed text-lg"
                />
              </div>
            </ScrollReveal>
          )}

          {/* Impact, chief guest and sponsors adapt cleanly to available fields */}
          {(hasImpact || hasChiefGuest || hasSponsors) && (
            <div
              className={`${hasAbout ? 'mt-8' : ''} grid grid-cols-1 ${
                twoColDetails ? 'md:grid-cols-2' : ''
              } gap-8`}
            >
              {hasImpact && (
                <ScrollReveal variant="fade-right">
                  <div className="bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-10 h-full">
                    <div className="w-14 h-14 rounded-2xl bg-brand-softblue dark:bg-[#142342] text-brand-blue dark:text-blue-300 flex items-center justify-center text-2xl mb-5">
                      <i className="fa-solid fa-hand-holding-heart"></i>
                    </div>
                    <h2 className="font-heading text-2xl font-black text-gray-900 dark:text-white mb-2">
                      Impact / Beneficiaries
                    </h2>
                    <div className="w-12 h-1.5 bg-brand-red rounded-full mb-6"></div>
                    <RichText
                      value={event.impact}
                      className="text-gray-600 dark:text-slate-300 leading-relaxed"
                    />
                  </div>
                </ScrollReveal>
              )}

              {hasChiefGuest && (
                <ScrollReveal variant="fade-left">
                  <div className="bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-10 h-full">
                    <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-rose-950/50 text-brand-red dark:text-rose-400 flex items-center justify-center text-2xl mb-5">
                      <i className="fa-solid fa-user-tie"></i>
                    </div>
                    <h2 className="font-heading text-2xl font-black text-gray-900 dark:text-white mb-2">
                      Chief Guest
                    </h2>
                    <div className="w-12 h-1.5 bg-brand-red rounded-full mb-6"></div>
                    <RichText
                      value={event.chiefGuest}
                      className="text-gray-600 dark:text-slate-300 leading-relaxed"
                    />
                  </div>
                </ScrollReveal>
              )}

              {hasSponsors && (
                <ScrollReveal
                  variant="fade-up"
                  className={twoColDetails ? 'md:col-span-2' : ''}
                >
                  <div className="bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-10">
                    <div className="w-14 h-14 rounded-2xl bg-brand-softblue dark:bg-[#142342] text-brand-blue dark:text-blue-300 flex items-center justify-center text-2xl mb-5">
                      <i className="fa-solid fa-handshake-angle"></i>
                    </div>
                    <h2 className="font-heading text-2xl font-black text-gray-900 dark:text-white mb-2">
                      Event Partners
                    </h2>
                    <div className="w-12 h-1.5 bg-brand-red rounded-full mb-6"></div>

                    {hasSponsorNames && (
                      <RichText
                        value={event.sponsors}
                        className="text-gray-600 dark:text-slate-300 leading-relaxed"
                      />
                    )}

                    {sponsorLogos.length > 0 && (
                      <div className="flex flex-wrap items-center gap-6 mt-8">
                        {sponsorLogos.map((logo, index) => (
                          <div
                            key={`${logo}-${index}`}
                            className="relative h-16 w-36 dark:bg-white/95 dark:rounded-xl dark:p-2"
                          >
                            <SmartImage
                              src={logo}
                              alt={`Event Partner ${index + 1}`}
                              fill
                              sizes="144px"
                              className="object-contain p-1"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </ScrollReveal>
              )}
            </div>
          )}

          {galleryImages.length > 0 && (
            <ScrollReveal variant="fade-up" className="mt-14">
              <div className="bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-12">
                <PhotoGallery
                  images={galleryImages}
                  title="Event Gallery"
                  alt={event.title}
                />
              </div>
            </ScrollReveal>
          )}

          <ScrollReveal variant="fade-up" className="mt-14 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/events"
              className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full border-2 border-brand-blue dark:border-blue-400 text-brand-blue dark:text-blue-300 font-bold font-heading hover:bg-brand-blue hover:text-white dark:hover:bg-blue-500 dark:hover:border-blue-500 dark:hover:text-white transition-all shadow-sm hover:-translate-y-1"
            >
              <i className="fa-solid fa-arrow-left"></i> Back to All Events
            </Link>
            {linkedProgram && (
              <Link
                href={`/programs/${linkedProgram.slug}`}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-brand-blue text-white font-bold font-heading hover:bg-brand-red transition-all shadow-sm hover:-translate-y-1"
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
