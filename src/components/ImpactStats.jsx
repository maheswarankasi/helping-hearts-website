import { DEFAULT_IMPACT } from '@/lib/cmsDefaults';
import ScrollReveal from './animations/ScrollReveal';
import { ScrollStagger, ScrollStaggerItem } from './animations/ScrollStagger';

/**
 * Headline year-wise figures band driven by `site_content/impact`
 * with automatic fallback to built-in defaults.
 */
export default function ImpactStats({
  stats,
  title = DEFAULT_IMPACT.title,
  subtitle = DEFAULT_IMPACT.subtitle,
  className = 'py-16 lg:py-20 bg-white border-y border-gray-100',
}) {
  const list = Array.isArray(stats) ? stats : DEFAULT_IMPACT.stats;
  if (list.length === 0) return null;

  const gridCols =
    list.length === 1
      ? 'grid-cols-1 max-w-sm'
      : list.length === 2
      ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl'
      : list.length === 4
      ? 'grid-cols-2 lg:grid-cols-4 max-w-5xl'
      : 'grid-cols-1 sm:grid-cols-3 max-w-4xl';

  return (
    <section className={className}>
      <div className="container mx-auto px-4 max-w-7xl">
        <ScrollReveal variant="fade-up" className="text-center mb-14">
          <h2 className="font-heading text-4xl md:text-5xl font-black text-gray-900 mb-4">
            {title}
          </h2>
          <div className="w-16 h-2 bg-brand-red mx-auto rounded-full mb-6"></div>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">{subtitle}</p>
        </ScrollReveal>

        <ScrollStagger className={`grid ${gridCols} gap-8 mx-auto`}>
          {list.map((stat, index) => (
            <ScrollStaggerItem
              key={stat.id || `${stat.label}-${index}`}
              className="text-center"
            >
              <div
                className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center text-2xl mb-5 ${
                  index % 2 === 0
                    ? 'bg-brand-softblue text-brand-blue'
                    : 'bg-red-50 text-brand-red'
                }`}
              >
                <i className={stat.icon || 'fa-solid fa-calendar-check'}></i>
              </div>
              <p className="font-heading font-black text-4xl md:text-5xl text-gray-900 mb-2 tabular-nums">
                {stat.value}
              </p>
              <p className="text-sm text-gray-500 font-bold uppercase tracking-widest tabular-nums">
                {stat.label}
              </p>
            </ScrollStaggerItem>
          ))}
        </ScrollStagger>
      </div>
    </section>
  );
}
