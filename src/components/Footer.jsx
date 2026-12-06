import Link from 'next/link';
import SmartImage from './SmartImage';
import { DEFAULT_GLOBAL } from '@/lib/cmsDefaults';

export default function Footer({ config }) {
  const siteInfo = config || DEFAULT_GLOBAL;
  const visibleQuickLinks = (siteInfo.footer?.links || []).filter(
    (link) => link && link.visible !== false && link.name && link.href
  );
  const socials = (Array.isArray(siteInfo.socials) ? siteInfo.socials : []).filter(
    (s) => s && s.href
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
  const hasSocialIcons = Boolean(whatsappClean || socials.length > 0);
  const hasRightColumns = visibleQuickLinks.length > 0 || hasContactDetails;

  return (
    <footer
      id="site-footer"
      className="bg-gray-900 dark:bg-[#050b18] dark:border-t dark:border-slate-800/80 text-white pt-20 pb-10 rounded-t-[3rem] mt-10 relative transition-colors duration-200"
    >
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex flex-col md:flex-row justify-between items-start gap-12 border-b border-gray-800 dark:border-slate-800/80 pb-12 mb-10">
          <div className={hasRightColumns ? 'w-full md:w-1/3' : 'w-full max-w-xl'}>
            <SmartImage
              src={siteInfo.logo || '/helping-hearts.jpeg'}
              alt={siteInfo.name || 'Helping Hearts'}
              width={108}
              height={64}
              className="mb-6 bg-white p-2 rounded-xl object-contain h-16 w-auto"
            />
            {siteInfo.tagline && (
              <p className="font-heading text-brand-red dark:text-rose-400 font-bold mb-3">
                {siteInfo.tagline}
              </p>
            )}
            {siteInfo.footer?.description && (
              <p className="text-gray-400 dark:text-slate-400 text-sm leading-relaxed mb-6">
                {siteInfo.footer.description}
              </p>
            )}
            {hasSocialIcons && (
              <div className="flex flex-wrap gap-3">
                {whatsappClean && (
                  <a
                    href={`https://wa.me/91${whatsappClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    className="w-10 h-10 rounded-full bg-gray-800 dark:bg-[#111e38] flex items-center justify-center transition hover:bg-green-600"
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
                    className={`w-10 h-10 rounded-full bg-gray-800 dark:bg-[#111e38] flex items-center justify-center transition ${
                      index % 2 === 0
                        ? 'hover:bg-brand-blue'
                        : 'hover:bg-brand-red'
                    }`}
                  >
                    <i className={social.icon}></i>
                  </a>
                ))}
              </div>
            )}
          </div>

          {hasRightColumns && (
            <div className="w-full md:w-2/3 flex flex-wrap md:flex-nowrap gap-12 justify-between">
              {visibleQuickLinks.length > 0 && (
                <div>
                  <h4 className="font-heading font-bold text-lg mb-6">
                    {siteInfo.footer?.quickLinksTitle || 'Quick Links'}
                  </h4>
                  <ul className="space-y-4 text-sm text-gray-400 dark:text-slate-400">
                    {visibleQuickLinks.map((link) => (
                      <li key={link.id || `${link.name}-${link.href}`}>
                        <Link
                          href={link.href}
                          className="hover:text-white transition inline-flex items-center gap-2"
                        >
                          <i className="fa-solid fa-minus text-brand-red dark:text-rose-400 w-3"></i>{' '}
                          {link.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {hasContactDetails && (
                <div>
                  <h4 className="font-heading font-bold text-lg mb-6">
                    {siteInfo.footer?.contactTitle || 'Contact Us'}
                  </h4>
                  <ul className="space-y-4 text-sm text-gray-400 dark:text-slate-400">
                    {addressLines.length > 0 && (
                      <li className="flex items-start gap-3">
                        <i className="fa-solid fa-location-dot mt-1 text-brand-red dark:text-rose-400"></i>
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
                    )}
                    {siteInfo.phone && (
                      <li className="flex items-center gap-3">
                        <i className="fa-solid fa-phone text-brand-red dark:text-rose-400"></i>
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
                          <span className="text-gray-500 dark:text-slate-500">
                            (WhatsApp)
                          </span>
                        </a>
                      </li>
                    )}
                    {siteInfo.email && (
                      <li className="flex items-center gap-3">
                        <i className="fa-solid fa-envelope text-brand-red dark:text-rose-400"></i>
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
                        <i className="fa-solid fa-clock mt-1 text-brand-red dark:text-rose-400"></i>
                        <span>{siteInfo.officeHours}</span>
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center text-xs text-gray-500 dark:text-slate-500 font-medium gap-4 text-center md:text-left">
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
