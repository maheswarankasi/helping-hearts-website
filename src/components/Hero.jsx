import Link from 'next/link';
import SmartImage from './SmartImage';
import ScrollReveal from './animations/ScrollReveal';
import { DEFAULT_HOME } from '@/lib/cmsDefaults';

export default function Hero({ data }) {
  const hero = { ...DEFAULT_HOME.hero, ...(data || {}) };

  return (
    <section className="pt-32 pb-20 lg:pt-40 lg:pb-32 relative flex items-center overflow-hidden">
      <SmartImage
        src={hero.backgroundImage || DEFAULT_HOME.hero.backgroundImage}
        alt=""
        fill
        priority
        sizes="100vw"
        quality={60}
        className="object-cover"
      />
      <div className="absolute inset-0 hero-overlay"></div>

      <div className="container mx-auto px-4 max-w-7xl relative z-10 flex flex-col lg:flex-row items-center gap-16">
        {/* Left text content */}
        <ScrollReveal
          variant="fade-right"
          duration={0.7}
          priority={true}
          className="w-full lg:w-1/2 text-center lg:text-left"
        >
          <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.1] mb-6">
            {hero.titlePrefix} <br /> {hero.titleLine2}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-red-400">
              {hero.titleHighlight}
            </span>
          </h1>

          {hero.tagline && (
            <p className="font-heading text-xl md:text-2xl font-bold text-blue-100 mb-5 italic">
              &ldquo;{hero.tagline}&rdquo;
            </p>
          )}

          {hero.subtitle && (
            <p className="text-lg text-blue-50 mb-10 max-w-lg mx-auto lg:mx-0 leading-relaxed font-light">
              {hero.subtitle}
            </p>
          )}

          <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
            <Link
              href={hero.primaryCtaHref || '/donate'}
              className="bg-brand-red text-white px-8 py-4 rounded-full font-bold hover:-translate-y-1 transition-all text-center btn-pulse-white"
            >
              {hero.primaryCtaLabel || 'Donate Us'}{' '}
              <i className="fa-solid fa-hand-holding-heart text-white ml-2"></i>
            </Link>
            <Link
              href={hero.secondaryCtaHref || '/join-us'}
              className="bg-white/10 backdrop-blur-md border border-white/30 text-white px-8 py-4 rounded-full font-bold hover:bg-white hover:text-brand-blue transition-all text-center flex items-center justify-center gap-2 btn-pulse-white"
            >
              {hero.secondaryCtaLabel || 'Join Us'}{' '}
              <i className="fa-solid fa-heart text-brand-red"></i>
            </Link>
          </div>
        </ScrollReveal>

        {/* Right image collage */}
        <ScrollReveal
          variant="fade-left"
          duration={0.7}
          delay={0.15}
          priority={true}
          className="w-full lg:w-1/2 relative h-[500px]"
        >
          <div className="absolute right-0 top-0 w-4/5 h-[450px] rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white/50 z-10 transform hover:rotate-1 transition duration-500">
            <SmartImage
              src={hero.primaryImage || DEFAULT_HOME.hero.primaryImage}
              alt="Residents celebrating together"
              fill
              sizes="(max-width: 1024px) 80vw, 460px"
              className="object-cover"
            />
          </div>

          <div className="absolute left-0 bottom-0 w-3/5 h-64 rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white/50 z-20 transform -rotate-3 hover:rotate-0 transition duration-500">
            <SmartImage
              src={hero.secondaryImage || DEFAULT_HOME.hero.secondaryImage}
              alt="Residents and volunteers spending time together"
              fill
              sizes="(max-width: 1024px) 60vw, 340px"
              className="object-cover"
            />
          </div>

          {(hero.badgeValue || hero.badgeLabel) && (
            <div
              className="absolute -left-8 top-20 bg-white/90 backdrop-blur p-4 rounded-2xl shadow-xl z-30 border border-white flex items-center gap-4 animate-bounce"
              style={{ animationDuration: '3s' }}
            >
              <div className="w-12 h-12 bg-gradient-to-br from-brand-red to-red-600 text-white rounded-full flex items-center justify-center text-xl shadow-inner">
                <i className="fa-solid fa-hand-holding-heart"></i>
              </div>
              <div>
                <p className="font-heading font-black text-2xl text-brand-blue leading-none tabular-nums">
                  {hero.badgeValue}
                </p>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mt-1">
                  {hero.badgeLabel}
                </p>
              </div>
            </div>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
