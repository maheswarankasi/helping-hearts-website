import Link from 'next/link';
import SmartImage from './SmartImage';
import ScrollReveal from './animations/ScrollReveal';
import { DEFAULT_HOME } from '@/lib/cmsDefaults';

export default function Hero({ data }) {
  const hero = { ...DEFAULT_HOME.hero, ...(data || {}) };
  const primaryImage =
    data && 'primaryImage' in data ? data.primaryImage : hero.primaryImage;
  const secondaryImage =
    data && 'secondaryImage' in data ? data.secondaryImage : hero.secondaryImage;
  const hasCollage = Boolean(primaryImage || secondaryImage);
  const showBadge = Boolean(hero.badgeValue || hero.badgeLabel);

  return (
    <section className="pt-32 pb-20 lg:pt-40 lg:pb-32 relative flex items-center overflow-hidden bg-brand-blue dark:bg-[#061028]">
      {hero.backgroundImage && (
        <SmartImage
          src={hero.backgroundImage}
          alt=""
          fill
          priority
          sizes="100vw"
          quality={60}
          className="object-cover"
        />
      )}
      <div className="absolute inset-0 hero-overlay"></div>

      <div className="container mx-auto px-4 max-w-7xl relative z-10 flex flex-col lg:flex-row items-center gap-16">
        {/* Left text content */}
        <ScrollReveal
          variant="fade-right"
          duration={0.7}
          priority={true}
          className={
            hasCollage
              ? 'w-full lg:w-1/2 text-center lg:text-left'
              : 'w-full max-w-3xl mx-auto text-center'
          }
        >
          {(hero.titlePrefix || hero.titleLine2 || hero.titleHighlight) && (
            <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.1] mb-6">
              {hero.titlePrefix}
              {hero.titlePrefix && (hero.titleLine2 || hero.titleHighlight) ? (
                <br />
              ) : null}{' '}
              {hero.titleLine2}{' '}
              {hero.titleHighlight && (
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-red-400">
                  {hero.titleHighlight}
                </span>
              )}
            </h1>
          )}

          {hero.tagline && (
            <p className="font-heading text-xl md:text-2xl font-bold text-blue-100 mb-5 italic">
              &ldquo;{hero.tagline}&rdquo;
            </p>
          )}

          {hero.subtitle && (
            <p
              className={`text-lg text-blue-50 mb-10 max-w-lg mx-auto leading-relaxed font-light ${
                hasCollage ? 'lg:mx-0' : ''
              }`}
            >
              {hero.subtitle}
            </p>
          )}

          <div
            className={`flex flex-col sm:flex-row justify-center gap-4 ${
              hasCollage ? 'lg:justify-start' : ''
            }`}
          >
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

        {/* Right image collage — adapts cleanly if one or both images are removed */}
        {hasCollage && (
          <ScrollReveal
            variant="fade-left"
            duration={0.7}
            delay={0.15}
            priority={true}
            className="w-full lg:w-1/2 relative h-[460px] sm:h-[500px]"
          >
            {primaryImage && (
              <div
                className={`absolute right-0 top-0 ${
                  secondaryImage ? 'w-4/5 h-[420px] sm:h-[450px]' : 'w-full h-full'
                } rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white/50 dark:border-slate-700/80 z-10 transform hover:rotate-1 transition duration-500`}
              >
                <SmartImage
                  src={primaryImage}
                  alt="Residents celebrating together"
                  fill
                  sizes="(max-width: 1024px) 80vw, 460px"
                  className="object-cover"
                />
              </div>
            )}

            {secondaryImage && (
              <div
                className={`absolute left-0 bottom-0 ${
                  primaryImage ? 'w-3/5 h-60 sm:h-64 -rotate-3' : 'w-full h-full'
                } rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white/50 dark:border-slate-700/80 z-20 transform hover:rotate-0 transition duration-500`}
              >
                <SmartImage
                  src={secondaryImage}
                  alt="Residents and volunteers spending time together"
                  fill
                  sizes="(max-width: 1024px) 60vw, 340px"
                  className="object-cover"
                />
              </div>
            )}

            {showBadge && (
              <div
                className="absolute left-2 sm:-left-6 top-16 sm:top-20 bg-white/95 dark:bg-[#0f1c36]/95 backdrop-blur p-4 rounded-2xl shadow-xl z-30 border border-white dark:border-slate-700 flex items-center gap-4 animate-bounce"
                style={{ animationDuration: '3s' }}
              >
                <div className="w-12 h-12 bg-gradient-to-br from-brand-red to-red-600 text-white rounded-full flex items-center justify-center text-xl shadow-inner">
                  <i className="fa-solid fa-hand-holding-heart"></i>
                </div>
                <div>
                  <p className="font-heading font-black text-2xl text-brand-blue dark:text-blue-300 leading-none tabular-nums">
                    {hero.badgeValue}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-slate-300 font-bold uppercase tracking-wider mt-1">
                    {hero.badgeLabel}
                  </p>
                </div>
              </div>
            )}
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}
