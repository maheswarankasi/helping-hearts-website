import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import VolunteerForm from '@/components/VolunteerForm';
import CustomSectionsRenderer from '@/components/CustomSectionsRenderer';
import ScrollReveal from '@/components/animations/ScrollReveal';
import { ScrollStagger, ScrollStaggerItem } from '@/components/animations/ScrollStagger';
import { getGlobalContent, getJoinPageContent } from '@/lib/cmsServer';
import { getAdaptiveCardGridClass } from '@/lib/layoutUtils';

export const metadata = {
  title: 'Join Us | Helping Hearts NGO',
  description:
    'Volunteer with Helping Hearts in Coimbatore — join street rescue drives, help at our shelters, support health camps, or lend your professional skills.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function JoinUsPage() {
  const [siteInfo, joinPage] = await Promise.all([
    getGlobalContent(),
    getJoinPageContent(),
  ]);

  const header = joinPage.header || {};
  const reasons = (
    Array.isArray(joinPage.reasons) ? joinPage.reasons : []
  ).filter((r) => r && (r.title?.trim() || r.description?.trim()));
  const steps = (
    Array.isArray(joinPage.steps) ? joinPage.steps : []
  ).filter((s) => s && (s.title?.trim() || s.description?.trim()));
  const goodToKnowPoints = (
    Array.isArray(joinPage.goodToKnowPoints) ? joinPage.goodToKnowPoints : []
  ).filter((pt) => String(pt || '').trim() !== '');

  const phoneClean = (siteInfo.phone || '').replace(/\s/g, '');
  const hasTalkCard = Boolean(siteInfo.phone || siteInfo.officeHours);

  return (
    <>
      <PageHeader
        eyebrow={header.eyebrow || 'Become a Volunteer'}
        title={header.title || 'Join Us'}
        description={header.description}
        breadcrumb="Join Us"
      />

      {/* Why volunteer */}
      {reasons.length > 0 && (
        <section className="py-16 lg:py-20 bg-brand-cream dark:bg-[#081021] overflow-hidden transition-colors">
          <div className="container mx-auto px-4 max-w-7xl">
            <ScrollStagger className={`${getAdaptiveCardGridClass(reasons.length)} gap-8`}>
              {reasons.map((reason, index) => (
                <ScrollStaggerItem key={reason.id || reason.title || index} className="h-full">
                  <div className="bg-white dark:bg-[#0f1c36] p-8 rounded-[2rem] shadow-xl shadow-gray-200/50 dark:shadow-black/40 border border-gray-100 dark:border-slate-800 hover:-translate-y-3 transition-all duration-300 group h-full flex flex-col">
                    <div
                      className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-6 transition-all duration-300 group-hover:scale-110 group-hover:text-white ${
                        index % 2 === 0
                          ? 'bg-brand-softblue text-brand-blue group-hover:bg-brand-blue dark:bg-blue-500/15 dark:text-blue-300 dark:group-hover:bg-blue-600'
                          : 'bg-red-50 text-brand-red group-hover:bg-brand-red dark:bg-red-500/15 dark:text-rose-400 dark:group-hover:bg-brand-red'
                      }`}
                    >
                      <i className={reason.icon || 'fa-solid fa-heart'}></i>
                    </div>
                    <h3 className="font-heading text-2xl font-bold text-gray-900 dark:text-white mb-3">
                      {reason.title}
                    </h3>
                    <p className="text-gray-600 dark:text-slate-300 leading-relaxed grow">
                      {reason.description}
                    </p>
                  </div>
                </ScrollStaggerItem>
              ))}
            </ScrollStagger>
          </div>
        </section>
      )}

      {/* How it works */}
      {steps.length > 0 && (
        <section className="py-16 lg:py-20 bg-white dark:bg-[#0d172c] border-y border-gray-100 dark:border-slate-800/80 overflow-hidden transition-colors">
          <div className="container mx-auto px-4 max-w-6xl">
            <ScrollReveal variant="fade-up" className="text-center mb-14">
              <h2 className="font-heading text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
                {joinPage.howItWorksTitle || 'How It Works'}
              </h2>
              <div className="w-16 h-2 bg-brand-red mx-auto rounded-full mb-6"></div>
              {joinPage.howItWorksSubtitle && (
                <p className="text-lg text-gray-500 dark:text-slate-400 max-w-2xl mx-auto">
                  {joinPage.howItWorksSubtitle}
                </p>
              )}
            </ScrollReveal>

            <ScrollStagger
              className={`${getAdaptiveCardGridClass(steps.length, {
                maxCols: 4,
              })} gap-8`}
            >
              {steps.map((step, index) => (
                <ScrollStaggerItem
                  key={step.id || step.number || index}
                  className="relative"
                >
                  <span className="font-heading font-black text-5xl block mb-3 text-brand-blue dark:text-blue-300 tabular-nums">
                    {step.number || String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-heading text-xl font-bold text-gray-900 dark:text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 dark:text-slate-300 text-sm leading-relaxed">
                    {step.description}
                  </p>
                </ScrollStaggerItem>
              ))}
            </ScrollStagger>
          </div>
        </section>
      )}

      {/* Sign-up form */}
      <section
        id="volunteer-form"
        className="py-16 lg:py-24 bg-brand-cream dark:bg-[#081021] overflow-hidden transition-colors"
      >
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
            <ScrollReveal
              variant="fade-right"
              duration={0.65}
              className="lg:col-span-3 bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-12"
            >
              <h2 className="font-heading text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-2">
                {joinPage.formHeading || 'Volunteer Sign-Up'}
              </h2>
              <div className="w-16 h-2 bg-brand-red rounded-full mb-4"></div>
              {joinPage.formSubtitle && (
                <p className="text-gray-500 dark:text-slate-400 mb-10">
                  {joinPage.formSubtitle}
                </p>
              )}

              <VolunteerForm />
            </ScrollReveal>

            <ScrollReveal
              variant="fade-left"
              duration={0.65}
              delay={0.1}
              className="lg:col-span-2 space-y-8"
            >
              <div className="bg-gradient-to-br from-brand-blue to-[#07205c] dark:from-[#0f265c] dark:to-[#081534] dark:border dark:border-blue-900/60 rounded-[2.5rem] p-8 md:p-10 text-white relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white opacity-5 rounded-full translate-x-1/3 -translate-y-1/3"></div>
                <div className="absolute bottom-0 left-6 w-28 h-28 bg-brand-red opacity-20 rounded-full blur-2xl"></div>

                <div className="relative z-10">
                  <h3 className="font-heading text-2xl font-black mb-4">
                    {joinPage.goodToKnowTitle || 'Good to know'}
                  </h3>
                  <ul className="space-y-4 text-blue-100 text-sm leading-relaxed">
                    {goodToKnowPoints.map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <i className="fa-solid fa-check text-brand-red dark:text-rose-400 mt-1"></i>
                        <p>{pt}</p>
                      </li>
                    ))}
                    <li className="flex items-start gap-3">
                      <i className="fa-solid fa-check text-brand-red dark:text-rose-400 mt-1"></i>
                      <p>
                        Your details are used only to coordinate volunteering.
                        See our{' '}
                        <Link
                          href="/privacy-policy"
                          className="underline hover:text-white"
                        >
                          Privacy Policy
                        </Link>
                        .
                      </p>
                    </li>
                  </ul>
                </div>
              </div>

              {hasTalkCard && (
                <div className="bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-10">
                  <h3 className="font-heading text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {joinPage.talkBoxTitle || 'Rather talk first?'}
                  </h3>
                  <div className="w-12 h-1.5 bg-brand-red rounded-full mb-6"></div>
                  {joinPage.talkBoxDescription && (
                    <p className="text-gray-500 dark:text-slate-400 mb-6 text-sm leading-relaxed">
                      {joinPage.talkBoxDescription}
                    </p>
                  )}
                  {siteInfo.phone && (
                    <a
                      href={`tel:${phoneClean}`}
                      className="flex items-center gap-4 bg-brand-cream dark:bg-[#142342] rounded-2xl px-5 py-4 hover:bg-brand-softblue dark:hover:bg-[#1b2e55] transition-colors"
                    >
                      <span className="w-10 h-10 rounded-full bg-brand-red text-white flex items-center justify-center shrink-0">
                        <i className="fa-solid fa-phone"></i>
                      </span>
                      <span className="font-bold text-gray-800 dark:text-white">
                        {siteInfo.phone}
                      </span>
                    </a>
                  )}
                  {siteInfo.officeHours && (
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-4">
                      <i className="fa-solid fa-clock text-brand-red dark:text-rose-400 mr-2"></i>
                      {siteInfo.officeHours}
                    </p>
                  )}
                </div>
              )}

              <div className="bg-red-50 dark:bg-red-950/30 rounded-[2.5rem] border border-red-100 dark:border-red-900/50 p-8 md:p-10">
                <h3 className="font-heading text-2xl font-bold text-gray-900 dark:text-white mb-3">
                  {joinPage.giveBoxTitle || 'Prefer to give instead?'}
                </h3>
                {joinPage.giveBoxDescription && (
                  <p className="text-gray-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                    {joinPage.giveBoxDescription}
                  </p>
                )}
                <Link
                  href="/donate"
                  className="inline-flex items-center gap-3 bg-brand-red text-white font-heading font-bold px-7 py-3.5 rounded-full hover:bg-red-800 transition-colors shadow-lg shadow-brand-red/25"
                >
                  {joinPage.giveBoxCtaLabel || 'Donate Us'}{' '}
                  <i className="fa-solid fa-hand-holding-heart"></i>
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <CustomSectionsRenderer sections={joinPage.customSections} startAlt />
    </>
  );
}
