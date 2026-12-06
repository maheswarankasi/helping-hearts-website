import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import VolunteerForm from '@/components/VolunteerForm';
import ScrollReveal from '@/components/animations/ScrollReveal';
import { ScrollStagger, ScrollStaggerItem } from '@/components/animations/ScrollStagger';
import { getGlobalContent } from '@/lib/cmsServer';

export const metadata = {
  title: 'Join Us | Helping Hearts NGO',
  description:
    'Volunteer with Helping Hearts in Coimbatore — join street rescue drives, help at our shelters, support health camps, or lend your professional skills.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function buildReasons(foundedYear) {
  return [
    {
      icon: 'fa-solid fa-users-rays',
      title: 'Students Started This',
      description: `Helping Hearts was begun in ${foundedYear} by engineering students who decided life was more than academics. Young volunteers are still our greatest strength.`,
    },
    {
      icon: 'fa-solid fa-hand-holding-heart',
      title: 'Be There On the Ground',
      description:
        'Join a street rescue drive, help at a health camp, spend an afternoon with our residents. This is hands-on work, not paperwork.',
    },
    {
      icon: 'fa-solid fa-graduation-cap',
      title: 'Share Any Skill',
      description:
        'Medical, photography, accounts, driving, cooking, social media — we extend our support to any cause, so almost any skill finds a use.',
    },
  ];
}

const steps = [
  {
    number: '01',
    title: 'Fill in the form',
    description:
      'Tell us who you are, how you would like to help, and when you are free.',
  },
  {
    number: '02',
    title: 'We call you',
    description:
      'A coordinator gets in touch to understand your interests and answer your questions.',
  },
  {
    number: '03',
    title: 'Visit and induct',
    description:
      'Come and see a home, meet the staff, and go through our code of conduct and safeguarding practices.',
  },
  {
    number: '04',
    title: 'Start volunteering',
    description:
      'We match you to a home and a schedule that works for both sides.',
  },
];

export default async function JoinUsPage() {
  const siteInfo = await getGlobalContent();
  const foundedYear = Number(siteInfo.foundedYear) || 2009;
  const reasons = buildReasons(foundedYear);
  const phoneClean = (siteInfo.phone || '').replace(/\s/g, '');
  const hasTalkCard = Boolean(siteInfo.phone || siteInfo.officeHours);

  return (
    <>
      <PageHeader
        eyebrow="Become a Volunteer"
        title="Join Us"
        description="Our team's greatest strength is the consistent support and untiring efforts of the youth. Whatever you can offer — an hour a month or a skill we badly need — there is a place for you here."
        breadcrumb="Join Us"
      />

      {/* Why volunteer */}
      <section className="py-16 lg:py-20 bg-brand-cream dark:bg-[#081021] overflow-hidden transition-colors">
        <div className="container mx-auto px-4 max-w-7xl">
          <ScrollStagger className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reasons.map((reason, index) => (
              <ScrollStaggerItem key={reason.title} className="h-full">
                <div className="bg-white dark:bg-[#0f1c36] p-8 rounded-[2rem] shadow-xl shadow-gray-200/50 dark:shadow-black/40 border border-gray-100 dark:border-slate-800 hover:-translate-y-3 transition-all duration-300 group h-full flex flex-col">
                  <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-6 transition-all duration-300 group-hover:scale-110 group-hover:text-white ${
                      index % 2 === 0
                        ? 'bg-brand-softblue text-brand-blue group-hover:bg-brand-blue dark:bg-blue-500/15 dark:text-blue-300 dark:group-hover:bg-blue-600'
                        : 'bg-red-50 text-brand-red group-hover:bg-brand-red dark:bg-red-500/15 dark:text-rose-400 dark:group-hover:bg-brand-red'
                    }`}
                  >
                    <i className={reason.icon}></i>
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

      {/* How it works */}
      <section className="py-16 lg:py-20 bg-white dark:bg-[#0d172c] border-y border-gray-100 dark:border-slate-800/80 overflow-hidden transition-colors">
        <div className="container mx-auto px-4 max-w-6xl">
          <ScrollReveal variant="fade-up" className="text-center mb-14">
            <h2 className="font-heading text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
              How It Works
            </h2>
            <div className="w-16 h-2 bg-brand-red mx-auto rounded-full mb-6"></div>
            <p className="text-lg text-gray-500 dark:text-slate-400 max-w-2xl mx-auto">
              We keep the process simple, but we do take safeguarding
              seriously — our residents depend on it.
            </p>
          </ScrollReveal>

          <ScrollStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step) => (
              <ScrollStaggerItem key={step.number} className="relative">
                <span className="font-heading font-black text-5xl block mb-3 text-brand-blue dark:text-blue-300">
                  {step.number}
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
                Volunteer Sign-Up
              </h2>
              <div className="w-16 h-2 bg-brand-red rounded-full mb-4"></div>
              <p className="text-gray-500 dark:text-slate-400 mb-10">
                Fill this in and a coordinator will contact you. There is no
                obligation, and you can change your mind at any point.
              </p>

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
                    Good to know
                  </h3>
                  <ul className="space-y-4 text-blue-100 text-sm leading-relaxed">
                    <li className="flex items-start gap-3">
                      <i className="fa-solid fa-check text-brand-red dark:text-rose-400 mt-1"></i>
                      <p>Volunteering with us is unpaid and entirely voluntary.</p>
                    </li>
                    <li className="flex items-start gap-3">
                      <i className="fa-solid fa-check text-brand-red dark:text-rose-400 mt-1"></i>
                      <p>You must be 18 or older to volunteer on our premises.</p>
                    </li>
                    <li className="flex items-start gap-3">
                      <i className="fa-solid fa-check text-brand-red dark:text-rose-400 mt-1"></i>
                      <p>
                        Photographing or filming residents needs our written
                        permission, every time.
                      </p>
                    </li>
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
                    Rather talk first?
                  </h3>
                  <div className="w-12 h-1.5 bg-brand-red rounded-full mb-6"></div>
                  <p className="text-gray-500 dark:text-slate-400 mb-6 text-sm leading-relaxed">
                    Call us during office hours and ask anything — there is no
                    form to fill in before you do.
                  </p>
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
                  Prefer to give instead?
                </h3>
                <p className="text-gray-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                  If time is tight, a donation goes just as far. It funds
                  street rescues, our shelters, and our health camps.
                </p>
                <Link
                  href="/donate"
                  className="inline-flex items-center gap-3 bg-brand-red text-white font-heading font-bold px-7 py-3.5 rounded-full hover:bg-red-800 transition-colors shadow-lg shadow-brand-red/25"
                >
                  Donate Us <i className="fa-solid fa-hand-holding-heart"></i>
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </>
  );
}
