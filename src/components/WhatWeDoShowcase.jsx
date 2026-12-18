"use client";

import { useState } from 'react';
import SmartImage from './SmartImage';
import ScrollReveal from './animations/ScrollReveal';

function PhotoSlotFrame({ photo, fallbackIcon = 'fa-regular fa-image', aspectClass = 'aspect-[4/3]' }) {
  const url = typeof photo?.url === 'string' ? photo.url.trim() : '';
  const caption = photo?.caption || '';

  return (
    <figure className="space-y-2">
      <div
        className={`relative ${aspectClass} w-full rounded-2xl overflow-hidden ${
          url
            ? 'bg-gray-100 dark:bg-[#142342] border border-gray-200/80 dark:border-slate-700'
            : 'bg-brand-cream/80 dark:bg-[#142342]/70 border border-dashed border-gray-300 dark:border-slate-700 flex items-center justify-center'
        }`}
      >
        {url ? (
          <SmartImage
            src={url}
            alt={caption || 'Helping Hearts programme activity'}
            fill
            sizes="(max-width: 1024px) 100vw, 440px"
            className="object-cover"
          />
        ) : (
          <div className="text-center px-5 py-6">
            <div className="w-11 h-11 rounded-xl bg-white dark:bg-[#0f1c36] border border-gray-200 dark:border-slate-700 text-gray-400 dark:text-slate-400 flex items-center justify-center mx-auto mb-2.5 text-lg">
              <i className={fallbackIcon} aria-hidden="true"></i>
            </div>
            <p className="text-xs font-semibold text-gray-600 dark:text-slate-300">
              {caption || 'Programme Photo Frame'}
            </p>
            <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-0.5">
              Upload photo via Admin CMS
            </p>
          </div>
        )}
      </div>
      {url && caption && (
        <figcaption className="text-xs text-gray-500 dark:text-slate-400 text-center">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export default function WhatWeDoShowcase({ data }) {
  const whatWeDo = data || {};
  const rescue = whatWeDo.rescueHelpline || {};
  const healthcare = whatWeDo.integratedHealthcare || {};
  const diet = whatWeDo.dietSanitation || {};

  const rescueParagraphs = (
    Array.isArray(rescue.paragraphs) ? rescue.paragraphs : []
  ).filter((p) => String(p || '').trim() !== '');
  const rescueFocusPoints = (
    Array.isArray(rescue.focusPoints) ? rescue.focusPoints : []
  ).filter((p) => String(p || '').trim() !== '');
  const rescueImpactRows = (
    Array.isArray(rescue.impactRows) ? rescue.impactRows : []
  ).filter((r) => r && (r.period?.trim() || r.count?.trim()));
  const rescuePhotos = Array.isArray(rescue.photos) ? rescue.photos : [];

  const healthcareParagraphs = (
    Array.isArray(healthcare.paragraphs) ? healthcare.paragraphs : []
  ).filter((p) => String(p || '').trim() !== '');
  const healthcarePhotos = Array.isArray(healthcare.photos)
    ? healthcare.photos
    : [];

  const dietParagraphs = (
    Array.isArray(diet.paragraphs) ? diet.paragraphs : []
  ).filter((p) => String(p || '').trim() !== '');
  const dietPhotos = Array.isArray(diet.photos) ? diet.photos : [];

  const tabs = [
    {
      id: 'rescue',
      step: rescue.stepLabel || '01',
      label: rescue.tabLabel || rescue.title || 'Rescue & Helpline',
      hasContent: Boolean(
        rescue.title ||
          rescue.headline ||
          rescueParagraphs.length ||
          rescueFocusPoints.length ||
          rescueImpactRows.length
      ),
    },
    {
      id: 'healthcare',
      step: healthcare.stepLabel || '02',
      label: healthcare.tabLabel || healthcare.title || 'Integrated Healthcare',
      hasContent: Boolean(
        healthcare.title ||
          healthcare.headline ||
          healthcareParagraphs.length ||
          healthcare.statValue
      ),
    },
    {
      id: 'diet',
      step: diet.stepLabel || '03',
      label: diet.tabLabel || diet.title || 'Diet & Sanitation',
      hasContent: Boolean(
        diet.title || diet.headline || dietParagraphs.length || diet.quote
      ),
    },
  ].filter((t) => t.hasContent);

  const [activeTab, setActiveTab] = useState(tabs[0]?.id || 'rescue');

  if (tabs.length === 0) return null;

  const resolvedTab = tabs.some((t) => t.id === activeTab) ? activeTab : tabs[0].id;
  const helplineClean = String(rescue.helplineNumber || '').replace(/[^\d+]/g, '');

  return (
    <section
      id="what-we-do"
      className="py-16 lg:py-20 bg-white dark:bg-[#0d172c] border-b border-gray-100 dark:border-slate-800/80 transition-colors"
    >
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Section Title */}
        <ScrollReveal variant="fade-up" className="text-center mb-10">
          {whatWeDo.eyebrow && (
            <p className="text-xs font-bold uppercase tracking-widest text-brand-red dark:text-rose-400 mb-3">
              {whatWeDo.eyebrow}
            </p>
          )}
          <h2 className="font-heading text-3xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
            {whatWeDo.title || 'What We Do'}
          </h2>
          <div className="w-16 h-1.5 bg-brand-red mx-auto rounded-full mb-5"></div>
          {whatWeDo.subtitle && (
            <p className="text-base md:text-lg text-gray-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
              {whatWeDo.subtitle}
            </p>
          )}
        </ScrollReveal>

        {/* Interactive Switcher Tabs */}
        {tabs.length > 1 && (
          <div className="flex justify-center mb-10">
            <div
              role="tablist"
              aria-label="What We Do Core Verticals"
              className="inline-flex flex-wrap sm:flex-nowrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-brand-cream dark:bg-[#142342] border border-gray-200/80 dark:border-slate-700/80 max-w-full"
            >
              {tabs.map((tab) => {
                const isActive = resolvedTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-heading font-bold whitespace-nowrap shrink-0 transition-all duration-200 ${
                      isActive
                        ? 'bg-brand-blue dark:bg-blue-600 text-white shadow-sm'
                        : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-[#0f1c36]'
                    }`}
                  >
                    <span className="tabular-nums opacity-75">{tab.step}.</span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Vertical Editorial Card */}
        <div className="bg-brand-cream/60 dark:bg-[#0f1c36] rounded-[2rem] border border-gray-200/80 dark:border-slate-800 shadow-sm p-6 sm:p-10 lg:p-12 transition-colors">
          {/* 1. Rescue & Helpline */}
          {resolvedTab === 'rescue' && (
            <div
              role="tabpanel"
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
            >
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-blue dark:text-blue-300 mb-2">
                    <span className="tabular-nums">
                      {rescue.stepLabel || '01'}. {rescue.title || 'Rescue & Helpline'}
                    </span>
                  </div>
                  {rescue.headline && (
                    <h3 className="font-heading text-2xl sm:text-3xl font-black text-gray-900 dark:text-white leading-tight">
                      {rescue.headline}
                    </h3>
                  )}
                </div>

                {rescueParagraphs.length > 0 && (
                  <div className="space-y-4 text-gray-600 dark:text-slate-300 leading-relaxed max-w-prose">
                    {rescueParagraphs.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                )}

                {(rescue.helpHeading || rescue.helpDescription) && (
                  <div className="pt-5 border-t border-gray-200/80 dark:border-slate-800 space-y-2.5 max-w-prose">
                    {rescue.helpHeading && (
                      <h4 className="font-heading text-lg font-bold text-gray-900 dark:text-white">
                        {rescue.helpHeading}
                      </h4>
                    )}
                    {rescue.helpDescription && (
                      <p className="text-gray-600 dark:text-slate-300 leading-relaxed">
                        {rescue.helpDescription}
                      </p>
                    )}
                  </div>
                )}

                {rescueFocusPoints.length > 0 && (
                  <div className="space-y-3 max-w-prose">
                    {rescue.focusHeading && (
                      <p className="font-heading text-sm font-bold text-gray-900 dark:text-white">
                        {rescue.focusHeading}
                      </p>
                    )}
                    <ul className="space-y-2.5">
                      {rescueFocusPoints.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-gray-600 dark:text-slate-300"
                        >
                          <i
                            className="fa-solid fa-circle-check text-brand-red dark:text-rose-400 mt-1 shrink-0 text-sm"
                            aria-hidden="true"
                          ></i>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {rescue.helplineNumber && (
                  <div className="pt-2">
                    <a
                      href={`tel:${helplineClean}`}
                      className="inline-flex items-center gap-3.5 px-5 py-3.5 rounded-2xl bg-white dark:bg-[#142342] border border-gray-200 dark:border-slate-700 hover:border-brand-red dark:hover:border-rose-400 shadow-xs transition group"
                    >
                      <span className="w-10 h-10 rounded-xl bg-brand-red text-white flex items-center justify-center shrink-0">
                        <i className="fa-solid fa-phone-volume" aria-hidden="true"></i>
                      </span>
                      <div>
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400">
                          {rescue.helplineLabel || 'Emergency Helpline Number'}
                        </span>
                        <span className="font-heading text-lg font-black text-brand-blue dark:text-white group-hover:text-brand-red dark:group-hover:text-rose-300 tabular-nums transition-colors">
                          {rescue.helplineNumber}
                        </span>
                      </div>
                    </a>
                  </div>
                )}

                {(rescue.quote || rescue.closingNote) && (
                  <div className="pt-5 border-t border-gray-200/80 dark:border-slate-800 space-y-2 max-w-prose">
                    {rescue.quote && (
                      <p className="font-heading text-xl font-bold text-brand-blue dark:text-blue-300 italic">
                        {rescue.quote}
                      </p>
                    )}
                    {rescue.closingNote && (
                      <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed">
                        {rescue.closingNote}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Right column: Impact Table + Photo Frames */}
              <div className="lg:col-span-5 space-y-6">
                {rescueImpactRows.length > 0 && (
                  <div className="bg-white dark:bg-[#142342] rounded-2xl border border-gray-200/80 dark:border-slate-700 overflow-hidden shadow-xs">
                    <div className="px-5 py-3.5 bg-brand-softblue/80 dark:bg-[#0d172c] border-b border-gray-200/80 dark:border-slate-700 flex items-center justify-between">
                      <span className="font-heading text-xs font-extrabold uppercase tracking-widest text-brand-blue dark:text-blue-300">
                        {rescue.impactTitle || 'Impact'}
                      </span>
                      <span className="text-xs font-semibold text-gray-500 dark:text-slate-400">
                        No. of beneficiaries
                      </span>
                    </div>
                    <table className="w-full text-sm">
                      <tbody className="divide-y divide-gray-100 dark:divide-slate-700/80">
                        {rescueImpactRows.map((row, idx) => (
                          <tr key={row.id || idx}>
                            <td className="px-5 py-3 font-medium text-gray-700 dark:text-slate-200">
                              {row.period}
                            </td>
                            <td className="px-5 py-3 text-right font-heading font-bold text-gray-900 dark:text-white tabular-nums">
                              {row.count}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      {(rescue.impactTotalLabel || rescue.impactTotalValue) && (
                        <tfoot>
                          <tr className="bg-brand-cream/70 dark:bg-[#081021]/60 border-t border-gray-200 dark:border-slate-700">
                            <td className="px-5 py-3.5 font-heading font-black text-xs uppercase tracking-wider text-brand-blue dark:text-blue-300">
                              {rescue.impactTotalLabel || 'Total'}
                            </td>
                            <td className="px-5 py-3.5 text-right font-heading text-lg font-black text-brand-blue dark:text-blue-300 tabular-nums">
                              {rescue.impactTotalValue}
                            </td>
                          </tr>
                        </tfoot>
                      )}
                    </table>
                  </div>
                )}

                {rescuePhotos.length > 0 && (
                  <div
                    className={`grid grid-cols-1 ${
                      rescuePhotos.length > 1 ? 'sm:grid-cols-2 lg:grid-cols-1' : ''
                    } gap-4`}
                  >
                    {rescuePhotos.map((photo, idx) => (
                      <PhotoSlotFrame
                        key={photo.id || idx}
                        photo={photo}
                        fallbackIcon="fa-solid fa-truck-medical"
                        aspectClass="aspect-[16/10]"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. Integrated Healthcare */}
          {resolvedTab === 'healthcare' && (
            <div
              role="tabpanel"
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
            >
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-red dark:text-rose-400 mb-2">
                    <span className="tabular-nums">
                      {healthcare.stepLabel || '02'}.{' '}
                      {healthcare.title || 'Integrated Healthcare'}
                    </span>
                  </div>
                  {healthcare.headline && (
                    <h3 className="font-heading text-2xl sm:text-3xl font-black text-gray-900 dark:text-white leading-tight">
                      {healthcare.headline}
                    </h3>
                  )}
                </div>

                {healthcareParagraphs.length > 0 && (
                  <div className="space-y-4 text-gray-600 dark:text-slate-300 leading-relaxed max-w-prose">
                    {healthcareParagraphs.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                )}

                {healthcare.statHighlightText && (
                  <p className="pt-4 border-t border-gray-200/80 dark:border-slate-800 font-semibold text-gray-800 dark:text-slate-200 max-w-prose">
                    {healthcare.statHighlightText}
                  </p>
                )}
              </div>

              <div className="lg:col-span-5 space-y-6">
                {healthcare.statValue && (
                  <div className="bg-white dark:bg-[#142342] rounded-2xl border border-gray-200/80 dark:border-slate-700 p-7 text-center shadow-xs">
                    <p className="font-heading text-5xl font-black text-brand-blue dark:text-blue-300 tabular-nums leading-none">
                      {healthcare.statValue}
                    </p>
                    {healthcare.statLabel && (
                      <p className="font-heading text-base font-bold text-gray-900 dark:text-white mt-3">
                        {healthcare.statLabel}
                      </p>
                    )}
                    {healthcare.statPeriod && (
                      <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 mt-1">
                        {healthcare.statPeriod}
                      </p>
                    )}
                  </div>
                )}

                {healthcarePhotos.length > 0 && (
                  <div className="space-y-4">
                    {healthcarePhotos.map((photo, idx) => (
                      <PhotoSlotFrame
                        key={photo.id || idx}
                        photo={photo}
                        fallbackIcon="fa-solid fa-hospital"
                        aspectClass="aspect-[16/10]"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. Diet & Sanitation */}
          {resolvedTab === 'diet' && (
            <div role="tabpanel" className="space-y-8">
              <div className="max-w-3xl mx-auto text-center space-y-5">
                <div className="text-xs font-bold uppercase tracking-widest text-brand-blue dark:text-blue-300 tabular-nums">
                  {diet.stepLabel || '03'}. {diet.title || 'Diet & Sanitation'}
                </div>
                {diet.headline && (
                  <h3 className="font-heading text-2xl sm:text-3xl font-black text-gray-900 dark:text-white leading-tight">
                    {diet.headline}
                  </h3>
                )}

                {dietParagraphs.length > 0 && (
                  <div className="space-y-4 text-gray-600 dark:text-slate-300 leading-relaxed">
                    {dietParagraphs.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                )}

                {diet.quote && (
                  <blockquote className="py-5 my-4 border-y border-gray-200/80 dark:border-slate-800 font-heading text-xl sm:text-2xl font-bold text-brand-blue dark:text-blue-300 italic">
                    {diet.quote}
                  </blockquote>
                )}
              </div>

              {dietPhotos.length > 0 && (
                <div
                  className={`grid grid-cols-1 ${
                    dietPhotos.length === 1
                      ? 'max-w-xl mx-auto'
                      : dietPhotos.length === 2
                      ? 'sm:grid-cols-2 max-w-4xl mx-auto'
                      : 'sm:grid-cols-2 lg:grid-cols-3'
                  } gap-6`}
                >
                  {dietPhotos.map((photo, idx) => (
                    <PhotoSlotFrame
                      key={photo.id || idx}
                      photo={photo}
                      fallbackIcon="fa-solid fa-utensils"
                      aspectClass="aspect-[4/3]"
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
