import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import DonateCTA from '@/components/DonateCTA';
import ImpactStats from '@/components/ImpactStats';
import CustomSectionsRenderer from '@/components/CustomSectionsRenderer';
import ScrollReveal from '@/components/animations/ScrollReveal';
import { ScrollStagger, ScrollStaggerItem } from '@/components/animations/ScrollStagger';
import {
  getDonatePageContent,
  getGlobalContent,
  getImpactContent,
} from '@/lib/cmsServer';
import { getAdaptiveCardGridClass } from '@/lib/layoutUtils';

export const metadata = {
  title: 'Donate Us | Helping Hearts NGO',
  description:
    'Help us rescue homeless people from the streets, run our shelters, and take healthcare to families across Coimbatore. Donate directly by scanning our UPI QR code.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function DonatePage() {
  const [siteInfo, impact, donatePage] = await Promise.all([
    getGlobalContent(),
    getImpactContent(),
    getDonatePageContent(),
  ]);

  const header = donatePage.header || {};
  const readyCard = donatePage.readyCard || {};
  const closingCta = donatePage.closingCta || {};

  const allocations = (
    Array.isArray(siteInfo.donation?.allocations)
      ? siteInfo.donation.allocations
      : []
  ).filter((item) => item && (item.label?.trim() || item.description?.trim()));

  const steps = (
    Array.isArray(donatePage.steps) ? donatePage.steps : []
  ).filter((step) => step && (step.title?.trim() || step.description?.trim()));

  const foundedYear = Number(siteInfo.foundedYear) || 2009;

  return (
    <>
      <PageHeader
        eyebrow={header.eyebrow || 'Every Rupee Counts'}
        title={header.title || 'Donate Us'}
        description={header.description}
        breadcrumb="Donate Us"
      />

      {/* Primary CTA + how the money is used */}
      <section className="py-16 lg:py-20 bg-brand-cream dark:bg-[#081021] overflow-hidden transition-colors">
        <div className="container mx-auto px-4 max-w-6xl">
          <ScrollReveal variant="fade-up" duration={0.65} className="mb-16">
            <div className="bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-14 text-center">
              <h2 className="font-heading text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-4">
                {readyCard.title || 'Ready to make a difference?'}
              </h2>
              {readyCard.description && (
                <p className="text-gray-500 dark:text-slate-400 text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
                  {readyCard.description}
                </p>
              )}
              <DonateCTA />
              {readyCard.securityNote && (
                <p className="text-sm text-gray-500 dark:text-slate-400 mt-6">
                  <i className="fa-solid fa-shield-halved text-brand-blue dark:text-blue-300 mr-2"></i>
                  {readyCard.securityNote}
                </p>
              )}
            </div>
          </ScrollReveal>

          {allocations.length > 0 && (
            <>
              <ScrollReveal variant="fade-up" className="text-center mb-14">
                <h2 className="font-heading text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
                  {donatePage.allocationsTitle || 'Where Your Money Goes'}
                </h2>
                <div className="w-16 h-2 bg-brand-red mx-auto rounded-full mb-6"></div>
                {donatePage.allocationsSubtitle && (
                  <p className="text-lg text-gray-500 dark:text-slate-400 max-w-2xl mx-auto">
                    {donatePage.allocationsSubtitle}
                  </p>
                )}
              </ScrollReveal>

              <ScrollStagger
                className={`grid grid-cols-1 ${
                  allocations.length === 1 ? 'max-w-2xl mx-auto' : 'md:grid-cols-2'
                } gap-8`}
              >
                {allocations.map((item, index) => (
                  <ScrollStaggerItem
                    key={item.id || item.label || index}
                    className="h-full"
                  >
                    <div className="bg-white dark:bg-[#0f1c36] p-8 rounded-[2rem] shadow-xl shadow-gray-200/50 dark:shadow-black/40 border border-gray-100 dark:border-slate-800 flex gap-6 group hover:-translate-y-2 transition-all duration-300 h-full">
                      <div
                        className={`w-16 h-16 shrink-0 rounded-2xl flex items-center justify-center text-2xl transition-all duration-300 group-hover:scale-110 group-hover:text-white ${
                          index % 2 === 0
                            ? 'bg-brand-softblue text-brand-blue group-hover:bg-brand-blue dark:bg-blue-500/15 dark:text-blue-300 dark:group-hover:bg-blue-600'
                            : 'bg-red-50 text-brand-red group-hover:bg-brand-red dark:bg-red-500/15 dark:text-rose-400 dark:group-hover:bg-brand-red'
                        }`}
                      >
                        <i
                          className={
                            item.icon || 'fa-solid fa-hand-holding-heart'
                          }
                        ></i>
                      </div>
                      <div>
                        <h3 className="font-heading text-xl font-bold text-gray-900 dark:text-white mb-2">
                          {item.label}
                        </h3>
                        <p className="text-gray-600 dark:text-slate-300 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </ScrollStaggerItem>
                ))}
              </ScrollStagger>
            </>
          )}
        </div>
      </section>

      {/* Real, CMS-driven impact figures */}
      <ImpactStats
        stats={impact.stats}
        title={impact.donateTitle || 'What Your Gift Has Already Done'}
        subtitle={
          impact.donateSubtitle ||
          'These are the figures behind the work your donation funds.'
        }
        className="py-16 lg:py-20 bg-white dark:bg-[#0d172c] border-y border-gray-100 dark:border-slate-800/80 transition-colors"
      />

      {/* How donating works */}
      <section className="py-16 lg:py-20 bg-brand-cream dark:bg-[#081021] overflow-hidden transition-colors">
        <div className="container mx-auto px-4 max-w-6xl">
          {steps.length > 0 && (
            <>
              <ScrollReveal variant="fade-up" className="text-center mb-14">
                <h2 className="font-heading text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
                  {donatePage.howItWorksTitle || 'How Donating Works'}
                </h2>
                <div className="w-16 h-2 bg-brand-red mx-auto rounded-full mb-6"></div>
              </ScrollReveal>

              <ScrollStagger
                className={`${getAdaptiveCardGridClass(steps.length, {
                  maxCols: 4,
                })} gap-8 mb-14`}
              >
                {steps.map((step, index) => (
                  <ScrollStaggerItem key={step.id || step.number || index}>
                    <span className="font-heading font-black text-5xl block mb-3 drop-shadow-sm text-brand-blue dark:text-blue-300 tabular-nums">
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
            </>
          )}

          {/* Safety notice */}
          <ScrollReveal variant="zoom-in" duration={0.65}>
            <div className="bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-12">
              <h3 className="font-heading text-2xl md:text-3xl font-black text-gray-900 dark:text-white mb-2">
                {donatePage.safetyHeading || 'Please donate safely'}
              </h3>
              <div className="w-12 h-1.5 bg-brand-red rounded-full mb-6"></div>
              <ul className="space-y-4 text-gray-600 dark:text-slate-300 leading-relaxed">
                <li className="flex items-start gap-3">
                  <i className="fa-solid fa-circle-check text-brand-red dark:text-rose-400 mt-1 shrink-0"></i>
                  <p>
                    We will <strong className="text-gray-900 dark:text-white">never</strong> ask for your card number, CVV,
                    UPI PIN, OTP, or net-banking password. Anyone who does is not
                    us.
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <i className="fa-solid fa-circle-check text-brand-red dark:text-rose-400 mt-1 shrink-0"></i>
                  <p>
                    Donate only through the QR code shown on this website, or
                    through details confirmed directly by our office
                    {siteInfo.phone ? (
                      <>
                        {' '}on{' '}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {siteInfo.phone}
                        </span>
                      </>
                    ) : null}
                    .
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <i className="fa-solid fa-circle-check text-brand-red dark:text-rose-400 mt-1 shrink-0"></i>
                  <p>
                    We cannot take responsibility for money given to any
                    individual or account we have not authorised.
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <i className="fa-solid fa-circle-check text-brand-red dark:text-rose-400 mt-1 shrink-0"></i>
                  <p>
                    Read our{' '}
                    <Link
                      href="/terms"
                      className="text-brand-blue dark:text-blue-300 font-semibold hover:underline"
                    >
                      Terms &amp; Conditions
                    </Link>{' '}
                    and{' '}
                    <Link
                      href="/privacy-policy"
                      className="text-brand-blue dark:text-blue-300 font-semibold hover:underline"
                    >
                      Privacy Policy{' '}
                    </Link>
                    before donating.
                  </p>
                </li>
              </ul>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <CustomSectionsRenderer sections={donatePage.customSections} startAlt />

      {/* Closing CTA */}
      <section className="py-20 bg-white dark:bg-[#0d172c] overflow-hidden transition-colors">
        <div className="container mx-auto px-4 max-w-6xl">
          <ScrollReveal variant="zoom-in" duration={0.65}>
            <div className="bg-gradient-to-br from-brand-blue to-[#07205c] dark:from-[#0f265c] dark:to-[#081534] dark:border dark:border-blue-900/60 rounded-[3rem] md:rounded-[5rem] p-10 md:p-20 relative overflow-hidden text-center shadow-2xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full translate-x-1/2 -translate-y-1/2"></div>
              <div className="absolute bottom-0 left-10 w-40 h-40 bg-brand-red opacity-20 rounded-full blur-2xl"></div>

              <div className="relative z-10">
                <h2 className="font-heading text-3xl md:text-5xl font-black text-white mb-6">
                  {closingCta.titlePrefix || 'Give what you can,'}{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-300 to-brand-red">
                    {closingCta.titleHighlight || 'today.'}
                  </span>
                </h2>
                <p className="text-blue-100 text-lg max-w-xl mx-auto mb-10">
                  {closingCta.description ||
                    `No amount is too small. Since ${foundedYear} this work has been kept going by ordinary people who each gave a little, and by volunteers who gave their time.`}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <DonateCTA
                    label={closingCta.primaryLabel || 'Donate Now'}
                    className="inline-flex items-center justify-center gap-3 bg-white text-brand-blue font-heading font-black text-lg px-8 py-4 rounded-full hover:scale-105 transition-transform btn-pulse-white"
                  />
                  <Link
                    href={closingCta.secondaryHref || '/join-us'}
                    className="inline-flex items-center justify-center gap-3 bg-brand-red text-white border-2 border-brand-red font-heading font-black text-lg px-8 py-4 rounded-full hover:bg-transparent transition-all"
                  >
                    {closingCta.secondaryLabel || 'Volunteer Instead'}{' '}
                    <i className="fa-solid fa-heart"></i>
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
