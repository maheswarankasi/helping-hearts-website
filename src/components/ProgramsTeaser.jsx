import Link from 'next/link';
import ScrollReveal from './animations/ScrollReveal';
import { ScrollStagger, ScrollStaggerItem } from './animations/ScrollStagger';
import { DEFAULT_HOME } from '@/lib/cmsDefaults';

export default function ProgramsTeaser({ data }) {
  const teaser = { ...DEFAULT_HOME.programsTeaser, ...(data || {}) };

  const teaserCards = [
    {
      title: teaser.homelessTitle,
      description: teaser.homelessDescription,
      icon: 'fa-solid fa-house-chimney-user',
      tone: 'blue',
    },
    {
      title: teaser.needyTitle,
      description: teaser.needyDescription,
      icon: 'fa-solid fa-briefcase-medical',
      tone: 'red',
    },
  ];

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

        <ScrollStagger className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {teaserCards.map((card) => (
            <ScrollStaggerItem
              key={card.title}
              className="bg-brand-cream rounded-[2rem] border border-gray-100 p-8 hover:shadow-xl transition-shadow duration-300 group"
            >
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl mb-6 transition-all duration-300 group-hover:scale-110 group-hover:text-white ${
                  card.tone === 'blue'
                    ? 'bg-brand-softblue text-brand-blue group-hover:bg-brand-blue'
                    : 'bg-red-50 text-brand-red group-hover:bg-brand-red'
                }`}
              >
                <i className={card.icon}></i>
              </div>
              <h3 className="font-heading text-2xl font-bold text-gray-900 mb-3">
                {card.title}
              </h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                {card.description}
              </p>
              <Link
                href="/programs"
                className="group inline-flex items-center gap-2 text-brand-blue font-bold hover:text-brand-red transition"
              >
                <span>{teaser.ctaLabel || 'Learn More'}</span>
                <i className="fa-solid fa-arrow-right pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
              </Link>
            </ScrollStaggerItem>
          ))}
        </ScrollStagger>
      </div>
    </section>
  );
}
