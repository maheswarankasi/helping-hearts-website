import Link from 'next/link';
import ScrollReveal from './animations/ScrollReveal';
import { ScrollStagger, ScrollStaggerItem } from './animations/ScrollStagger';
import { DEFAULT_HOME } from '@/lib/cmsDefaults';
import { getProgramCategories } from '@/lib/programs';

export default function ProgramsTeaser({ data, programs = [] }) {
  const teaser = { ...DEFAULT_HOME.programsTeaser, ...(data || {}) };
  const categories = getProgramCategories(programs);

  const teaserCards = categories.map((cat, idx) => {
    const isHomeless = cat.id === 'welfare_of_homeless';
    const isNeedy = cat.id === 'welfare_of_needy';

    const title = isHomeless
      ? teaser.homelessTitle || cat.label
      : isNeedy
      ? teaser.needyTitle || cat.label
      : cat.label;

    const description = isHomeless
      ? teaser.homelessDescription || cat.description
      : isNeedy
      ? teaser.needyDescription || cat.description
      : cat.description;

    const href = isNeedy
      ? '/programs#welfare-of-needy'
      : isHomeless
      ? '/programs'
      : `/programs#category-${cat.id}`;

    return {
      id: cat.id,
      title,
      description,
      icon: cat.icon || (idx % 2 === 0 ? 'fa-solid fa-house-chimney-user' : 'fa-solid fa-briefcase-medical'),
      tone: cat.tone || (idx % 2 === 0 ? 'blue' : 'red'),
      href,
      programs: cat.programs || [],
      isNeedy,
    };
  });

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4 max-w-6xl">
        <ScrollReveal variant="fade-up" className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-softblue text-brand-blue font-bold text-xs uppercase tracking-widest mb-6">
            <span className="w-2 h-2 rounded-full bg-brand-red"></span>{' '}
            {teaser.eyebrow || 'Our Programs'}
          </div>
          <h2 className="font-heading text-3xl md:text-5xl font-black text-gray-900 mb-4">
            {teaser.title || 'What We Do'}
          </h2>
          <div className="w-16 h-2 bg-brand-red mx-auto rounded-full"></div>
        </ScrollReveal>

        <ScrollStagger
          className={`grid grid-cols-1 ${
            teaserCards.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
          } gap-8`}
        >
          {teaserCards.map((card) => (
            <ScrollStaggerItem
              key={card.id}
              className="bg-brand-cream rounded-[2rem] border border-gray-100 p-8 hover:shadow-xl transition-shadow duration-300 group flex flex-col"
            >
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl mb-6 transition-all duration-300 group-hover:scale-110 group-hover:text-white ${
                  card.tone === 'red'
                    ? 'bg-red-50 text-brand-red group-hover:bg-brand-red'
                    : card.tone === 'emerald'
                    ? 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-700'
                    : 'bg-brand-softblue text-brand-blue group-hover:bg-brand-blue'
                }`}
              >
                <i className={card.icon}></i>
              </div>
              <h3 className="font-heading text-2xl font-bold text-gray-900 mb-3">
                {card.title}
              </h3>
              <p className="text-gray-600 leading-relaxed mb-5">
                {card.description}
              </p>

              {/* Dynamic live program links synced from Website CMS */}
              {card.programs.length > 0 && (
                <ul className="space-y-2 mb-6 grow">
                  {card.programs.map((prog) => {
                    const progHref = card.isNeedy
                      ? '/programs#welfare-of-needy'
                      : `/programs/${prog.slug}`;
                    return (
                      <li key={prog.id || prog.slug} className="text-sm">
                        <Link
                          href={progHref}
                          className="inline-flex items-center gap-2 text-gray-700 hover:text-brand-blue font-medium transition-colors"
                        >
                          <i className="fa-solid fa-angle-right text-brand-red text-xs shrink-0"></i>
                          <span>{prog.title}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

              <Link
                href={card.href}
                className="mt-auto group/link inline-flex items-center gap-2 text-brand-blue font-bold hover:text-brand-red transition w-max"
              >
                <span>{teaser.ctaLabel || 'Learn More'}</span>
                <i className="fa-solid fa-arrow-right pt-[2px] transition-transform group-hover/link:translate-x-1 shrink-0"></i>
              </Link>
            </ScrollStaggerItem>
          ))}
        </ScrollStagger>
      </div>
    </section>
  );
}
