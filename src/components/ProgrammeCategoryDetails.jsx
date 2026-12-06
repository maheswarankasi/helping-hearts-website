import SmartImage from './SmartImage';
import RichText from './RichText';
import ScrollReveal from './animations/ScrollReveal';
import { isRichEmpty } from '@/lib/richText';

/**
 * Renders detailed strategic and impact information for a single programme category
 * (supports both CMS-edited ProseMirror rich text and static default copy).
 */
export default function ProgrammeCategoryDetails({ category }) {
  const toneBg =
    category.tone === 'red'
      ? 'bg-red-50 text-brand-red border-red-200'
      : category.tone === 'emerald'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : 'bg-brand-softblue text-brand-blue border-blue-200';

  const accentColor =
    category.tone === 'red'
      ? 'text-brand-red'
      : category.tone === 'emerald'
      ? 'text-emerald-600'
      : 'text-brand-blue';

  const hasRichDesc = !isRichEmpty(category.description);
  const objectives = Array.isArray(category.objectives) ? category.objectives : [];
  const hasBenefits = !isRichEmpty(category.benefits);

  return (
    <div className="space-y-12 mb-16">
      {/* Category Overview Card */}
      <ScrollReveal
        variant="fade-up"
        className="bg-white rounded-[2.5rem] border border-gray-100 p-8 md:p-12 shadow-sm"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border mb-4 ${toneBg}`}
            >
              <i className={category.icon || 'fa-solid fa-hand-holding-heart'}></i>
              {category.badge || category.title}
            </div>

            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-black text-gray-900 mb-5 leading-tight">
              {category.title}
            </h1>

            {category.tagline && (
              <p className="text-lg md:text-xl text-gray-800 font-medium leading-relaxed mb-6">
                {category.tagline}
              </p>
            )}

            {hasRichDesc ? (
              <RichText
                value={category.description}
                className="text-gray-600 leading-relaxed text-base"
              />
            ) : (
              category.overview && (
                <p className="text-gray-600 leading-relaxed text-base">
                  {category.overview}
                </p>
              )
            )}

            {(category.beneficiaries || category.stat) && (
              <p className="mt-5 text-sm font-bold text-brand-blue flex items-center gap-2">
                <i className="fa-solid fa-chart-simple shrink-0"></i>
                <span>{category.beneficiaries || category.stat}</span>
              </p>
            )}

            {hasBenefits && (
              <div className="mt-4 text-sm font-bold text-brand-blue flex items-start gap-2">
                <i className="fa-solid fa-chart-simple mt-1 shrink-0"></i>
                <RichText
                  value={category.benefits}
                  className="[&>p]:mb-1 [&>p:last-child]:mb-0"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-5 relative">
            <div className="relative h-72 md:h-84 w-full rounded-[2rem] overflow-hidden shadow-xl border-4 border-white bg-gray-100">
              {category.image && (
                <SmartImage
                  src={category.image}
                  alt={category.imageAlt || category.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 450px"
                  className="object-cover"
                />
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Objectives and Who It Supports */}
      {(objectives.length > 0 || category.whoItSupports) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {objectives.length > 0 && (
            <ScrollReveal
              variant="fade-right"
              className={`${
                category.whoItSupports ? 'lg:col-span-7' : 'lg:col-span-12'
              } bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm`}
            >
              <div className="flex items-center gap-3 mb-6">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${toneBg}`}
                >
                  <i className="fa-solid fa-bullseye text-lg"></i>
                </div>
                <h2 className="font-heading text-2xl font-bold text-gray-900">
                  Programme Objectives
                </h2>
              </div>

              <ul className="space-y-4">
                {objectives.map((objective, idx) => (
                  <li key={idx} className="flex items-start gap-3.5">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${toneBg}`}
                    >
                      <i className="fa-solid fa-check text-xs"></i>
                    </div>
                    <span className="text-gray-700 leading-relaxed font-medium">
                      {objective}
                    </span>
                  </li>
                ))}
              </ul>
            </ScrollReveal>
          )}

          {category.whoItSupports && (
            <ScrollReveal
              variant="fade-left"
              className={`${
                objectives.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'
              } bg-gradient-to-br from-white to-gray-50 rounded-[2rem] border border-gray-100 p-8 shadow-sm flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${toneBg}`}
                  >
                    <i className="fa-solid fa-users text-lg"></i>
                  </div>
                  <h2 className="font-heading text-2xl font-bold text-gray-900">
                    Who It Supports
                  </h2>
                </div>

                <p className="text-gray-600 leading-relaxed text-base mb-6">
                  {category.whoItSupports}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-gray-100/70 border border-gray-200/60 text-xs text-gray-600 flex items-center gap-2.5">
                <i className="fa-solid fa-heart-pulse text-brand-red text-base shrink-0"></i>
                <span>
                  All admissions undergo physical medical screening and
                  compassionate social casework.
                </span>
              </div>
            </ScrollReveal>
          )}
        </div>
      )}

      {/* Per-Program Impact Metrics & Report Summary */}
      {category.impactMetrics && category.impactMetrics.length > 0 && (
        <ScrollReveal variant="fade-up">
          <div className="bg-white rounded-[2rem] border border-gray-100 p-8 md:p-10 shadow-sm space-y-6">
            <div className="text-center max-w-3xl mx-auto">
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
                Reporting Period Impact &amp; Statistics
              </h3>
              {category.reportingSummary && (
                <p className="text-gray-600 text-sm md:text-base leading-relaxed italic">
                  “{category.reportingSummary}”
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4 border-t border-gray-100">
              {category.impactMetrics.map((metric, idx) => (
                <div
                  key={`${metric.label}-${idx}`}
                  className="text-center p-4 rounded-xl bg-gray-50/70 border border-gray-100"
                >
                  <p
                    className={`font-heading font-black text-3xl md:text-4xl ${accentColor} mb-1 tabular-nums`}
                  >
                    {metric.value}
                  </p>
                  <p className="text-xs font-bold text-gray-800 uppercase tracking-wide">
                    {metric.label}
                  </p>
                  {metric.subtext && (
                    <p className="text-[11px] text-gray-500 mt-1">
                      {metric.subtext}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}
    </div>
  );
}
