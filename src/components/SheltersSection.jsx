"use client";

import { useState } from 'react';
import Link from 'next/link';
import EmptyState from './EmptyState';
import SmartImage from './SmartImage';
import ScrollReveal from './animations/ScrollReveal';
import InfiniteScrollTrigger from './animations/InfiniteScrollTrigger';
import ShelterCategoryBadge from './ShelterCategoryBadge';
import { toPlainText } from '@/lib/richText';

const toneStyles = {
  blue: {
    overlay: 'from-brand-blue/90 via-brand-blue/40',
    galleryText: 'text-brand-blue',
    locationText: 'text-brand-red dark:text-rose-400',
    locationBg: 'bg-red-100 dark:bg-red-500/15',
    capacityIcon: 'text-brand-blue dark:text-blue-300',
    ctaBtn:
      'bg-blue-50 text-brand-blue border-blue-200 hover:bg-brand-blue hover:text-white hover:border-brand-blue dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-400/30 dark:hover:bg-blue-600 dark:hover:text-white dark:hover:border-blue-500',
  },
  red: {
    overlay: 'from-brand-red/90 via-brand-red/40',
    galleryText: 'text-brand-red',
    locationText: 'text-brand-blue dark:text-blue-300',
    locationBg: 'bg-blue-100 dark:bg-blue-500/15',
    capacityIcon: 'text-brand-red dark:text-rose-400',
    ctaBtn:
      'bg-red-50 text-brand-red border-red-200 hover:bg-brand-red hover:text-white hover:border-brand-red dark:bg-red-500/15 dark:text-rose-300 dark:border-rose-400/30 dark:hover:bg-brand-red dark:hover:text-white dark:hover:border-brand-red',
  },
};

