import SmartImage from './SmartImage';
import ScrollReveal from './animations/ScrollReveal';

function CompactPhotoRow({ photos = [], fallbackIcon = 'fa-regular fa-image' }) {
  if (!Array.isArray(photos) || photos.length === 0) return null;

  return (
    <div className="pt-6 border-t border-gray-200/80 dark:border-slate-800">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
        {photos.map((photo, idx) => {
          const url = typeof photo?.url === 'string' ? photo.url.trim() : '';
          const caption = photo?.caption || '';

          return (
            <figure key={photo?.id || idx} className="space-y-1.5">
              <div
                className={`relative h-32 sm:h-36 w-full rounded-xl overflow-hidden ${
                  url
                    ? 'bg-gray-100 dark:bg-[#142342] border border-gray-200/80 dark:border-slate-700'
                    : 'bg-brand-cream/70 dark:bg-[#142342]/70 border border-dashed border-gray-300 dark:border-slate-700 flex items-center justify-center'
                }`}
              >
                {url ? (
                  <SmartImage
                    src={url}
                    alt={caption || 'Helping Hearts programme activity'}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 220px"
                    className="object-cover"
                  />
                ) : (
                  <div className="text-center px-2.5 py-3">
                    <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#0f1c36] border border-gray-200 dark:border-slate-700 text-gray-400 dark:text-slate-400 flex items-center justify-center mx-auto mb-1.5 text-sm">
                      <i className={fallbackIcon} aria-hidden="true"></i>
                    </div>
                    <p className="text-[11px] font-semibold text-gray-600 dark:text-slate-300 line-clamp-2 leading-snug">
                      {caption || 'Programme Photo'}
                    </p>
                  </div>
                )}
              </div>
              {url && caption && (
                <figcaption className="text-[11px] text-gray-500 dark:text-slate-400 leading-snug line-clamp-2">
                  {caption}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    </div>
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

  const hasRescue = Boolean(
    rescue.title ||
      rescue.headline ||
      rescueParagraphs.length ||
      rescueFocusPoints.length ||
      rescue.helplineNumber ||
      rescuePhotos.length
  );
  const hasHealthcare = Boolean(
    healthcare.title ||
      healthcare.headline ||
      healthcareParagraphs.length ||
      healthcare.statValue ||
      healthcarePhotos.length
  );
  const hasDiet = Boolean(
    diet.title ||
      diet.headline ||
      dietParagraphs.length ||
      diet.quote ||
      dietPhotos.length
  );

  if (!hasRescue && !hasHealthcare && !hasDiet) return null;

  const helplineClean = String(rescue.helplineNumber || '').replace(/[^\d+]/g, '');

  return (
    <section
      id="what-we-do"
      className="py-16 lg:py-20 bg-brand-cream dark:bg-[#081021] transition-colors"
    >
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Section Title */}
        <ScrollReveal variant="fade-up" className="text-center mb-12">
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

        {/* Direct Vertical Flow of All Core Verticals (No Tabs) */}
        <div className="space-y-8">
          {/* 1. Rescue & Helpline */}
          {hasRescue && (
            <ScrollReveal
              variant="fade-up"
              className="bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-200/80 dark:border-slate-800 shadow-sm p-6 sm:p-10 lg:p-12 transition-colors"
            >
              <div className="max-w-4xl mx-auto space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-blue dark:text-blue-300 mb-2">
                    <span className="tabular-nums">
                      {rescue.stepLabel || '01'}.{' '}
                      {rescue.title || 'Rescue & Helpline'}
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
                      className="inline-flex items-center gap-3.5 px-5 py-3.5 rounded-2xl bg-brand-cream/70 dark:bg-[#142342] border border-gray-200 dark:border-slate-700 hover:border-brand-red dark:hover:border-rose-400 shadow-2xs transition group"
                    >
                      <span className="w-10 h-10 rounded-xl bg-brand-red text-white flex items-center justify-center shrink-0">
                        <i
                          className="fa-solid fa-phone-volume"
                          aria-hidden="true"
                        ></i>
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

                <CompactPhotoRow
                  photos={rescuePhotos}
                  fallbackIcon="fa-solid fa-truck-medical"
                />
              </div>
            </ScrollReveal>
          )}

          {/* 2. Integrated Healthcare */}
          {hasHealthcare && (
            <ScrollReveal
              variant="fade-up"
              className="bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-200/80 dark:border-slate-800 shadow-sm p-6 sm:p-10 lg:p-12 transition-colors"
            >
              <div className="max-w-4xl mx-auto space-y-6">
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

                {(healthcare.statValue || healthcare.statHighlightText) && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-2xl bg-brand-cream/70 dark:bg-[#142342] border border-gray-200/80 dark:border-slate-700">
                    {healthcare.statValue && (
                      <div className="sm:pr-5 sm:border-r sm:border-gray-200 dark:sm:border-slate-700 shrink-0">
                        <p className="font-heading text-3xl sm:text-4xl font-black text-brand-blue dark:text-blue-300 tabular-nums leading-none">
                          {healthcare.statValue}
                        </p>
                        {healthcare.statLabel && (
                          <p className="text-xs font-bold text-gray-800 dark:text-white mt-1.5">
                            {healthcare.statLabel}
                          </p>
                        )}
                        {healthcare.statPeriod && (
                          <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">
                            {healthcare.statPeriod}
                          </p>
                        )}
                      </div>
                    )}
                    {healthcare.statHighlightText && (
                      <p className="text-sm sm:text-base font-semibold text-gray-700 dark:text-slate-200 leading-relaxed">
                        {healthcare.statHighlightText}
                      </p>
                    )}
                  </div>
                )}

                <CompactPhotoRow
                  photos={healthcarePhotos}
                  fallbackIcon="fa-solid fa-hospital"
                />
              </div>
            </ScrollReveal>
          )}

          {/* 3. Diet & Sanitation */}
          {hasDiet && (
            <ScrollReveal
              variant="fade-up"
              className="bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-200/80 dark:border-slate-800 shadow-sm p-6 sm:p-10 lg:p-12 transition-colors"
            >
              <div className="max-w-4xl mx-auto space-y-6">
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest text-brand-blue dark:text-blue-300 tabular-nums mb-2">
                    {diet.stepLabel || '03'}.{' '}
                    {diet.title || 'Diet & Sanitation'}
                  </div>
                  {diet.headline && (
                    <h3 className="font-heading text-2xl sm:text-3xl font-black text-gray-900 dark:text-white leading-tight">
                      {diet.headline}
                    </h3>
                  )}
                </div>

                {dietParagraphs.length > 0 && (
                  <div className="space-y-4 text-gray-600 dark:text-slate-300 leading-relaxed max-w-prose">
                    {dietParagraphs.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                )}

                {diet.quote && (
                  <blockquote className="py-4 border-y border-gray-200/80 dark:border-slate-800 font-heading text-lg sm:text-xl font-bold text-brand-blue dark:text-blue-300 italic max-w-prose">
                    {diet.quote}
                  </blockquote>
                )}

                <CompactPhotoRow
                  photos={dietPhotos}
                  fallbackIcon="fa-solid fa-utensils"
                />
              </div>
            </ScrollReveal>
          )}
        </div>
      </div>
    </section>
  );
}
