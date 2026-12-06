import { DEFAULT_GLOBAL } from '@/lib/cmsDefaults';
import { isRichEmpty } from '@/lib/richText';
import RichText from './RichText';
import ScrollReveal from './animations/ScrollReveal';

/**
 * Shared renderer for the Privacy Policy and Terms & Conditions pages.
 * Renders CMS rich text (`richBody`) when edited in Admin Website CMS,
 * and falls back cleanly to structured `intro` + `sections`.
 */
export default function LegalDocument({
  lastUpdated,
  intro = [],
  sections = [],
  richBody = null,
  globalConfig,
}) {
  const siteInfo = globalConfig || DEFAULT_GLOBAL;
  const hasRichBody = richBody && !isRichEmpty(richBody);
  const cleanIntro = (Array.isArray(intro) ? intro : []).filter(
    (p) => typeof p === 'string' && p.trim() !== ''
  );
  const cleanSections = (Array.isArray(sections) ? sections : []).filter(
    (s) => s && (s.heading || (Array.isArray(s.body) && s.body.length > 0))
  );
  const addressLines = (
    Array.isArray(siteInfo.address)
      ? siteInfo.address
      : [siteInfo.address || '']
  ).filter((line) => String(line || '').trim() !== '');
  const phoneClean = (siteInfo.phone || '').replace(/\s/g, '');
  const whatsappClean = (siteInfo.whatsapp || '').replace(/\D/g, '');
  const hasContactDetails = Boolean(
    addressLines.length > 0 ||
      siteInfo.phone ||
      whatsappClean ||
      siteInfo.email ||
      siteInfo.officeHours
  );

  return (
    <section className="py-16 lg:py-20 bg-brand-cream dark:bg-[#081021] overflow-hidden transition-colors">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="flex flex-col lg:flex-row gap-10 items-start">
          {/* Jump links shown for structured multi-section docs */}
          {!hasRichBody && cleanSections.length > 0 && (
            <nav
              aria-label="On this page"
              className="lg:w-64 lg:shrink-0 lg:sticky lg:top-40 lg:self-start bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-sm p-6"
            >
              <p className="text-xs text-gray-500 dark:text-slate-400 font-bold uppercase tracking-widest mb-4">
                On This Page
              </p>
              <ol className="space-y-2 text-sm">
                {cleanSections.map((section, index) => (
                  <li key={section.heading || index}>
                    <a
                      href={`#section-${index + 1}`}
                      className="text-gray-600 dark:text-slate-300 hover:text-brand-red dark:hover:text-rose-400 transition inline-flex gap-2"
                    >
                      <span className="text-brand-blue dark:text-blue-300 font-bold shrink-0">
                        {index + 1}.
                      </span>
                      {section.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <article className="flex-1 w-full bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-12 overflow-hidden">
            <ScrollReveal variant="fade-up">
              {lastUpdated && (
                <p className="text-sm text-gray-500 dark:text-slate-400 font-medium mb-8 pb-8 border-b border-gray-100 dark:border-slate-800">
                  <i className="fa-solid fa-calendar-check text-brand-red dark:text-rose-400 mr-2"></i>
                  Last updated: {lastUpdated}
                </p>
              )}

              {hasRichBody ? (
                <RichText
                  value={richBody}
                  className="text-gray-600 dark:text-slate-300 text-base md:text-lg leading-relaxed"
                />
              ) : (
                cleanIntro.map((paragraph, idx) => (
                  <p
                    key={`${idx}-${paragraph.slice(0, 24)}`}
                    className="text-gray-600 dark:text-slate-300 text-lg leading-relaxed mb-5"
                  >
                    {paragraph}
                  </p>
                ))
              )}
            </ScrollReveal>

            {!hasRichBody &&
              cleanSections.map((section, index) => (
                <ScrollReveal
                  key={section.heading || index}
                  variant="fade-up"
                  className="mt-12 scroll-mt-40"
                >
                  <div id={`section-${index + 1}`}>
                    <h2 className="font-heading text-2xl md:text-3xl font-black text-gray-900 dark:text-white mb-2">
                      <span className="text-brand-red dark:text-rose-400">
                        {index + 1}.
                      </span>{' '}
                      {section.heading}
                    </h2>
                    <div className="w-12 h-1.5 bg-brand-red rounded-full mb-6"></div>

                    {(section.body || []).map((block, blockIndex) =>
                      typeof block === 'string' ? (
                        <p
                          key={blockIndex}
                          className="text-gray-600 dark:text-slate-300 leading-relaxed mb-4"
                        >
                          {block}
                        </p>
                      ) : (
                        <ul key={blockIndex} className="space-y-3 mb-5 mt-1">
                          {(block.list || []).map((item, itemIdx) => (
                            <li
                              key={`${itemIdx}-${String(item).slice(0, 20)}`}
                              className="flex items-start gap-3 text-gray-600 dark:text-slate-300 leading-relaxed"
                            >
                              <i className="fa-solid fa-circle text-[6px] text-brand-red dark:text-rose-400 mt-2.5 shrink-0"></i>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )
                    )}
                  </div>
                </ScrollReveal>
              ))}

            {/* Contact block closes both documents — hidden if all contact fields are empty */}
            {hasContactDetails && (
              <ScrollReveal variant="fade-up" className="mt-14">
                <div className="bg-brand-softblue dark:bg-[#142342] dark:border dark:border-slate-800 rounded-[2rem] p-8">
                  <h3 className="font-heading text-xl font-bold text-brand-blue dark:text-blue-300 mb-4">
                    Questions about this document?
                  </h3>
                  <ul className="space-y-3 text-gray-700 dark:text-slate-300">
                    {addressLines.length > 0 && (
                      <li className="flex items-start gap-3">
                        <i className="fa-solid fa-location-dot mt-1 text-brand-red dark:text-rose-400"></i>
                        <span>{addressLines.join(' ')}</span>
                      </li>
                    )}
                    {siteInfo.phone && (
                      <li className="flex items-center gap-3">
                        <i className="fa-solid fa-phone text-brand-red dark:text-rose-400"></i>
                        <a
                          href={`tel:${phoneClean}`}
                          className="hover:text-brand-blue dark:hover:text-blue-300 transition"
                        >
                          {siteInfo.phone}
                        </a>
                      </li>
                    )}
                    {whatsappClean && (
                      <li className="flex items-center gap-3">
                        <i className="fa-brands fa-whatsapp text-green-600 dark:text-emerald-400"></i>
                        <a
                          href={`https://wa.me/91${whatsappClean}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-brand-blue dark:hover:text-blue-300 transition"
                        >
                          {siteInfo.whatsappDisplay || siteInfo.whatsapp}
                        </a>
                      </li>
                    )}
                    {siteInfo.email && (
                      <li className="flex items-center gap-3">
                        <i className="fa-solid fa-envelope text-brand-red dark:text-rose-400"></i>
                        <a
                          href={`mailto:${siteInfo.email}`}
                          className="hover:text-brand-blue dark:hover:text-blue-300 transition break-all"
                        >
                          {siteInfo.email}
                        </a>
                      </li>
                    )}
                    {siteInfo.officeHours && (
                      <li className="flex items-center gap-3">
                        <i className="fa-solid fa-clock text-brand-red dark:text-rose-400"></i>
                        <span>{siteInfo.officeHours}</span>
                      </li>
                    )}
                  </ul>
                </div>
              </ScrollReveal>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
