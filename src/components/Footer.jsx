import Link from 'next/link';
import SmartImage from './SmartImage';
import { DEFAULT_GLOBAL } from '@/lib/cmsDefaults';
import { getDefaultProgramsNormalized } from '@/lib/programs';

export default function Footer({ config, programs }) {
  const siteInfo = config || DEFAULT_GLOBAL;
  const livePrograms =
    Array.isArray(programs) && programs.length > 0
      ? programs
      : getDefaultProgramsNormalized();
  const footerPrograms = livePrograms.filter(
    (p) => p.category !== 'welfare_of_needy'
  );
  const hasNeedyPrograms = livePrograms.some(
    (p) => p.category === 'welfare_of_needy'
  );
  const visibleQuickLinks = (siteInfo.footer?.links || []).filter(
    (link) => link && link.visible !== false && link.name && link.href
  );
  const socials = Array.isArray(siteInfo.socials) ? siteInfo.socials : [];
  const addressLines = Array.isArray(siteInfo.address)
    ? siteInfo.address
    : [siteInfo.address || ''];
  const phoneClean = (siteInfo.phone || '').replace(/\s/g, '');
  const whatsappClean = (siteInfo.whatsapp || '').replace(/\D/g, '');

  return (
    <footer
      id="site-footer"
      className="bg-gray-900 text-white pt-20 pb-10 rounded-t-[3rem] mt-10 relative"
    >
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex flex-col md:flex-row justify-between items-start gap-12 border-b border-gray-800 pb-12 mb-10">
          <div className="w-full md:w-1/3">
            <SmartImage
              src={siteInfo.logo || '/helping-hearts.jpeg'}
              alt={siteInfo.name || 'Helping Hearts'}
              width={108}
              height={64}
              className="mb-6 bg-white p-2 rounded-xl object-contain h-16 w-auto"
            />
            <p className="font-heading text-brand-red font-bold mb-3">
              {siteInfo.tagline}
            </p>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              {siteInfo.footer?.description}
            </p>
            <div className="flex space-x-3">
              {whatsappClean && (
                <a
                  href={`https://wa.me/91${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center transition hover:bg-green-600"
                >
                  <i className="fa-brands fa-whatsapp"></i>
                </a>
              )}
              {socials.map((social, index) => (
                <a
                  key={social.id || social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className={`w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center transition ${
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

          <div className="w-full md:w-2/3 flex flex-wrap md:flex-nowrap gap-12 justify-between">
            <div>
              <h4 className="font-heading font-bold text-lg mb-6">
                {siteInfo.footer?.quickLinksTitle || 'Quick Links'}
              </h4>
              <ul className="space-y-4 text-sm text-gray-400">
                {visibleQuickLinks.map((link) => (
                  <li key={link.id || `${link.name}-${link.href}`}>
                    <Link
                      href={link.href}
                      className="hover:text-white transition inline-flex items-center gap-2"
                    >
                      <i className="fa-solid fa-minus text-brand-red w-3"></i>{' '}
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {(footerPrograms.length > 0 || hasNeedyPrograms) && (
              <div>
                <h4 className="font-heading font-bold text-lg mb-6">
                  Our Programmes
                </h4>
                <ul className="space-y-3.5 text-sm text-gray-400 max-w-xs">
                  {footerPrograms.map((prog) => (
                    <li key={prog.id || prog.slug}>
                      <Link
                        href={`/programs/${prog.slug}`}
                        className="hover:text-white transition inline-flex items-start gap-2"
                      >
                        <i className="fa-solid fa-minus text-brand-red w-3 mt-1 shrink-0"></i>
                        <span>{prog.title}</span>
                      </Link>
                    </li>
                  ))}
                  {hasNeedyPrograms && (
                    <li>
                      <Link
                        href="/programs#welfare-of-needy"
                        className="hover:text-white transition inline-flex items-start gap-2"
                      >
                        <i className="fa-solid fa-minus text-brand-red w-3 mt-1 shrink-0"></i>
                        <span>Welfare of Needy People</span>
                      </Link>
                    </li>
                  )}
                </ul>
              </div>
            )}

            <div>
              <h4 className="font-heading font-bold text-lg mb-6">
                {siteInfo.footer?.contactTitle || 'Contact Us'}
              </h4>
              <ul className="space-y-4 text-sm text-gray-400">
                <li className="flex items-start gap-3">
                  <i className="fa-solid fa-location-dot mt-1 text-brand-red"></i>
                  <a
                    href={siteInfo.mapUrl || 'https://maps.app.goo.gl/829XT7dxZnk52BfMA'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition"
                  >
                    {addressLines.map((line, i) => (
                      <span key={i}>
                        {line}
                        {i < addressLines.length - 1 && <br />}
                      </span>
                    ))}
                  </a>
                </li>
                {siteInfo.phone && (
                  <li className="flex items-center gap-3">
                    <i className="fa-solid fa-phone text-brand-red"></i>
                    <a
                      href={`tel:${phoneClean}`}
                      className="hover:text-white transition"
                    >
                      {siteInfo.phone}
                    </a>
                  </li>
                )}
                {whatsappClean && (
                  <li className="flex items-center gap-3">
                    <i className="fa-brands fa-whatsapp text-green-500"></i>
                    <a
                      href={`https://wa.me/91${whatsappClean}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition"
                    >
                      {siteInfo.whatsappDisplay || siteInfo.whatsapp}{' '}
                      <span className="text-gray-500">(WhatsApp)</span>
                    </a>
                  </li>
                )}
                {siteInfo.email && (
                  <li className="flex items-center gap-3">
                    <i className="fa-solid fa-envelope text-brand-red"></i>
                    <a
                      href={`mailto:${siteInfo.email}`}
                      className="hover:text-white transition break-all"
                    >
                      {siteInfo.email}
                    </a>
                  </li>
                )}
                {siteInfo.officeHours && (
                  <li className="flex items-start gap-3">
                    <i className="fa-solid fa-clock mt-1 text-brand-red"></i>
                    <span>{siteInfo.officeHours}</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center text-xs text-gray-500 font-medium gap-4 text-center md:text-left">
          <p>
            &copy; {new Date().getFullYear()}{' '}
            {siteInfo.footer?.copyrightText ||
              'Helping Hearts NGO. All Rights Reserved.'}
          </p>
          <div className="flex gap-6">
            <Link href="/privacy-policy" className="hover:text-white transition">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
