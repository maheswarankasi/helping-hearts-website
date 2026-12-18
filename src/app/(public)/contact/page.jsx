import PageHeader from '@/components/PageHeader';
import ContactForm from '@/components/ContactForm';
import CustomSectionsRenderer from '@/components/CustomSectionsRenderer';
import ScrollReveal from '@/components/animations/ScrollReveal';
import { ScrollStagger, ScrollStaggerItem } from '@/components/animations/ScrollStagger';
import { getContactContent, getGlobalContent } from '@/lib/cmsServer';
import { getAdaptiveCardGridClass } from '@/lib/layoutUtils';

export const metadata = {
  title: 'Contact Us | Helping Hearts NGO',
  description:
    'Get in touch with Helping Hearts — visit us in Coimbatore, call, email, or send us a message through our contact form.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const toneStyles = {
  blue: 'bg-brand-softblue text-brand-blue group-hover:bg-brand-blue group-hover:text-white dark:bg-blue-500/15 dark:text-blue-300 dark:group-hover:bg-blue-600 dark:group-hover:text-white',
  red: 'bg-red-50 text-brand-red group-hover:bg-brand-red group-hover:text-white dark:bg-red-500/15 dark:text-rose-400 dark:group-hover:bg-brand-red dark:group-hover:text-white',
};

