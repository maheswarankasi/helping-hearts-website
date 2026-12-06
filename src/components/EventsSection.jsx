"use client";

import { useState } from 'react';
import Link from 'next/link';
import EmptyState from './EmptyState';
import SmartImage from './SmartImage';
import ScrollReveal from './animations/ScrollReveal';
import { ScrollStagger, ScrollStaggerItem } from './animations/ScrollStagger';
import InfiniteScrollTrigger from './animations/InfiniteScrollTrigger';
import { toPlainText } from '@/lib/richText';
import { usePrograms } from '@/components/SiteConfigProvider';
import { resolveProgram } from '@/lib/programs';
import { getAdaptiveCardGridClass } from '@/lib/layoutUtils';

export default function EventsSection({
  events = [],
  title = 'Recent Events',
  subtitle = "Glimpses of the smiles we've shared and the milestones we've achieved together with our community.",
  showViewAll = true,
  hideWhenEmpty = showViewAll,
  className = 'py-20 bg-white dark:bg-[#0d172c] border-t border-gray-100 dark:border-slate-800/80 transition-colors',
  initialCount = 6,
  batchSize = 6,
}) {
  const livePrograms = usePrograms();
  const [visibleCount, setVisibleCount] = useState(
    Math.min(events.length, initialCount)
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  if (hideWhenEmpty && events.length === 0) return null;

  const hasMore = !showViewAll && visibleCount < events.length;

  const handleLoadMore = () => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(events.length, prev + batchSize));
      setIsLoadingMore(false);
    }, 350);
  };

  const displayedEvents = events.slice(0, visibleCount);
  const gridClass = getAdaptiveCardGridClass(displayedEvents.length);

  return (
    <section id="events" className={className}>
      <div className="container mx-auto px-4 max-w-7xl">
        {(title || subtitle) && (
          <ScrollReveal variant="fade-up" className="text-center mb-16">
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

        {events.length === 0 ? (
          <EmptyState
            icon="fa-solid fa-calendar-days"
            title="No events published yet"
            message="Events added from the admin panel will appear here with their photos."
          />
        ) : (
          <>
            <ScrollStagger className={`${gridClass} gap-8`}>
              {displayedEvents.map((event) => {
                const linkedProgram = resolveProgram(livePrograms, event);
                const summary = event.summaryText || toPlainText(event.summary);
                return (
                  <ScrollStaggerItem key={event.id} className="flex">
                    <Link
                      href={`/events/${event.id}`}
                      className="w-full bg-brand-cream dark:bg-[#0f1c36] rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl dark:hover:shadow-black/40 transition-all duration-300 border border-gray-100 dark:border-slate-800 flex flex-col group"
                    >
                      <div className="relative h-60 overflow-hidden bg-brand-softblue dark:bg-[#142342]">
                        {event.image ? (
                          <SmartImage
                            src={event.image}
                            alt={event.title || 'Event'}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 400px"
                            className="object-cover group-hover:scale-105 transition duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-brand-softblue dark:bg-[#142342] flex items-center justify-center text-brand-blue dark:text-blue-300 text-4xl">
                            <i className="fa-solid fa-calendar-days"></i>
                          </div>
                        )}

                        {event.day && (
                          <div className="absolute top-4 right-4 bg-white/90 dark:bg-[#0f1c36]/95 dark:border dark:border-slate-700 backdrop-blur text-brand-blue dark:text-blue-300 font-bold px-3 py-2 rounded-xl text-center leading-tight shadow-md">
                            <span className="block text-2xl font-black">
                              {event.day}
                            </span>
                            <span className="block text-xs uppercase">
                              {event.month}
                            </span>
                          </div>
                        )}

                        {event.images && event.images.length > 1 && (
                          <div className="absolute bottom-4 left-4 bg-gray-900/75 backdrop-blur text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-2">
                            <i className="fa-solid fa-images"></i>{' '}
                            {event.images.length} Photos
                          </div>
                        )}
                      </div>

                      <div className="p-6 flex flex-col grow">
                        {linkedProgram && (
                          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-red dark:text-rose-400 mb-1.5 truncate">
                            {linkedProgram.title}
                          </p>
                        )}
                        <h3 className="font-heading text-2xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-brand-blue dark:group-hover:text-blue-300 transition-colors">
                          {event.title}
                        </h3>
                        {summary && (
                          <p className="text-gray-600 dark:text-slate-300 mb-6 text-sm line-clamp-3">
                            {summary}
                          </p>
                        )}
                        <span className="mt-auto inline-flex items-center gap-2 text-brand-blue dark:text-blue-300 font-bold group-hover:text-brand-red dark:group-hover:text-rose-400 transition w-max">
                          <span>View Details</span>
                          <i className="fa-solid fa-arrow-right pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
                        </span>
                      </div>
                    </Link>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStagger>

            {/* Scroll-triggered loader for full page view */}
            {!showViewAll && (
              <InfiniteScrollTrigger
                hasMore={hasMore}
                loading={isLoadingMore}
                onLoadMore={handleLoadMore}
                loadingText="Loading more events as you scroll..."
              />
            )}
          </>
        )}

        {showViewAll && events.length > 0 && (
          <ScrollReveal variant="fade-up" delay={0.2} className="mt-12 text-center">
            <Link
              href="/events"
              className="group inline-flex items-center gap-2 px-8 py-3.5 rounded-full border-2 border-brand-blue dark:border-blue-400 text-brand-blue dark:text-blue-300 font-bold font-heading hover:bg-brand-blue hover:text-white dark:hover:bg-blue-600 dark:hover:border-blue-600 transition-all shadow-sm hover:-translate-y-1"
            >
              <span>View All Events</span>
              <i className="fa-solid fa-arrow-right pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
            </Link>
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}
