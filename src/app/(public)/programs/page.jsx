import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import SmartImage from '@/components/SmartImage';
import VolunteerCTA from '@/components/VolunteerCTA';
import EmptyState from '@/components/EmptyState';
import ScrollReveal from '@/components/animations/ScrollReveal';
import { ScrollStagger, ScrollStaggerItem } from '@/components/animations/ScrollStagger';
import ProgrammeCategoryTabs from '@/components/ProgrammeCategoryTabs';
import RichText from '@/components/RichText';
import { getShelters } from '@/lib/shelters';
import { getProjects } from '@/lib/projects';
import { getEvents } from '@/lib/events';
import {
  getCmsPrograms,
  getHomeContent,
  getImpactContent,
} from '@/lib/cmsServer';
import {
  getProgramCategories,
  matchesProgram,
  resolveProgram,
} from '@/lib/programs';
import { isRichEmpty } from '@/lib/richText';

export const metadata = {
  title: 'Our Programs & Shelter Models | Helping Hearts NGO',
  description:
    'From street rescue to long-term residential care, mid-term psychiatric rehabilitation, and livelihood skills, see how Helping Hearts supports homeless and needy individuals.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ProgramsPage() {
  const [allShelters, allProjects, allEvents, home, impact, cmsPrograms] =
    await Promise.all([
      getShelters(),
      getProjects(),
      getEvents(),
      getHomeContent(),
      getImpactContent(),
      getCmsPrograms(),
    ]);

  const programsPage = home.programsPage || {};
  const rescueBreakdown = impact.rescueBreakdown || {
    total: '',
    label: 'Rescued From Streets',
    detail: '',
    byGender: [],
    byCategory: [],
  };
  const rescueItems = [
    ...(Array.isArray(rescueBreakdown.byGender) ? rescueBreakdown.byGender : []),
    ...(Array.isArray(rescueBreakdown.byCategory) ? rescueBreakdown.byCategory : []),
  ].filter((item) => item && (item.value || item.label));
  const showRescueBreakdown = Boolean(rescueBreakdown.total || rescueItems.length > 0);

  const categories = getProgramCategories(cmsPrograms);

  const homelessPrograms = cmsPrograms.filter(
    (p) => p.category === 'welfare_of_homeless'
  );
  const needyPrograms = cmsPrograms.filter(
    (p) => p.category === 'welfare_of_needy'
  );
  const customCategories = categories.filter(
    (c) =>
      c.id !== 'welfare_of_homeless' &&
      c.id !== 'welfare_of_needy' &&
      Array.isArray(c.programs) &&
      c.programs.length > 0
  );

  const homelessProjects = allProjects.filter(
    (p) => p.category === 'welfare_of_homeless'
  );
  const needyProjects = allProjects.filter(
    (p) => p.category === 'welfare_of_needy'
  );

  const hasAnyProgramSection = Boolean(
    homelessPrograms.length > 0 ||
      needyPrograms.length > 0 ||
      needyProjects.length > 0 ||
      customCategories.length > 0
  );

  // Dynamically compute shelter tabs and counts from live programs
  const shelterTabPrograms = homelessPrograms.filter(
    (p) => p.slug !== 'emergency-care'
  );
  const shelterCounts = Object.fromEntries(
    cmsPrograms.map((prog) => [
      prog.id,
      allShelters.filter((s) => matchesProgram(s, prog)).length,
    ])
  );

  const totalNeedyCards = needyPrograms.length + needyProjects.length;

  return (
    <>
      <PageHeader
        eyebrow={programsPage.eyebrow || 'Our Programs'}
        title={programsPage.title || 'Two Programmes, One Goal'}
        description={programsPage.description}
        breadcrumb="Our Programs"
      />

      {!hasAnyProgramSection && (
        <section className="py-20 bg-brand-cream dark:bg-[#081021]">
          <div className="container mx-auto px-4 max-w-4xl">
            <EmptyState
              icon="fa-solid fa-hand-holding-heart"
              title="No programmes published yet"
              message="Programmes added from the Admin Dashboard will automatically appear here."
            />
          </div>
        </section>
      )}

      {/* Welfare of Homeless People */}
      {homelessPrograms.length > 0 && (
        <section className="py-16 lg:py-24 bg-brand-cream dark:bg-[#081021] overflow-hidden transition-colors">
          <div className="container mx-auto px-4 max-w-6xl">
            <ScrollReveal variant="fade-up" className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-softblue dark:bg-[#142342] text-brand-blue dark:text-blue-300 font-bold text-xs uppercase tracking-widest mb-6">
                <span className="w-2 h-2 rounded-full bg-brand-red"></span>{' '}
                {programsPage.homelessEyebrow || 'Homeless Welfare Programme'}
              </div>
              <h2 className="font-heading text-3xl md:text-5xl font-black text-gray-900 dark:text-white mb-6 leading-tight">
                {programsPage.homelessTitle || 'Welfare of Homeless People'}
              </h2>
              {programsPage.homelessDescription && (
                <p className="text-lg text-gray-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
                  {programsPage.homelessDescription}
                </p>
              )}
            </ScrollReveal>

            {/* Dynamic Shelter Categories Quick Switcher Tabs */}
            {shelterTabPrograms.length > 0 && (
              <ScrollReveal variant="fade-up" className="mb-14">
                <div className="text-center mb-3">
                  <p className="text-xs font-bold text-gray-400 dark:text-slate-400 uppercase tracking-widest">
                    Our Shelter Categories — Click to view facilities &amp; impact
                  </p>
                </div>
                <ProgrammeCategoryTabs
                  programs={shelterTabPrograms}
                  shelterCounts={shelterCounts}
                />
              </ScrollReveal>
            )}

            {/* Rescue breakdown */}
            {showRescueBreakdown && (
              <ScrollReveal variant="zoom-in" duration={0.65} className="mb-16">
                <div className="bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-10">
                  <div className="flex flex-col md:flex-row md:items-center gap-8">
                    {rescueBreakdown.total && (
                      <div className="shrink-0 text-center md:text-left md:border-r md:border-gray-100 dark:md:border-slate-800 md:pr-10">
                        <p className="font-heading font-black text-5xl text-brand-blue dark:text-blue-300 leading-none tabular-nums">
                          {rescueBreakdown.total}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-2">
                          {rescueBreakdown.label || 'Rescued From Streets'}
                        </p>
                      </div>
                    )}
                    {rescueItems.length > 0 && (
                      <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-6">
                        {rescueItems.map((item) => (
                          <div key={item.label} className="text-center sm:text-left">
                            <p className="font-heading font-black text-2xl text-gray-900 dark:text-white tabular-nums">
                              {item.value}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-slate-400 font-semibold uppercase tracking-wide mt-1">
                              {item.label}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {rescueBreakdown.detail && (
                    <p className="text-sm text-gray-400 dark:text-slate-400 mt-6">
                      {rescueBreakdown.detail}
                    </p>
                  )}
                </div>
              </ScrollReveal>
            )}

            {/* Dynamic Homeless Welfare Care Pathways */}
            <div className="space-y-16">
              {homelessPrograms.map((area, index) => {
                const isEven = index % 2 === 0;
                const categoryUrl = `/programs/${area.slug}`;
                const stepLabel = area.step || String(index + 1).padStart(2, '0');
                const summaryText = area.shortDescription || area.tagline || '';

                const linkedSheltersCount = allShelters.filter((s) =>
                  matchesProgram(s, area)
                ).length;
                const linkedProjectsCount = allProjects.filter((p) =>
                  matchesProgram(p, area)
                ).length;
                const linkedEventsCount = allEvents.filter((ev) =>
                  matchesProgram(ev, area)
                ).length;

                const linkedSummary = [
                  linkedSheltersCount > 0
                    ? `${linkedSheltersCount} ${
                        linkedSheltersCount === 1 ? 'Shelter' : 'Shelters'
                      }`
                    : null,
                  linkedProjectsCount > 0
                    ? `${linkedProjectsCount} ${
                        linkedProjectsCount === 1 ? 'Project' : 'Projects'
                      }`
                    : null,
                  linkedEventsCount > 0
                    ? `${linkedEventsCount} ${
                        linkedEventsCount === 1 ? 'Event' : 'Events'
                      }`
                    : null,
                ].filter(Boolean);

                return (
                  <div
                    key={area.id || area.slug}
                    className={`flex flex-col ${
                      isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'
                    } items-center gap-10 lg:gap-14 bg-white/80 dark:bg-[#0f1c36] backdrop-blur-xs p-6 md:p-10 rounded-[2.5rem] border border-gray-100/80 dark:border-slate-800 shadow-xs hover:shadow-lg dark:hover:shadow-black/40 transition-all duration-300`}
                  >
                    <ScrollReveal
                      variant={isEven ? 'fade-right' : 'fade-left'}
                      duration={0.65}
                      className="w-full lg:w-5/12 relative"
                    >
                      <Link
                        href={categoryUrl}
                        aria-label={`Open ${area.title}`}
                        className="group block relative h-64 md:h-80 rounded-[2rem] overflow-hidden shadow-xl border-4 border-white dark:border-slate-700 cursor-pointer bg-gray-100 dark:bg-[#142342]"
                      >
                        {area.image ? (
                          <SmartImage
                            src={area.image}
                            alt={area.imageAlt || area.title || ''}
                            fill
                            sizes="(max-width: 1024px) 100vw, 480px"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-slate-600">
                            <i className="fa-solid fa-hand-holding-heart text-5xl"></i>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-brand-blue/0 group-hover:bg-brand-blue/25 transition-colors flex items-center justify-center">
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/95 text-brand-blue font-bold text-xs uppercase px-4 py-2 rounded-full shadow-lg">
                            View Details &amp; Facilities
                          </span>
                        </div>
                      </Link>

                      <div className="absolute -top-4 -left-2 w-14 h-14 rounded-2xl bg-brand-blue dark:bg-blue-600 text-white font-heading font-black text-xl flex items-center justify-center shadow-lg tabular-nums">
                        {stepLabel}
                      </div>
                    </ScrollReveal>

                    <ScrollReveal
                      variant={isEven ? 'fade-left' : 'fade-right'}
                      duration={0.65}
                      delay={0.1}
                      className="w-full lg:w-7/12"
                    >
                      <h3 className="font-heading text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4 hover:text-brand-blue dark:hover:text-blue-300 transition">
                        <Link href={categoryUrl}>{area.title}</Link>
                      </h3>

                      {summaryText ? (
                        <p className="text-gray-600 dark:text-slate-300 leading-relaxed mb-5">
                          {summaryText}
                        </p>
                      ) : (
                        <RichText
                          value={area.description}
                          className="text-gray-600 dark:text-slate-300 leading-relaxed mb-5"
                        />
                      )}

                      {Array.isArray(area.services) && area.services.length > 0 && (
                        <ul className="space-y-3 mb-6">
                          {area.services.map((service) => (
                            <li key={service.title} className="flex gap-3">
                              <i className="fa-solid fa-circle-check text-brand-red dark:text-rose-400 mt-1 shrink-0"></i>
                              <span className="text-gray-600 dark:text-slate-300">
                                <span className="font-semibold text-gray-800 dark:text-white">
                                  {service.title}:
                                </span>{' '}
                                {service.description}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {area.beneficiaries ? (
                        <p className="text-sm font-bold text-brand-blue dark:text-blue-300 flex items-center gap-2 mb-5">
                          <i className="fa-solid fa-chart-simple"></i>
                          {area.beneficiaries}
                        </p>
                      ) : (
                        !isRichEmpty(area.benefits) && (
                          <div className="text-sm font-bold text-brand-blue dark:text-blue-300 flex items-start gap-2 mb-5">
                            <i className="fa-solid fa-chart-simple mt-1 shrink-0"></i>
                            <RichText
                              value={area.benefits}
                              className="[&>p]:mb-1 [&>p:last-child]:mb-0 [&_ul]:mb-0 [&_ol]:mb-0"
                            />
                          </div>
                        )
                      )}

                      {linkedSummary.length > 0 && (
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400 mb-5 flex items-center gap-2">
                          <i className="fa-solid fa-link text-brand-blue dark:text-blue-300"></i>
                          <span>{linkedSummary.join(' · ')}</span>
                        </p>
                      )}

                      <div className="pt-2">
                        <Link
                          href={categoryUrl}
                          className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-blue dark:bg-blue-600 text-white text-sm font-bold hover:bg-brand-red transition-all shadow-sm hover:shadow-md"
                        >
                          <span>Learn more</span>
                          <i className="fa-solid fa-arrow-right text-xs pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
                        </Link>
                      </div>
                    </ScrollReveal>
                  </div>
                );
              })}
            </div>

            {/* Link to Homeless Welfare Field Projects — only shown when projects exist */}
            {homelessProjects.length > 0 && (
              <ScrollReveal variant="fade-up" className="mt-14">
                <div className="bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-sm p-7 md:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-brand-red dark:text-rose-400 mb-1.5">
                      Field Initiatives Across Care Pathways
                    </p>
                    <h3 className="font-heading text-2xl font-black text-gray-900 dark:text-white">
                      Explore Our Homeless Welfare Projects
                    </h3>
                    <p className="text-gray-600 dark:text-slate-300 text-sm md:text-base mt-1.5 max-w-2xl">
                      Browse active projects, recovery stories, and photo galleries mapped across our care pathways.
                    </p>
                  </div>
                  <Link
                    href="/projects"
                    className="group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-brand-blue dark:bg-blue-600 text-white text-sm font-bold hover:bg-brand-red transition-all shadow-sm shrink-0"
                  >
                    <span>View Projects ({homelessProjects.length})</span>
                    <i className="fa-solid fa-arrow-right text-xs pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
                  </Link>
                </div>
              </ScrollReveal>
            )}
          </div>
        </section>
      )}

      {/* Welfare of Needy People */}
      {totalNeedyCards > 0 && (
        <section
          id="welfare-of-needy"
          className="py-16 lg:py-24 bg-white dark:bg-[#0d172c] border-y border-gray-100 dark:border-slate-800/80 overflow-hidden transition-colors"
        >
          <div className="container mx-auto px-4 max-w-6xl">
            <ScrollReveal variant="fade-up" className="text-center mb-14">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-50 dark:bg-red-500/15 text-brand-red dark:text-rose-300 font-bold text-xs uppercase tracking-widest mb-6">
                <span className="w-2 h-2 rounded-full bg-brand-blue dark:bg-blue-400"></span>{' '}
                {programsPage.needyEyebrow || 'Public Healthcare Access'}
              </div>
              <h2 className="font-heading text-3xl md:text-5xl font-black text-gray-900 dark:text-white mb-6 leading-tight">
                {programsPage.needyTitle || 'Welfare of Needy People'}
              </h2>
              {programsPage.needyDescription && (
                <p className="text-lg text-gray-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
                  {programsPage.needyDescription}
                </p>
              )}
            </ScrollReveal>

            <ScrollStagger
              className={`grid grid-cols-1 ${
                totalNeedyCards === 1 ? 'max-w-2xl mx-auto' : 'md:grid-cols-2'
              } gap-8`}
            >
              {/* CMS-managed Healthcare Initiatives under Welfare of Needy People */}
              {needyPrograms.map((initiative) => {
                const hasRichDesc = !isRichEmpty(initiative.description);
                const statLine = initiative.stat || initiative.beneficiaries;
                const hasRichBenefits = !isRichEmpty(initiative.benefits);

                return (
                  <ScrollStaggerItem
                    key={initiative.id || initiative.title}
                    className="bg-brand-cream dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 overflow-hidden hover:shadow-xl dark:hover:shadow-black/40 transition-shadow duration-300 flex flex-col"
                  >
                    {initiative.image && (
                      <div className="relative h-48 bg-gray-100 dark:bg-[#142342]">
                        <SmartImage
                          src={initiative.image}
                          alt={initiative.imageAlt || initiative.title || ''}
                          fill
                          sizes="(max-width: 768px) 100vw, 480px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="p-7 flex-1 flex flex-col">
                      <h3 className="font-heading text-xl font-bold text-gray-900 dark:text-white mb-2">
                        {initiative.title}
                      </h3>
                      {hasRichDesc ? (
                        <RichText
                          value={initiative.description}
                          className="text-gray-600 dark:text-slate-300 leading-relaxed mb-4 grow"
                        />
                      ) : (
                        initiative.shortDescription && (
                          <p className="text-gray-600 dark:text-slate-300 leading-relaxed mb-4 grow">
                            {initiative.shortDescription}
                          </p>
                        )
                      )}

                      {statLine ? (
                        <p className="text-sm font-bold text-brand-blue dark:text-blue-300 flex items-center gap-2">
                          <i className="fa-solid fa-chart-simple"></i>
                          {statLine}
                        </p>
                      ) : (
                        hasRichBenefits && (
                          <div className="text-sm font-bold text-brand-blue dark:text-blue-300 flex items-start gap-2">
                            <i className="fa-solid fa-chart-simple mt-1 shrink-0"></i>
                            <RichText
                              value={initiative.benefits}
                              className="[&>p]:mb-1 [&>p:last-child]:mb-0 [&_ul]:mb-0 [&_ol]:mb-0"
                            />
                          </div>
                        )
                      )}
                    </div>
                  </ScrollStaggerItem>
                );
              })}

              {/* Dynamic Firestore Projects under Welfare of Needy People (inline only, no detail page) */}
              {needyProjects.map((project) => {
                const hasBenefits = !isRichEmpty(project.benefits);
                const linkedProgram = resolveProgram(needyPrograms, project);
                return (
                  <ScrollStaggerItem
                    key={project.id}
                    className="bg-brand-cream dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 overflow-hidden hover:shadow-xl dark:hover:shadow-black/40 transition-shadow duration-300 flex flex-col"
                  >
                    {project.image && (
                      <div className="relative h-56 w-full bg-gray-100 dark:bg-[#142342]">
                        <SmartImage
                          src={project.image}
                          alt={project.titleText || ''}
                          fill
                          sizes="(max-width: 768px) 100vw, 540px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="p-7 flex-1 flex flex-col">
                      {linkedProgram && (
                        <p className="text-xs font-bold uppercase tracking-wider text-brand-red dark:text-rose-400 mb-1.5">
                          {linkedProgram.title}
                        </p>
                      )}
                      <h3 className="font-heading text-xl font-bold text-gray-900 dark:text-white mb-3 leading-snug">
                        <RichText
                          value={project.title}
                          className="[&>p]:mb-0"
                        />
                      </h3>

                      <RichText
                        value={project.description}
                        className="text-gray-600 dark:text-slate-300 leading-relaxed text-sm md:text-base mb-5 grow"
                      />

                      {hasBenefits && (
                        <div className="text-sm font-bold text-brand-blue dark:text-blue-300 flex items-start gap-2">
                          <i className="fa-solid fa-chart-simple mt-1 shrink-0"></i>
                          <RichText
                            value={project.benefits}
                            className="[&>p]:mb-1 [&>p:last-child]:mb-0 [&_ul]:mb-0 [&_ol]:mb-0"
                          />
                        </div>
                      )}
                    </div>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStagger>
          </div>
        </section>
      )}

      {/* Any Custom Program Categories added dynamically in Website CMS */}
      {customCategories.map((cat, catIdx) => (
        <section
          key={cat.id}
          id={`category-${cat.id}`}
          className={`py-16 lg:py-24 transition-colors ${
            catIdx % 2 === 0
              ? 'bg-brand-cream dark:bg-[#081021]'
              : 'bg-white dark:bg-[#0d172c] border-y border-gray-100 dark:border-slate-800/80'
          } overflow-hidden`}
        >
          <div className="container mx-auto px-4 max-w-6xl">
            <ScrollReveal variant="fade-up" className="text-center mb-14">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-softblue dark:bg-[#142342] text-brand-blue dark:text-blue-300 font-bold text-xs uppercase tracking-widest mb-6">
                <span className="w-2 h-2 rounded-full bg-brand-red"></span>{' '}
                {cat.eyebrow || cat.label}
              </div>
              <h2 className="font-heading text-3xl md:text-5xl font-black text-gray-900 dark:text-white mb-6 leading-tight">
                {cat.label}
              </h2>
              {cat.description && (
                <p className="text-lg text-gray-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
                  {cat.description}
                </p>
              )}
            </ScrollReveal>

            <ScrollStagger
              className={`grid grid-cols-1 ${
                cat.programs.length === 1 ? 'max-w-2xl mx-auto' : 'md:grid-cols-2'
              } gap-8`}
            >
              {cat.programs.map((prog) => {
                const progUrl = `/programs/${prog.slug}`;
                const hasRichDesc = !isRichEmpty(prog.description);
                const hasRichBenefits = !isRichEmpty(prog.benefits);
                const linkedSheltersCount = allShelters.filter((s) =>
                  matchesProgram(s, prog)
                ).length;
                const linkedProjectsCount = allProjects.filter((p) =>
                  matchesProgram(p, prog)
                ).length;
                const linkedEventsCount = allEvents.filter((ev) =>
                  matchesProgram(ev, prog)
                ).length;

                const linkedSummary = [
                  linkedSheltersCount > 0
                    ? `${linkedSheltersCount} ${
                        linkedSheltersCount === 1 ? 'Shelter' : 'Shelters'
                      }`
                    : null,
                  linkedProjectsCount > 0
                    ? `${linkedProjectsCount} ${
                        linkedProjectsCount === 1 ? 'Project' : 'Projects'
                      }`
                    : null,
                  linkedEventsCount > 0
                    ? `${linkedEventsCount} ${
                        linkedEventsCount === 1 ? 'Event' : 'Events'
                      }`
                    : null,
                ].filter(Boolean);

                return (
                  <ScrollStaggerItem
                    key={prog.id}
                    className="bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-xl dark:hover:shadow-black/40 transition-shadow duration-300 flex flex-col"
                  >
                    {prog.image && (
                      <Link
                        href={progUrl}
                        className="relative h-52 block overflow-hidden bg-gray-100 dark:bg-[#142342]"
                      >
                        <SmartImage
                          src={prog.image}
                          alt={prog.imageAlt || prog.title || ''}
                          fill
                          sizes="(max-width: 768px) 100vw, 540px"
                          className="object-cover hover:scale-105 transition-transform duration-500"
                        />
                      </Link>
                    )}
                    <div className="p-7 flex-1 flex flex-col">
                      <h3 className="font-heading text-2xl font-bold text-gray-900 dark:text-white mb-3 hover:text-brand-blue dark:hover:text-blue-300 transition">
                        <Link href={progUrl}>{prog.title}</Link>
                      </h3>

                      {prog.shortDescription ? (
                        <p className="text-gray-600 dark:text-slate-300 leading-relaxed mb-4 grow">
                          {prog.shortDescription}
                        </p>
                      ) : (
                        hasRichDesc && (
                          <RichText
                            value={prog.description}
                            className="text-gray-600 dark:text-slate-300 leading-relaxed mb-4 grow"
                          />
                        )
                      )}

                      {prog.beneficiaries ? (
                        <p className="text-sm font-bold text-brand-blue dark:text-blue-300 flex items-center gap-2 mb-4">
                          <i className="fa-solid fa-chart-simple"></i>
                          {prog.beneficiaries}
                        </p>
                      ) : (
                        hasRichBenefits && (
                          <div className="text-sm font-bold text-brand-blue dark:text-blue-300 flex items-start gap-2 mb-4">
                            <i className="fa-solid fa-chart-simple mt-1 shrink-0"></i>
                            <RichText
                              value={prog.benefits}
                              className="[&>p]:mb-1 [&>p:last-child]:mb-0 [&_ul]:mb-0 [&_ol]:mb-0"
                            />
                          </div>
                        )
                      )}

                      {linkedSummary.length > 0 && (
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400 mb-4 flex items-center gap-2">
                          <i className="fa-solid fa-link text-brand-blue dark:text-blue-300"></i>
                          <span>{linkedSummary.join(' · ')}</span>
                        </p>
                      )}

                      <div className="pt-3 mt-auto border-t border-gray-100 dark:border-slate-800">
                        <Link
                          href={progUrl}
                          className="group inline-flex items-center gap-2 text-sm font-bold text-brand-blue dark:text-blue-300 hover:text-brand-red dark:hover:text-rose-400 transition"
                        >
                          <span>Learn more</span>
                          <i className="fa-solid fa-arrow-right text-xs pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
                        </Link>
                      </div>
                    </div>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStagger>
          </div>
        </section>
      ))}

      <VolunteerCTA data={home.volunteerCta} />
    </>
  );
}
