import Link from 'next/link';
import SmartImage from './SmartImage';
import RichText from './RichText';
import ScrollReveal from './animations/ScrollReveal';
import { isRichEmpty } from '@/lib/richText';

function SectionActionLink({ label, href, onDark = false }) {
  if (!label || !href) return null;
  const trimmedHref = String(href).trim();
  const isExternal = /^https?:\/\//i.test(trimmedHref);

  const classes = onDark
    ? 'inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-brand-blue font-heading font-bold text-sm sm:text-base hover:bg-brand-red hover:text-white transition-all shadow-md'
    : 'inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-brand-blue dark:bg-blue-600 text-white font-heading font-bold text-sm sm:text-base hover:bg-brand-red transition-all shadow-sm';

  if (isExternal) {
    return (
      <a
        href={trimmedHref}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
      >
        <span>{label}</span>
        <i className="fa-solid fa-arrow-up-right-from-square text-xs" aria-hidden="true"></i>
      </a>
    );
  }

  return (
    <Link href={trimmedHref} className={classes}>
      <span>{label}</span>
      <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i>
    </Link>
  );
}

/**
 * Renders dynamic custom sections added by the admin from any page editor
 * in Website CMS, supporting `text`, `image-left`, `image-right`, and `banner`.
 */
export default function CustomSectionsRenderer({
  sections,
  startAlt = false,
}) {
  const list = (Array.isArray(sections) ? sections : []).filter((sec) => {
    if (!sec || sec.visible === false) return false;
    return Boolean(
      String(sec.title || '').trim() ||
        !isRichEmpty(sec.body) ||
        String(sec.image || '').trim()
    );
  });

  if (list.length === 0) return null;

  return (
    <>
      {list.map((sec, idx) => {
        const layout = sec.layout || 'text';
        const isAlt = startAlt ? idx % 2 === 0 : idx % 2 === 1;
        const sectionBg = isAlt
          ? 'bg-white dark:bg-[#0d172c] border-y border-gray-100 dark:border-slate-800/80'
          : 'bg-brand-cream dark:bg-[#081021]';
        const imageUrl = String(sec.image || '').trim();
        const hasBody = !isRichEmpty(sec.body);

        if (layout === 'banner') {
          const isRedTone = sec.tone === 'red';
          return (
            <section
              key={sec.id || idx}
              className={`py-14 lg:py-20 ${sectionBg} overflow-hidden transition-colors`}
            >
              <div className="container mx-auto px-4 max-w-6xl">
                <ScrollReveal variant="fade-up">
                  <div
                    className={`rounded-[2.5rem] p-8 md:p-14 relative overflow-hidden shadow-xl ${
                      isRedTone
                        ? 'bg-gradient-to-br from-brand-red to-red-900 text-white'
                        : 'bg-gradient-to-br from-brand-blue to-[#07205c] dark:from-[#0f265c] dark:to-[#081534] dark:border dark:border-blue-900/60 text-white'
                    }`}
                  >
                    <div
                      className={`grid grid-cols-1 ${
                        imageUrl ? 'lg:grid-cols-12 items-center gap-10' : ''
                      }`}
                    >
                      <div
                        className={
                          imageUrl
                            ? 'lg:col-span-7 space-y-5'
                            : 'max-w-3xl mx-auto text-center space-y-5'
                        }
                      >
                        {sec.eyebrow && (
                          <p className="text-xs font-bold uppercase tracking-widest text-blue-100/90">
                            {sec.eyebrow}
                          </p>
                        )}
                        {sec.title && (
                          <h2 className="font-heading text-3xl md:text-4xl font-black text-white leading-tight">
                            {sec.title}
                          </h2>
                        )}
                        {hasBody && (
                          <RichText
                            value={sec.body}
                            className="text-blue-50 text-base md:text-lg leading-relaxed [&_a]:text-white [&_a]:underline"
                          />
                        )}
                        {sec.ctaLabel && sec.ctaHref && (
                          <div className="pt-2">
                            <SectionActionLink
                              label={sec.ctaLabel}
                              href={sec.ctaHref}
                              onDark
                            />
                          </div>
                        )}
                      </div>

                      {imageUrl && (
                        <div className="lg:col-span-5">
                          <div className="relative h-64 md:h-72 rounded-2xl overflow-hidden border border-white/20 shadow-lg bg-white/10">
                            <SmartImage
                              src={imageUrl}
                              alt={sec.imageAlt || sec.title || ''}
                              fill
                              sizes="(max-width: 1024px) 100vw, 440px"
                              className="object-cover"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </ScrollReveal>
              </div>
            </section>
          );
        }

        if ((layout === 'image-left' || layout === 'image-right') && imageUrl) {
          const reverseOrder = layout === 'image-right';
          return (
            <section
              key={sec.id || idx}
              className={`py-14 lg:py-20 ${sectionBg} overflow-hidden transition-colors`}
            >
              <div className="container mx-auto px-4 max-w-6xl">
                <ScrollReveal variant="fade-up">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-sm p-6 sm:p-10">
                    <div
                      className={`lg:col-span-5 ${
                        reverseOrder ? 'lg:order-2' : 'lg:order-1'
                      }`}
                    >
                      <div className="relative h-64 sm:h-80 lg:h-full min-h-[260px] rounded-2xl overflow-hidden bg-gray-100 dark:bg-[#142342] border border-gray-200/70 dark:border-slate-700">
                        <SmartImage
                          src={imageUrl}
                          alt={sec.imageAlt || sec.title || ''}
                          fill
                          sizes="(max-width: 1024px) 100vw, 480px"
                          className="object-cover"
                        />
                      </div>
                    </div>

                    <div
                      className={`lg:col-span-7 flex flex-col justify-center space-y-4 ${
                        reverseOrder ? 'lg:order-1' : 'lg:order-2'
                      }`}
                    >
                      {sec.eyebrow && (
                        <p className="text-xs font-bold uppercase tracking-widest text-brand-red dark:text-rose-400">
                          {sec.eyebrow}
                        </p>
                      )}
                      {sec.title && (
                        <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 dark:text-white leading-tight">
                          {sec.title}
                        </h2>
                      )}
                      <div className="w-14 h-1.5 bg-brand-red rounded-full"></div>
                      {hasBody && (
                        <RichText
                          value={sec.body}
                          className="text-gray-600 dark:text-slate-300 leading-relaxed text-base md:text-lg"
                        />
                      )}
                      {sec.ctaLabel && sec.ctaHref && (
                        <div className="pt-2">
                          <SectionActionLink
                            label={sec.ctaLabel}
                            href={sec.ctaHref}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </ScrollReveal>
              </div>
            </section>
          );
        }

        // Default: `text` layout (or `image-left` / `image-right` when no image uploaded)
        return (
          <section
            key={sec.id || idx}
            className={`py-14 lg:py-20 ${sectionBg} overflow-hidden transition-colors`}
          >
            <div className="container mx-auto px-4 max-w-4xl">
              <ScrollReveal variant="fade-up">
                <div className="bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 sm:p-12 space-y-4">
                  {sec.eyebrow && (
                    <p className="text-xs font-bold uppercase tracking-widest text-brand-red dark:text-rose-400">
                      {sec.eyebrow}
                    </p>
                  )}
                  {sec.title && (
                    <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 dark:text-white leading-tight">
                      {sec.title}
                    </h2>
                  )}
                  <div className="w-14 h-1.5 bg-brand-red rounded-full"></div>
                  {hasBody && (
                    <RichText
                      value={sec.body}
                      className="text-gray-600 dark:text-slate-300 leading-relaxed text-base md:text-lg pt-2"
                    />
                  )}
                  {sec.ctaLabel && sec.ctaHref && (
                    <div className="pt-4">
                      <SectionActionLink label={sec.ctaLabel} href={sec.ctaHref} />
                    </div>
                  )}
                </div>
              </ScrollReveal>
            </div>
          </section>
        );
      })}
    </>
  );
}