export default async function ContactPage() {
  const [contact, siteInfo] = await Promise.all([
    getContactContent(),
    getGlobalContent(),
  ]);

  const addressLines = (
    Array.isArray(siteInfo.address)
      ? siteInfo.address
      : [siteInfo.address || '']
  ).filter((line) => String(line || '').trim() !== '');
  const phoneClean = (siteInfo.phone || '').replace(/\s+/g, '');
  const whatsappClean = (siteInfo.whatsapp || '').replace(/\D/g, '');
  const socials = (Array.isArray(siteInfo.socials) ? siteInfo.socials : []).filter(
    (s) => s && s.href
  );

  const contactCards = [
    addressLines.length > 0
      ? {
          icon: 'fa-solid fa-location-dot',
          label: 'Visit Us',
          lines: addressLines,
          href: siteInfo.mapUrl || 'https://maps.app.goo.gl/829XT7dxZnk52BfMA',
          external: true,
          tone: 'blue',
        }
      : null,
    siteInfo.phone
      ? {
          icon: 'fa-solid fa-phone',
          label: 'Call Us',
          lines: [siteInfo.phone, siteInfo.officeHours].filter(Boolean),
          href: `tel:${phoneClean}`,
          external: false,
          tone: 'red',
        }
      : null,
    whatsappClean
      ? {
          icon: 'fa-brands fa-whatsapp',
          label: 'WhatsApp',
          lines: [
            siteInfo.whatsappDisplay || siteInfo.whatsapp,
            'Message us any time',
          ].filter(Boolean),
          href: `https://wa.me/91${whatsappClean}`,
          external: true,
          tone: 'red',
        }
      : null,
    siteInfo.email
      ? {
          icon: 'fa-solid fa-envelope',
          label: 'Email Us',
          lines: [siteInfo.email, 'We will reply as soon as possible'].filter(
            Boolean
          ),
          href: `mailto:${siteInfo.email}`,
          external: false,
          tone: 'blue',
        }
      : null,
  ].filter(Boolean);

  const hasDirectTalk = Boolean(siteInfo.phone || whatsappClean || siteInfo.email);
  const hasSocials = socials.length > 0;
  const hasRightSidebar = hasDirectTalk || hasSocials;

  return (
    <>
      <PageHeader
        eyebrow={contact.header?.eyebrow || "We'd Love To Hear From You"}
        title={contact.header?.title || 'Contact Us'}
        description={contact.header?.description}
        breadcrumb="Contact"
      />

      {/* Contact detail cards — hidden if all contact fields are empty */}
      {contactCards.length > 0 && (
        <section className="py-16 lg:py-20 bg-brand-cream dark:bg-[#081021] overflow-hidden transition-colors">
          <div className="container mx-auto px-4 max-w-6xl">
            <ScrollStagger
              className={`${getAdaptiveCardGridClass(contactCards.length, {
                maxCols: 4,
              })} gap-8`}
            >
              {contactCards.map((card) => (
                <ScrollStaggerItem key={card.label} className="h-full">
                  <a
                    href={card.href}
                    target={card.external ? '_blank' : undefined}
                    rel={card.external ? 'noopener noreferrer' : undefined}
                    className="bg-white dark:bg-[#0f1c36] p-8 rounded-[2rem] shadow-xl shadow-gray-200/50 dark:shadow-black/40 border border-gray-100 dark:border-slate-800 hover:-translate-y-2 transition-all duration-300 group block h-full flex flex-col"
                  >
                    <div
                      className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-6 transition-all duration-300 group-hover:scale-110 ${
                        toneStyles[card.tone]
                      }`}
                    >
                      <i className={card.icon}></i>
                    </div>
                    <h3 className="font-heading text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-brand-blue dark:group-hover:text-blue-300 transition-colors">
                      {card.label}
                    </h3>
                    <div className="grow">
                      {card.lines.map((line, i) => (
                        <p
                          key={i}
                          className="text-gray-600 dark:text-slate-300 leading-relaxed text-sm break-words"
                        >
                          {line}
                        </p>
                      ))}
                    </div>
                  </a>
                </ScrollStaggerItem>
              ))}
            </ScrollStagger>
          </div>
        </section>
      )}

      {/* Form + socials */}
      <section
        className={`${
          contactCards.length > 0 ? 'pb-20 lg:pb-24' : 'py-16 lg:py-24'
        } bg-brand-cream dark:bg-[#081021] overflow-hidden transition-colors`}
      >
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
            <ScrollReveal
              variant="fade-right"
              duration={0.65}
              className={`${
                hasRightSidebar
                  ? 'lg:col-span-3'
                  : 'lg:col-span-5 max-w-3xl mx-auto w-full'
              } bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-12`}
            >
              <h2 className="font-heading text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-2">
                {contact.formHeading || 'Send Us a Message'}
              </h2>
              <div className="w-16 h-2 bg-brand-red rounded-full mb-4"></div>
              {contact.formSubheading && (
                <p className="text-gray-500 dark:text-slate-400 mb-10">
                  {contact.formSubheading}
                </p>
              )}

              <ContactForm />
            </ScrollReveal>

            {hasRightSidebar && (
              <ScrollReveal
                variant="fade-left"
                duration={0.65}
                delay={0.1}
                className="lg:col-span-2 space-y-8"
              >
                {hasDirectTalk && (
                  <div className="bg-gradient-to-br from-brand-blue to-[#07205c] dark:from-[#0f265c] dark:to-[#081534] dark:border dark:border-blue-900/60 rounded-[2.5rem] p-8 md:p-10 text-white relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white opacity-5 rounded-full translate-x-1/3 -translate-y-1/3"></div>
                    <div className="absolute bottom-0 left-6 w-28 h-28 bg-brand-red opacity-20 rounded-full blur-2xl"></div>

                    <div className="relative z-10">
                      <h3 className="font-heading text-2xl font-black mb-4">
                        {contact.talkBox?.heading || 'Prefer to talk?'}
                      </h3>
                      {contact.talkBox?.description && (
                        <p className="text-blue-100 mb-8 leading-relaxed">
                          {contact.talkBox.description}
                        </p>
                      )}

                      {siteInfo.phone && (
                        <a
                          href={`tel:${phoneClean}`}
                          className="flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-5 py-4 mb-4 hover:bg-white hover:text-brand-blue transition-all group"
                        >
                          <span className="w-10 h-10 rounded-full bg-brand-red text-white flex items-center justify-center shrink-0">
                            <i className="fa-solid fa-phone"></i>
                          </span>
                          <span className="font-bold">{siteInfo.phone}</span>
                        </a>
                      )}

                      {whatsappClean && (
                        <a
                          href={`https://wa.me/91${whatsappClean}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-5 py-4 mb-4 hover:bg-white hover:text-brand-blue transition-all"
                        >
                          <span className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center shrink-0">
                            <i className="fa-brands fa-whatsapp"></i>
                          </span>
                          <span className="font-bold">
                            {siteInfo.whatsappDisplay || siteInfo.whatsapp}
                          </span>
                        </a>
                      )}

                      {siteInfo.email && (
                        <a
                          href={`mailto:${siteInfo.email}`}
                          className="flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-5 py-4 hover:bg-white hover:text-brand-blue transition-all"
                        >
                          <span className="w-10 h-10 rounded-full bg-brand-red text-white flex items-center justify-center shrink-0">
                            <i className="fa-solid fa-envelope"></i>
                          </span>
                          <span className="font-bold break-all">
                            {siteInfo.email}
                          </span>
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {hasSocials && (
                  <div className="bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-8 md:p-10">
                    <h3 className="font-heading text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      {contact.socialBox?.heading || 'Follow Our Journey'}
                    </h3>
                    <div className="w-12 h-1.5 bg-brand-red rounded-full mb-6"></div>
                    {contact.socialBox?.description && (
                      <p className="text-gray-500 dark:text-slate-400 mb-6">
                        {contact.socialBox.description}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-3">
                      {socials.map((social, index) => (
                        <a
                          key={social.id || social.name}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={social.name}
                          className={`w-12 h-12 rounded-full bg-brand-cream dark:bg-[#142342] text-gray-600 dark:text-slate-200 flex items-center justify-center text-lg transition-all hover:scale-110 hover:text-white ${
                            index % 2 === 0
                              ? 'hover:bg-brand-blue'
                              : 'hover:bg-brand-red'
                          }`}
                        >
                          <i className={social.icon}></i>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </ScrollReveal>
            )}
          </div>
        </div>
      </section>
      <CustomSectionsRenderer sections={contact.customSections} startAlt />
    </>
  );
}
