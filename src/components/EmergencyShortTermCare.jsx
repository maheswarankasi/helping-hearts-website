import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import SmartImage from '@/components/SmartImage';
import VolunteerCTA from '@/components/VolunteerCTA';
import ScrollReveal from '@/components/animations/ScrollReveal';
import { ScrollStagger, ScrollStaggerItem } from '@/components/animations/ScrollStagger';
import { emergencyCareProgramme } from '@/lib/emergencyCareData';
import PathwayProjectsSection from '@/components/PathwayProjectsSection';
import PathwayEventsSection from '@/components/PathwayEventsSection';
import ProgrammeSheltersGrid from '@/components/ProgrammeSheltersGrid';
import RichText from '@/components/RichText';
import { isRichEmpty } from '@/lib/richText';
import {
  getAdaptiveCardGridClass,
  getAdaptiveMetricGridClass,
} from '@/lib/layoutUtils';

/**
 * Dedicated, responsive component for the "Emergency Care & Short-Term Care" programme.
 */
export default function EmergencyShortTermCare({
  program = null,
  projects = [],
  events = [],
  shelters = [],
  ctaData = null,
}) {
  const merged = {
    ...emergencyCareProgramme,
    ...(program || {}),
    helpline: {
      ...emergencyCareProgramme.helpline,
      ...(program?.helpline || {}),
    },
    services:
      Array.isArray(program?.services) && program.services.length > 0
        ? program.services
        : emergencyCareProgramme.services,
    facilities:
      Array.isArray(program?.facilities) && program.facilities.length > 0
        ? program.facilities
        : emergencyCareProgramme.facilities,
    impactMetrics:
      Array.isArray(program?.impactMetrics) && program.impactMetrics.length > 0
        ? program.impactMetrics
        : emergencyCareProgramme.impactMetrics,
    demographicBreakdown:
      program?.demographicBreakdown ||
      emergencyCareProgramme.demographicBreakdown,
  };

  const {
    title,
    tagline,
    overview,
    description,
    benefits,
    concludingNote,
    image,
    imageAlt,
    helpline = {},
    services = [],
    facilities = [],
    impactMetrics = [],
    demographicBreakdown,
  } = merged;
  const hasRichDesc = !isRichEmpty(description);
  const hasRichBenefits = !isRichEmpty(benefits);
  const hasImage = Boolean(image && String(image).trim());
  const byGender = Array.isArray(demographicBreakdown?.byGender)
    ? demographicBreakdown.byGender
    : [];
  const byCondition = Array.isArray(demographicBreakdown?.byCondition)
    ? demographicBreakdown.byCondition
    : [];

  return (
    <>
      <PageHeader
        eyebrow="Homeless Welfare Programme · Step 01"
        title={title}
        description={tagline}
        breadcrumb={title}
      />

      <div className="bg-brand-cream dark:bg-[#081021] min-h-screen py-12 lg:py-20 transition-colors">
        <div className="container mx-auto px-4 max-w-6xl space-y-16">
          {/* Quick Back & Emergency Helpline Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 md:p-6 bg-white dark:bg-[#0f1c36] rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs">
            <Link
              href="/programs"
              className="group inline-flex items-center gap-2 text-sm font-bold text-gray-600 dark:text-slate-300 hover:text-brand-blue dark:hover:text-blue-300 transition-colors"
            >
              <i className="fa-solid fa-arrow-left text-xs transition-transform group-hover:-translate-x-1 shrink-0"></i>
              <span>Back to Programs</span>
            </Link>

            {(helpline.phone || helpline.altPhone) && (
              <div className="flex flex-wrap items-center gap-3">
                {helpline.title && (
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-red dark:text-rose-400 flex items-center gap-1.5">
                    <i className="fa-solid fa-circle-exclamation"></i>
                    {helpline.title}:
                  </span>
                )}
                {helpline.phone && (
                  <a
                    href={`tel:${String(helpline.phone).replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 dark:bg-red-500/15 text-brand-red dark:text-rose-300 text-xs md:text-sm font-black hover:bg-brand-red hover:text-white transition-colors"
                  >
                    <i className="fa-solid fa-phone text-xs"></i>
                    {helpline.phone}
                  </a>
                )}
                {helpline.altPhone && (
                  <a
                    href={`tel:${String(helpline.altPhone).replace(/\s+/g, '')}`}
                    className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gray-100 dark:bg-[#142342] text-gray-800 dark:text-slate-200 text-xs md:text-sm font-bold hover:bg-brand-blue hover:text-white transition-colors"
                  >
                    <i className="fa-solid fa-phone text-xs"></i>
                    {helpline.altPhone}
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Core Overview & Hero Narrative */}
          <ScrollReveal
            variant="fade-up"
            className="bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 p-8 md:p-12 shadow-sm"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className={`${hasImage ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-6`}>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-red-50 dark:bg-red-500/15 text-brand-red dark:text-rose-300 border border-red-200 dark:border-rose-500/30">
                  <i className="fa-solid fa-truck-medical"></i>
                  Frontline Crisis Intervention
                </div>

                <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-black text-gray-900 dark:text-white leading-tight">
                  {title}
                </h1>

                {tagline && (
                  <p className="text-lg md:text-xl text-gray-800 dark:text-slate-200 font-semibold leading-relaxed">
                    {tagline}
                  </p>
                )}

                {hasRichDesc ? (
                  <RichText
                    value={description}
                    className="text-gray-600 dark:text-slate-300 leading-relaxed text-base"
                  />
                ) : (
                  overview && (
                    <p className="text-gray-600 dark:text-slate-300 leading-relaxed text-base">
                      {overview}
                    </p>
                  )
                )}

                {(hasRichBenefits || concludingNote) && (
                  <div className="p-4 rounded-xl bg-brand-softblue/60 dark:bg-[#142342] border border-blue-100 dark:border-slate-700 text-sm text-brand-blue dark:text-blue-200 font-medium flex items-start gap-3">
                    <i className="fa-solid fa-circle-info text-base mt-0.5 shrink-0"></i>
                    {hasRichBenefits ? (
                      <RichText value={benefits} className="[&>p]:mb-0" />
                    ) : (
                      <span>{concludingNote}</span>
                    )}
                  </div>
                )}
              </div>

              {hasImage && (
                <div className="lg:col-span-5 relative">
                  <div className="relative h-72 md:h-96 w-full rounded-[2rem] overflow-hidden shadow-xl border-4 border-white dark:border-slate-700 bg-gray-100 dark:bg-[#142342]">
                    <SmartImage
                      src={image}
                      alt={imageAlt || title || ''}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 480px"
                      className="object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white">
                      <p className="text-xs font-bold uppercase tracking-wider text-red-200">
                        Rapid Response Vehicle
                      </p>
                      <p className="text-sm font-medium">
                        Equipped for acute street rescues across Tamil Nadu
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollReveal>

          {/* Key Objectives / Services Grid */}
          {services.length > 0 && (
            <section className="space-y-8">
              <ScrollReveal variant="fade-up" className="text-center max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-softblue dark:bg-[#142342] text-brand-blue dark:text-blue-300 font-bold text-xs uppercase tracking-widest mb-3">
                  <i className="fa-solid fa-shield-heart"></i>
                  Core Services &amp; Objectives
                </div>
                <h2 className="font-heading text-2xl md:text-4xl font-black text-gray-900 dark:text-white leading-tight">
                  Three Pillars of Emergency Intervention
                </h2>
                <p className="text-gray-600 dark:text-slate-400 text-sm md:text-base mt-2">
                  Extract from official programme documentation detailing the immediate rescue, medical care, and casework pipeline.
                </p>
              </ScrollReveal>

              <ScrollStagger className={`${getAdaptiveCardGridClass(services.length)} gap-8`}>
                {services.map((service) => (
                  <ScrollStaggerItem key={service.id} className="h-full">
                    <div className="bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 p-8 shadow-sm hover:shadow-md transition-shadow h-full flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-6">
                          <div
                            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${
                              service.tone === 'red'
                                ? 'bg-red-50 text-brand-red dark:bg-red-500/15 dark:text-rose-400'
                                : service.tone === 'blue'
                                ? 'bg-blue-50 text-brand-blue dark:bg-blue-500/15 dark:text-blue-300'
                                : 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300'
                            }`}
                          >
                            <i className={service.icon}></i>
                          </div>
                          {service.stepNumber && (
                            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-gray-100 dark:bg-[#142342] text-gray-600 dark:text-slate-300">
                              {service.stepNumber}
                            </span>
                          )}
                        </div>

                        <h3 className="font-heading text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-2">
                          {service.title}
                        </h3>

                        {service.tagline && (
                          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-400 mb-4">
                            {service.tagline}
                          </p>
                        )}

                        {service.description && (
                          <p className="text-gray-700 dark:text-slate-300 text-sm leading-relaxed mb-6 font-medium">
                            {service.description}
                          </p>
                        )}

                        {Array.isArray(service.features) && service.features.length > 0 && (
                          <div className="border-t border-gray-100 dark:border-slate-800 pt-4 space-y-2.5">
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-slate-400">
                              Key Operational Capabilities:
                            </p>
                            <ul className="space-y-2">
                              {service.features.map((feature, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2.5 text-xs text-gray-600 dark:text-slate-300"
                                >
                                  <i className="fa-solid fa-check text-brand-red dark:text-rose-400 mt-0.5 shrink-0"></i>
                                  <span>{feature}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div className="mt-6 pt-4 border-t border-gray-50 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-gray-400 dark:text-slate-400">
                        <span>Tamil Nadu Network</span>
                        <span className="text-brand-blue dark:text-blue-300 flex items-center gap-1">
                          Active 24/7 <i className="fa-solid fa-clock text-[10px]"></i>
                        </span>
                      </div>
                    </div>
                  </ScrollStaggerItem>
                ))}
              </ScrollStagger>
            </section>
          )}

          {/* Operating Facilities & Model Centres (Hospital Campus ECRCs) */}
          {facilities.length > 0 && (
            <section className="space-y-8">
              <ScrollReveal variant="fade-up" className="text-center max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-softblue dark:bg-[#142342] text-brand-blue dark:text-blue-300 font-bold text-xs uppercase tracking-widest mb-3">
                  <i className="fa-solid fa-hospital"></i>
                  Operating Facilities &amp; Model Centres
                </div>
                <h2 className="font-heading text-2xl md:text-4xl font-black text-gray-900 dark:text-white leading-tight">
                  Emergency Care &amp; Recovery Centres (ECRCs)
                </h2>
                <p className="text-gray-600 dark:text-slate-400 text-sm md:text-base mt-2">
                  Located within Government Hospital campuses across Tamil Nadu to provide immediate medical, psychiatric, and humanitarian relief.
                </p>
              </ScrollReveal>

              <div className={`${getAdaptiveCardGridClass(facilities.length)} gap-8`}>
                {facilities.map((centre) => (
                  <div
                    key={centre.id}
                    className="bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 p-8 shadow-sm flex flex-col hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-3 mb-4">
                      {centre.district && (
                        <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/15 text-brand-blue dark:text-blue-300 border border-blue-200 dark:border-blue-500/30">
                          {centre.district}
                        </span>
                      )}
                      {centre.capacity && (
                        <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-brand-softblue dark:bg-[#142342] text-brand-blue dark:text-blue-300">
                          {centre.capacity}
                        </span>
                      )}
                    </div>

                    <h3 className="font-heading text-xl font-bold text-gray-900 dark:text-white mb-2 leading-tight">
                      {centre.name}
                    </h3>

                    {centre.address && (
                      <p className="text-xs text-gray-500 dark:text-slate-400 font-semibold mb-3 flex items-start gap-1.5">
                        <i className="fa-solid fa-location-dot text-brand-red dark:text-rose-400 mt-0.5 shrink-0"></i>
                        <span>{centre.address}</span>
                      </p>
                    )}

                    {centre.description && (
                      <p className="text-xs text-gray-600 dark:text-slate-300 leading-relaxed mb-6">
                        {centre.description}
                      </p>
                    )}

                    {Array.isArray(centre.keyFeatures) && centre.keyFeatures.length > 0 && (
                      <div className="border-t border-gray-100 dark:border-slate-800 pt-5 space-y-2 mt-auto">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-slate-400">
                          Facility Highlights:
                        </p>
                        <ul className="space-y-1.5">
                          {centre.keyFeatures.map((feat, fIdx) => (
                            <li
                              key={fIdx}
                              className="flex items-start gap-2 text-xs text-gray-600 dark:text-slate-300"
                            >
                              <i className="fa-solid fa-circle-check text-brand-blue dark:text-blue-300 mt-0.5 shrink-0"></i>
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Verified Impact Indicators & Demographics */}
          {(impactMetrics.length > 0 || byGender.length > 0 || byCondition.length > 0) && (
            <section className="bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 p-8 md:p-12 shadow-sm space-y-10">
              <ScrollReveal variant="fade-up" className="text-center max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold text-xs uppercase tracking-widest mb-3">
                  <i className="fa-solid fa-chart-line"></i>
                  Demonstrated Impact
                </div>
                <h2 className="font-heading text-2xl md:text-4xl font-black text-gray-900 dark:text-white leading-tight">
                  Verified Emergency Care Indicators
                </h2>
                <p className="text-gray-600 dark:text-slate-400 text-sm md:text-base mt-2">
                  Official figures documented in the Helping Hearts Programme Report across our street outreach and hospital intake.
                </p>
              </ScrollReveal>

              {impactMetrics.length > 0 && (
                <div className={`${getAdaptiveMetricGridClass(impactMetrics.length)} gap-6`}>
                  {impactMetrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="text-center p-6 rounded-2xl bg-gray-50/80 dark:bg-[#142342] border border-gray-100 dark:border-slate-700/70"
                    >
                      <p className="font-heading font-black text-3xl md:text-5xl text-brand-blue dark:text-blue-300 mb-1 tabular-nums">
                        {metric.value}
                      </p>
                      <p className="text-xs md:text-sm font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wide">
                        {metric.label}
                      </p>
                      {metric.subtext && (
                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                          {metric.subtext}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {(byGender.length > 0 || byCondition.length > 0) && (
                <div className="pt-8 border-t border-gray-100 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  {byGender.length > 0 && (
                    <div
                      className={`${
                        byCondition.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'
                      } bg-brand-softblue/40 dark:bg-[#142342] rounded-2xl p-6 border border-blue-100 dark:border-slate-700`}
                    >
                      <h3 className="font-heading text-lg font-bold text-brand-blue dark:text-blue-300 mb-2">
                        Street Rescues by Gender
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-slate-300 mb-6">
                        Every individual identified on the streets undergoes immediate dignity protection without discrimination.
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        {byGender.map((g) => (
                          <div
                            key={g.label}
                            className="bg-white dark:bg-[#0f1c36] rounded-xl p-4 text-center border border-blue-100 dark:border-slate-700 shadow-2xs"
                          >
                            <i className={`${g.icon} text-2xl text-brand-blue dark:text-blue-300 mb-1`}></i>
                            <p className="font-heading font-black text-2xl text-gray-900 dark:text-white tabular-nums">
                              {g.value}
                            </p>
                            <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">
                              {g.label}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {byCondition.length > 0 && (
                    <div className={byGender.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'}>
                      <h3 className="font-heading text-lg font-bold text-gray-900 dark:text-white mb-4">
                        Breakdown by Crisis Vulnerability Category
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {byCondition.map((c) => (
                          <div
                            key={c.label}
                            className="p-4 rounded-xl bg-gray-50 dark:bg-[#142342] border border-gray-100 dark:border-slate-700/70 flex items-start gap-3.5"
                          >
                            <div className="w-10 h-10 rounded-lg bg-white dark:bg-[#0f1c36] border border-gray-200 dark:border-slate-700 flex items-center justify-center text-brand-red dark:text-rose-400 shrink-0 shadow-2xs">
                              <i className={c.icon}></i>
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-heading font-bold text-gray-900 dark:text-white text-sm">
                                  {c.label}
                                </span>
                                <span className="font-mono font-bold text-xs px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-500/20 text-brand-red dark:text-rose-300 tabular-nums">
                                  {c.value}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5 leading-snug">
                                {c.desc}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Shelters linked directly to this program — only rendered when shelters exist */}
          {shelters.length > 0 && (
            <ProgrammeSheltersGrid
              shelters={shelters}
              categoryTitle={title}
              categoryId={merged.slug || 'emergency-care'}
              program={merged}
            />
          )}

          {/* Projects linked to this program — only rendered when projects exist */}
          {projects.length > 0 && (
            <PathwayProjectsSection projects={projects} pathwayLabel={title} />
          )}

          {/* Events linked to this program — only rendered when events exist */}
          {events.length > 0 && (
            <PathwayEventsSection events={events} programLabel={title} />
          )}

          {/* Continuum of Care / Next Programme Navigation */}
          <section className="bg-gradient-to-r from-brand-blue to-blue-900 dark:from-[#0f265c] dark:to-[#081534] dark:border dark:border-blue-900/60 text-white rounded-[2.5rem] p-8 md:p-12 shadow-xl">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl space-y-3">
                <span className="text-xs font-bold uppercase tracking-widest text-red-300">
                  Continuum of Care Pathway
                </span>
                <h3 className="font-heading text-2xl md:text-3xl font-black leading-snug">
                  What Happens After Emergency Stabilization?
                </h3>
                <p className="text-blue-100 text-sm md:text-base leading-relaxed">
                  Emergency care provides immediate life protection and medical relief. Stabilized residents transition seamlessly into Step 02: Medium Term Rehabilitation Pathway for structured psychiatric follow-up, or into long-term dignified residential care.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 shrink-0">
                <Link
                  href="/programs/mid-term"
                  className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-brand-red text-white text-sm font-bold hover:bg-white hover:text-brand-blue transition-all shadow-md"
                >
                  <span>Explore Medium-Term Pathway</span>
                  <i className="fa-solid fa-arrow-right text-xs pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
                </Link>
                <Link
                  href="/programs"
                  className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-bold border border-white/20 transition-colors"
                >
                  <i className="fa-solid fa-arrow-left text-xs transition-transform group-hover:-translate-x-1 shrink-0"></i>
                  <span>Back to Programs</span>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>

      <VolunteerCTA data={ctaData} />
    </>
  );
}
