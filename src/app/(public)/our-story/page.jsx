import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import VolunteerCTA from '@/components/VolunteerCTA';
import ImpactStats from '@/components/ImpactStats';
import SmartImage from '@/components/SmartImage';
import RichText from '@/components/RichText';
import CustomSectionsRenderer from '@/components/CustomSectionsRenderer';
import ScrollReveal from '@/components/animations/ScrollReveal';
import { ScrollStagger, ScrollStaggerItem } from '@/components/animations/ScrollStagger';
import {
  getGlobalContent,
  getHomeContent,
  getImpactContent,
  getStoryContent,
} from '@/lib/cmsServer';
import { getAdaptiveCardGridClass } from '@/lib/layoutUtils';

export const metadata = {
  title: 'Our Story | Helping Hearts NGO',
  description:
    'Helping Hearts began in 2009 as a group of engineering students in Coimbatore who wanted life to be about more than academics.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function OurStoryPage() {
  const [story, impact, home, globalConfig] = await Promise.all([
    getStoryContent(),
    getImpactContent(),
    getHomeContent(),
    getGlobalContent(),
  ]);

  const foundedYear = Number(globalConfig.foundedYear) || 2009;
  const yearsOfService = Math.max(1, new Date().getFullYear() - foundedYear);
  const impactCards = (
    Array.isArray(home.impactCards) ? home.impactCards : []
  ).filter((c) => c && (c.title?.trim() || c.description?.trim()));
  const team = [
    ...(story.leadership?.founder?.name ? [story.leadership.founder] : []),
    ...(Array.isArray(story.leadership?.trustees)
      ? story.leadership.trustees.filter((t) => t?.name)
      : []),
  ];
  const values = (Array.isArray(story.values) ? story.values : []).filter(
    (v) => v && (v.title?.trim() || v.description?.trim())
  );
  const hasMotto = Boolean(story.motto?.text || story.motto?.tagline);
  const hasMission = Boolean(story.mission?.text);
  const hasVision = Boolean(story.vision?.text);
  const historyImage = story.history?.image;

  return (
    <>
      <PageHeader
        eyebrow={story.header?.eyebrow || `Since ${foundedYear}`}
        title={story.header?.title || 'Our Story'}
        description={story.header?.description}
        breadcrumb="Our Story"
      />

      {/* How it began */}
      <section className="py-16 lg:py-24 bg-brand-cream dark:bg-[#081021] overflow-hidden transition-colors">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            {historyImage && (
              <ScrollReveal
                variant="fade-right"
                duration={0.7}
                className="w-full lg:w-1/2 relative"
              >
                <div className="relative h-[380px] md:h-[460px] rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white dark:border-slate-700 bg-brand-softblue dark:bg-[#142342]">
                  <SmartImage
                    src={historyImage}
                    alt="Helping Hearts volunteers with residents"
                    fill
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-cover"
                  />
                </div>
                <div className="absolute -bottom-6 -right-4 md:right-6 bg-white dark:bg-[#0f1c36] rounded-[2rem] shadow-xl border border-gray-100 dark:border-slate-700 px-8 py-6 text-center">
                  <p className="font-heading font-black text-4xl text-brand-blue dark:text-blue-300 leading-none tabular-nums">
                    {yearsOfService}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-2">
                    {story.history?.yearsLabel || 'Years of Service'}
                  </p>
                </div>
              </ScrollReveal>
            )}

            <ScrollReveal
              variant="fade-left"
              duration={0.7}
              delay={0.1}
              className={historyImage ? 'w-full lg:w-1/2' : 'w-full max-w-3xl mx-auto'}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-softblue dark:bg-[#142342] text-brand-blue dark:text-blue-300 font-bold text-xs uppercase tracking-widest mb-6">
                <span className="w-2 h-2 rounded-full bg-brand-red"></span>{' '}
                {story.history?.eyebrow || 'How It Began'}
              </div>

              <h2 className="font-heading text-3xl md:text-5xl font-black text-gray-900 dark:text-white mb-6 leading-tight">
                {story.history?.titlePrefix}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-blue to-brand-red dark:from-blue-300 dark:to-rose-400">
                  {story.history?.titleHighlight}
                </span>
              </h2>

              <RichText
                value={story.history?.body}
                className="text-gray-600 dark:text-slate-300 text-lg leading-relaxed"
              />
            </ScrollReveal>
          </div>

          {/* Mission & Vision */}
          {(hasMission || hasVision) && (
            <div
              className={`grid grid-cols-1 ${
                hasMission && hasVision ? 'md:grid-cols-2' : 'max-w-3xl mx-auto'
              } gap-8 mt-16`}
            >
              {hasMission && (
                <ScrollReveal
                  variant="fade-up"
                  className="bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 p-8 shadow-sm"
                >
                  <div className="w-12 h-12 rounded-2xl bg-brand-softblue dark:bg-blue-500/15 text-brand-blue dark:text-blue-300 flex items-center justify-center text-xl mb-5">
                    <i className="fa-solid fa-bullseye"></i>
                  </div>
                  <h3 className="font-heading text-2xl font-bold text-gray-900 dark:text-white mb-3">
                    {story.mission.title || 'Our Mission'}
                  </h3>
                  <p className="text-gray-600 dark:text-slate-300 leading-relaxed">
                    {story.mission.text}
                  </p>
                </ScrollReveal>
              )}

              {hasVision && (
                <ScrollReveal
                  variant="fade-up"
                  delay={0.1}
                  className="bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 p-8 shadow-sm"
                >
                  <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-500/15 text-brand-red dark:text-rose-400 flex items-center justify-center text-xl mb-5">
                    <i className="fa-solid fa-eye"></i>
                  </div>
                  <h3 className="font-heading text-2xl font-bold text-gray-900 dark:text-white mb-3">
                    {story.vision.title || 'Our Vision'}
                  </h3>
                  <p className="text-gray-600 dark:text-slate-300 leading-relaxed">
                    {story.vision.text}
                  </p>
                </ScrollReveal>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Motto, in the organisation's own words */}
      {hasMotto && (
        <section className="py-20 bg-gradient-to-br from-brand-blue to-[#07205c] dark:from-[#0b1c47] dark:to-[#040a18] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-white opacity-5 rounded-full translate-x-1/3 -translate-y-1/3"></div>
          <div className="absolute bottom-0 left-10 w-48 h-48 bg-brand-red opacity-20 rounded-full blur-3xl"></div>

          <div className="container mx-auto px-4 max-w-4xl relative z-10 text-center">
            <ScrollReveal variant="fade-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-white font-bold text-xs uppercase tracking-widest mb-8">
                <span className="w-2 h-2 rounded-full bg-brand-red"></span>{' '}
                {story.motto?.eyebrow || 'Our Motto'}
              </div>

              {story.motto?.text && (
                <p className="text-blue-50 text-lg md:text-xl leading-relaxed mb-10 font-light">
                  {story.motto.text}
                </p>
              )}

              {story.motto?.tagline && (
                <p className="font-heading text-2xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-300 to-brand-red">
                  {story.motto.tagline}
                </p>
              )}
            </ScrollReveal>
          </div>
        </section>
      )}

      <ImpactStats
        stats={impact.stats}
        title={impact.storyTitle || 'What We Have Achieved'}
        subtitle={
          impact.storySubtitle ||
          'Figures from across our rescue, shelter and healthcare programmes.'
        }
        className="py-16 lg:py-20 bg-brand-cream dark:bg-[#081021] transition-colors"
      />

      {/* Detailed impact breakdown */}
      {impactCards.length > 0 && (
        <section className="py-20 bg-white dark:bg-[#0d172c] border-y border-gray-100 dark:border-slate-800/80 overflow-hidden transition-colors">
          <div className="container mx-auto px-4 max-w-5xl">
            <ScrollReveal variant="fade-up" className="text-center mb-14">
              <h2 className="font-heading text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
                {story.workSectionTitle || 'The Work Itself'}
              </h2>
              <div className="w-16 h-2 bg-brand-red mx-auto rounded-full mb-6"></div>
            </ScrollReveal>

            <ScrollStagger className="space-y-6">
              {impactCards.map((card, index) => (
                <ScrollStaggerItem
                  key={card.id || card.title || index}
                  className="flex flex-col sm:flex-row gap-6 bg-brand-cream dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 p-8 group hover:shadow-xl dark:hover:shadow-black/40 transition-shadow duration-300"
                >
                  <div
                    className={`w-16 h-16 shrink-0 rounded-2xl flex items-center justify-center text-2xl transition-all duration-300 group-hover:scale-110 group-hover:text-white ${
                      index % 2 === 0
                        ? 'bg-brand-softblue text-brand-blue group-hover:bg-brand-blue dark:bg-blue-500/15 dark:text-blue-300 dark:group-hover:bg-blue-600'
                        : 'bg-red-50 text-brand-red group-hover:bg-brand-red dark:bg-red-500/15 dark:text-rose-400 dark:group-hover:bg-brand-red'
                    }`}
                  >
                    <i className={card.icon || 'fa-solid fa-heart'}></i>
                  </div>
                  <div>
                    <h3 className="font-heading text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      {card.title}
                    </h3>
                    <p className="text-gray-600 dark:text-slate-300 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </ScrollStaggerItem>
              ))}
            </ScrollStagger>
          </div>
        </section>
      )}

      {/* Who runs it */}
      {team.length > 0 && (
        <section className="py-20 bg-brand-cream dark:bg-[#081021] overflow-hidden transition-colors">
          <div className="container mx-auto px-4 max-w-5xl">
            <ScrollReveal variant="fade-up" className="text-center mb-14">
              <h2 className="font-heading text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
                {story.leadershipTitle || 'Who Runs Helping Hearts'}
              </h2>
              <div className="w-16 h-2 bg-brand-red mx-auto rounded-full"></div>
            </ScrollReveal>

            <ScrollStagger className={`${getAdaptiveCardGridClass(team.length)} gap-8`}>
              {team.map((person, index) => (
                <ScrollStaggerItem
                  key={person.id || `${person.name}-${index}`}
                  className="bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 text-center hover:-translate-y-2 transition-transform duration-300"
                >
                  {person.photo ? (
                    <div className="relative w-20 h-20 mx-auto rounded-full overflow-hidden mb-5 border-2 border-brand-softblue dark:border-slate-700">
                      <SmartImage
                        src={person.photo}
                        alt={person.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center text-3xl mb-5 ${
                        index === 0
                          ? 'bg-brand-red text-white'
                          : 'bg-brand-softblue dark:bg-blue-500/15 text-brand-blue dark:text-blue-300'
                      }`}
                    >
                      <i className="fa-solid fa-user-tie"></i>
                    </div>
                  )}
                  <h3 className="font-heading text-xl font-bold text-gray-900 dark:text-white mb-1">
                    {person.name}
                  </h3>
                  {person.role && (
                    <p className="text-xs text-brand-red dark:text-rose-400 font-bold uppercase tracking-widest">
                      {person.role}
                    </p>
                  )}
                </ScrollStaggerItem>
              ))}
            </ScrollStagger>
          </div>
        </section>
      )}

      {/* Values */}
      {values.length > 0 && (
        <section className="py-20 bg-white dark:bg-[#0d172c] overflow-hidden transition-colors">
          <div className="container mx-auto px-4 max-w-7xl">
            <ScrollReveal variant="fade-up" className="text-center mb-16">
              <h2 className="font-heading text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
                {story.valuesTitle || 'What We Stand For'}
              </h2>
              <div className="w-16 h-2 bg-brand-red mx-auto rounded-full mb-6"></div>
            </ScrollReveal>

            <ScrollStagger className={`${getAdaptiveCardGridClass(values.length)} gap-8`}>
              {values.map((value, index) => (
                <ScrollStaggerItem
                  key={value.id || value.title || index}
                  className="bg-brand-cream dark:bg-[#0f1c36] p-8 rounded-[2rem] border border-gray-100 dark:border-slate-800 hover:-translate-y-3 transition-transform duration-300 group"
                >
                  <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-6 transition-all duration-300 group-hover:scale-110 group-hover:text-white ${
                      index % 2 === 0
                        ? 'bg-brand-softblue text-brand-blue group-hover:bg-brand-blue dark:bg-blue-500/15 dark:text-blue-300 dark:group-hover:bg-blue-600'
                        : 'bg-red-50 text-brand-red group-hover:bg-brand-red dark:bg-red-500/15 dark:text-rose-400 dark:group-hover:bg-brand-red'
                    }`}
                  >
                    <i className={value.icon || 'fa-solid fa-heart'}></i>
                  </div>
                  <h3 className="font-heading text-2xl font-bold text-gray-900 dark:text-white mb-3">
                    {value.title}
                  </h3>
                  <p className="text-gray-600 dark:text-slate-300 leading-relaxed">
                    {value.description}
                  </p>
                </ScrollStaggerItem>
              ))}
            </ScrollStagger>

            <ScrollReveal variant="fade-up" delay={0.2} className="mt-14 text-center">
              <Link
                href={story.ctaHref || '/join-us'}
                className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full border-2 border-brand-red text-brand-red dark:text-rose-400 dark:border-rose-400 font-bold font-heading hover:bg-brand-red hover:text-white dark:hover:bg-brand-red dark:hover:border-brand-red dark:hover:text-white transition-all shadow-sm hover:-translate-y-1"
              >
                {story.ctaLabel || 'Become a Volunteer'}{' '}
                <i className="fa-solid fa-heart"></i>
              </Link>
            </ScrollReveal>
          </div>
        </section>
      )}

      <CustomSectionsRenderer sections={story.customSections} />

      <VolunteerCTA data={home.volunteerCta} />
    </>
  );
}