export default function SheltersSection({
  shelters = [],
  title = 'Our Care Shelters',
  subtitle = "Explore the homes we've built with love. Each shelter is equipped with dedicated staff and necessary facilities.",
  showViewAll = true,
  hideWhenEmpty = showViewAll,
  className = 'py-20 bg-brand-cream dark:bg-[#081021] transition-colors',
  initialCount = 4,
  batchSize = 2,
}) {
  const [visibleCount, setVisibleCount] = useState(
    Math.min(shelters.length, initialCount)
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  if (hideWhenEmpty && shelters.length === 0) return null;

  const hasMore = !showViewAll && visibleCount < shelters.length;

  const handleLoadMore = () => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(shelters.length, prev + batchSize));
      setIsLoadingMore(false);
    }, 350);
  };

  const displayedShelters = shelters.slice(0, visibleCount);

  return (
    <section id="shelters" className={className}>
      <div className="container mx-auto px-4 max-w-6xl">
        {(title || subtitle) && (
          <ScrollReveal variant="fade-up" className="text-center mb-12">
            {title && (
              <h2 className="font-heading text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
                {title}
              </h2>
            )}
            <div className="w-16 h-2 bg-brand-red mx-auto rounded-full mb-6"></div>
            {subtitle && (
              <p className="text-lg text-gray-500 dark:text-slate-400 max-w-2xl mx-auto">
                {subtitle}
              </p>
            )}
          </ScrollReveal>
        )}

        {shelters.length === 0 ? (
          <EmptyState
            icon="fa-solid fa-house-chimney-user"
            title="No shelters published yet"
            message="Shelters added from the admin panel will appear here with their photos."
          />
        ) : (
          <>
            <div className="space-y-12">
              {displayedShelters.map((shelter, index) => {
                const tone =
                  toneStyles[shelter.tone] ??
                  (index % 2 === 0 ? toneStyles.blue : toneStyles.red);
                const detailHref = `/shelters/${shelter.id}`;
                const descText = toPlainText(shelter.description);

                return (
                  <ScrollReveal
                    key={shelter.id}
                    variant={index % 2 === 0 ? 'fade-left' : 'fade-right'}
                    duration={0.65}
                    className="group relative flex flex-col md:flex-row items-center gap-8 bg-white dark:bg-[#0f1c36] p-4 rounded-[2.5rem] shadow-sm hover:shadow-2xl dark:hover:shadow-black/50 transition-all duration-500 border border-gray-100 dark:border-slate-800"
                  >
                    <Link
                      href={detailHref}
                      aria-label={`View ${shelter.name}`}
                      className="w-full md:w-1/2 h-72 md:h-[350px] overflow-hidden rounded-[2rem] relative block bg-brand-softblue dark:bg-[#142342]"
                    >
                      <ShelterCategoryBadge
                        programId={
                          shelter.programId ||
                          shelter.pathway ||
                          shelter.category
                        }
                        category={shelter.category}
                      />

                      {shelter.image ? (
                        <SmartImage
                          src={shelter.image}
                          alt={shelter.name || 'Shelter'}
                          fill
                          sizes="(max-width: 768px) 100vw, 560px"
                          className="object-cover group-hover:scale-105 transition duration-700"
                        />
                      ) : (
                        <div className="w-full h-full bg-brand-softblue dark:bg-[#142342] flex items-center justify-center text-brand-blue dark:text-blue-300 text-4xl">
                          <i className="fa-solid fa-house-chimney-user"></i>
                        </div>
                      )}

                      <div
                        className={`absolute inset-0 bg-gradient-to-t ${tone.overlay} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-8`}
                      >
                        <span
                          className={`bg-white ${tone.galleryText} font-bold px-6 py-2 rounded-full w-max flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500`}
                        >
                          View Gallery <i className="fa-solid fa-images"></i>
                        </span>
                      </div>

                      {shelter.images && shelter.images.length > 1 && (
                        <div className="absolute bottom-4 right-4 bg-gray-900/75 backdrop-blur text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-2 group-hover:opacity-0 transition-opacity">
                          <i className="fa-solid fa-images"></i>{' '}
                          {shelter.images.length} Photos
                        </div>
                      )}
                    </Link>

                    <div className="w-full md:w-1/2 p-4 md:p-8 relative">
                      {shelter.address && (
                        <div
                          className={`inline-flex items-center gap-2 ${tone.locationText} font-semibold text-sm mb-4`}
                        >
                          <i
                            className={`fa-solid fa-location-dot ${tone.locationBg} w-8 h-8 rounded-full flex items-center justify-center shrink-0`}
                          ></i>
                          <span className="line-clamp-2 text-left">
                            {shelter.address}
                          </span>
                        </div>
                      )}

                      <h3 className="font-heading text-3xl font-extrabold text-gray-900 dark:text-white mb-4">
                        <Link
                          href={detailHref}
                          className="hover:text-brand-blue dark:hover:text-blue-300 transition-colors"
                        >
                          {shelter.name}
                        </Link>
                      </h3>
                      {descText && (
                        <p className="text-gray-600 dark:text-slate-300 mb-8 leading-relaxed line-clamp-4">
                          {descText}
                        </p>
                      )}

                      <div className="flex items-center justify-between border-t border-gray-200 dark:border-slate-800 pt-6 gap-4">
                        {shelter.capacity ? (
                          <div className="flex items-center gap-4">
                            <div className={`${tone.capacityIcon} text-3xl`}>
                              <i
                                className={
                                  shelter.capacityIcon || 'fa-solid fa-bed'
                                }
                              ></i>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 dark:text-slate-400 font-bold uppercase tracking-widest">
                                Capacity
                              </p>
                              <p className="font-heading text-xl font-bold text-gray-900 dark:text-white">
                                {shelter.capacity}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div />
                        )}

                        <div className="flex items-center">
                          <Link
                            href={detailHref}
                            className={`group inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-heading font-bold text-sm border shadow-xs transition-all duration-300 ${tone.ctaBtn}`}
                          >
                            <span>Learn more</span>
                            <i className="fa-solid fa-arrow-right pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>

            {!showViewAll && (
              <InfiniteScrollTrigger
                hasMore={hasMore}
                loading={isLoadingMore}
                onLoadMore={handleLoadMore}
              />
            )}

            {showViewAll && shelters.length > 0 && (
              <ScrollReveal variant="fade-up" className="text-center mt-12">
                <Link
                  href="/shelters"
                  className="group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-brand-blue dark:bg-blue-600 text-white font-bold font-heading hover:bg-brand-red transition-all shadow-md hover:-translate-y-1"
                >
                  <span>Explore All Shelters</span>
                  <i className="fa-solid fa-arrow-right pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
                </Link>
              </ScrollReveal>
            )}
          </>
        )}
      </div>
    </section>
  );
}
