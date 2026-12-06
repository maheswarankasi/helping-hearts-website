import Link from 'next/link';
import SmartImage from '@/components/SmartImage';
import { ScrollStagger, ScrollStaggerItem } from '@/components/animations/ScrollStagger';
import { toPlainText } from '@/lib/richText';
import { getAdaptiveCardGridClass } from '@/lib/layoutUtils';

/**
 * Displays Events linked to a specific Program / Care Pathway.
 * Returns null completely when there are no linked events.
 */
export default function PathwayEventsSection({ events = [], programLabel }) {
  if (!events || events.length === 0) return null;

  const gridClass = getAdaptiveCardGridClass(events.length);

  return (
    <section className="space-y-8 pt-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-200/80 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-red dark:text-rose-400 mb-1.5">
            Community Highlights
          </p>
          <h2 className="font-heading text-2xl md:text-3xl font-black text-gray-900 dark:text-white">
            Events under {programLabel}
          </h2>
        </div>

        <Link
          href="/events"
          className="group inline-flex items-center gap-2 text-sm font-bold text-brand-blue dark:text-blue-300 hover:text-brand-red dark:hover:text-rose-400 transition shrink-0"
        >
          <span>Explore All Events</span>
          <i className="fa-solid fa-arrow-right text-xs pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
        </Link>
      </div>

      <ScrollStagger className={`${gridClass} gap-8`}>
        {events.map((event) => {
          const detailHref = `/events/${event.id}`;
          const summary = event.summaryText || toPlainText(event.summary);
          return (
            <ScrollStaggerItem
              key={event.id}
              className="group bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl dark:hover:shadow-black/40 transition-all duration-300 flex flex-col"
            >
              <Link
                href={detailHref}
                aria-label={`View event: ${event.title}`}
                className="relative h-52 w-full block overflow-hidden bg-gray-100 dark:bg-[#142342]"
              >
                {event.image ? (
                  <SmartImage
                    src={event.image}
                    alt={event.title || 'Event'}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 dark:text-slate-600 bg-gray-50 dark:bg-[#142342]">
                    <i className="fa-solid fa-calendar-days text-3xl mb-2"></i>
                    <span className="text-xs font-semibold">Event</span>
                  </div>
                )}

                {event.day && (
                  <div className="absolute top-3.5 right-3.5 bg-white/95 dark:bg-[#0f1c36]/95 dark:border dark:border-slate-700 backdrop-blur text-brand-blue dark:text-blue-300 font-bold px-2.5 py-1.5 rounded-xl text-center leading-tight shadow-md">
                    <span className="block text-lg font-black">{event.day}</span>
                    <span className="block text-[10px] uppercase">{event.month}</span>
                  </div>
                )}
              </Link>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-heading text-xl font-bold text-gray-900 dark:text-white group-hover:text-brand-blue dark:group-hover:text-blue-300 transition mb-2.5 leading-snug">
                    <Link href={detailHref} className="block">
                      {event.title}
                    </Link>
                  </h3>

                  {summary && (
                    <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed line-clamp-3 mb-5">
                      {summary}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-slate-800">
                  <Link
                    href={detailHref}
                    className="group/link inline-flex items-center gap-2 text-sm font-bold font-heading text-brand-blue dark:text-blue-300 hover:text-brand-red dark:hover:text-rose-400 transition-colors"
                  >
                    <span>View Event Details</span>
                    <i className="fa-solid fa-arrow-right text-xs pt-[2px] transition-transform group-hover/link:translate-x-1 shrink-0"></i>
                  </Link>
                </div>
              </div>
            </ScrollStaggerItem>
          );
        })}
      </ScrollStagger>
    </section>
  );
}
