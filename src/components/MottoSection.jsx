import Link from 'next/link';
import ScrollReveal from './animations/ScrollReveal';
import { DEFAULT_HOME } from '@/lib/cmsDefaults';

export default function MottoSection({ data }) {
  const motto = { ...DEFAULT_HOME.motto, ...(data || {}) };

  return (
    <section className="py-20 bg-brand-cream" style={{ paddingTop: '0px' }}>
      <div className="container mx-auto px-4 max-w-4xl text-center">
        <ScrollReveal variant="fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-softblue text-brand-blue font-bold text-xs uppercase tracking-widest mb-8">
            <span className="w-2 h-2 rounded-full bg-brand-red"></span>{' '}
            {motto.eyebrow || 'Our Motto'}
          </div>

          <i className="fa-solid fa-quote-left text-4xl text-brand-red/20 mb-6 block"></i>

          <p className="font-heading text-xl md:text-2xl text-gray-800 leading-relaxed mb-8">
            {motto.text}
          </p>

          <p className="font-heading text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-brand-blue to-brand-red mb-10">
            {motto.tagline}
          </p>

          {motto.footnote && (
            <p className="text-gray-500 mb-8">{motto.footnote}</p>
          )}

          <Link
            href={motto.ctaHref || '/our-story'}
            className="group inline-flex items-center gap-2 px-8 py-3.5 rounded-full border-2 border-brand-blue text-brand-blue font-bold font-heading hover:bg-brand-blue hover:text-white transition-all shadow-sm hover:-translate-y-1"
          >
            <span>{motto.ctaLabel || 'Read Our Story'}</span>
            <i className="fa-solid fa-arrow-right pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
          </Link>
        </ScrollReveal>
      </div>
    </section>
  );
}
