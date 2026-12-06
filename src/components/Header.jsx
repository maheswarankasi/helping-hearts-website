"use client";

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SmartImage from './SmartImage';
import { usePrograms, useSiteConfig } from './SiteConfigProvider';
import { getProgramCategories } from '@/lib/programs';

export default function Header() {
  const pathname = usePathname();
  const siteInfo = useSiteConfig();
  const livePrograms = usePrograms();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileProgramsOpen, setIsMobileProgramsOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  const programCategories = useMemo(
    () => getProgramCategories(livePrograms),
    [livePrograms]
  );

  const visibleNavLinks = (siteInfo.header?.links || []).filter(
    (link) => link && link.visible !== false && link.name && link.href
  );
  const ctaLabel = siteInfo.header?.ctaLabel || 'Join Us';
  const ctaHref = siteInfo.header?.ctaHref || '/join-us';
  const phoneClean = (siteInfo.phone || '').replace(/\s+/g, '');
  const socials = Array.isArray(siteInfo.socials) ? siteInfo.socials : [];

  // Solidify the glass nav once the page scrolls away from the top
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Slide the nav out of the way while the footer is in view
  useEffect(() => {
    const footer = document.getElementById('site-footer');
    if (!footer) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsHidden(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, [pathname]);

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setIsMobileProgramsOpen(false);
  };

  const isActive = (href) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <>
      {/* Contact strip */}
      <div className="bg-white text-brand-blue text-sm py-2 px-4 hidden md:block">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex space-x-6">
            {siteInfo.phone && (
              <a
                href={`tel:${phoneClean}`}
                className="hover:text-brand-red transition"
              >
                <i className="fa-solid fa-phone mr-2"></i> {siteInfo.phone}
              </a>
            )}
            {siteInfo.whatsapp && (
              <a
                href={`https://wa.me/91${siteInfo.whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-brand-red transition"
              >
                <i className="fa-brands fa-whatsapp mr-2 text-green-600"></i>{' '}
                {siteInfo.whatsappDisplay || siteInfo.whatsapp}
              </a>
            )}
            {siteInfo.email && (
              <a
                href={`mailto:${siteInfo.email}`}
                className="hidden lg:inline hover:text-brand-red transition"
              >
                <i className="fa-solid fa-envelope mr-2"></i> {siteInfo.email}
              </a>
            )}
            {siteInfo.shortAddress && (
              <a
                href={siteInfo.mapUrl || 'https://maps.app.goo.gl/829XT7dxZnk52BfMA'}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden xl:inline hover:text-brand-red transition"
              >
                <i className="fa-solid fa-location-dot mr-2"></i>{' '}
                {siteInfo.shortAddress}
              </a>
            )}
            {siteInfo.officeHours && (
              <span className="hidden 2xl:inline">
                <i className="fa-solid fa-clock mr-2"></i> {siteInfo.officeHours}
              </span>
            )}
          </div>
          <div className="flex space-x-4">
            {socials.map((social) => (
              <a
                key={social.id || social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.name}
                className="hover:text-brand-red transition"
              >
                <i className={social.icon}></i>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Floating glass navigation */}
      <div
        className={`fixed w-full top-4 sm:top-12 z-50 px-4 transition-transform duration-500 ease-in-out ${
          isHidden ? '-translate-y-full' : ''
        }`}
      >
        <header
          className={`container mx-auto max-w-6xl glass-nav border border-white/60 rounded-full px-6 py-3 flex justify-between items-center transition-all duration-300 ${
            isScrolled
              ? 'shadow-xl bg-white/95'
              : 'shadow-lg shadow-brand-blue/5'
          }`}
        >
          <Link href="/" className="flex items-center">
            <SmartImage
              src={siteInfo.logo || '/helping-hearts.jpeg'}
              alt={siteInfo.name || 'Helping Hearts'}
              width={81}
              height={48}
              priority
              className="object-contain rounded h-12 w-auto"
            />
          </Link>

          {/* Desktop menu */}
          <nav className="hidden lg:flex space-x-8 items-center font-semibold text-gray-600 text-sm">
            {visibleNavLinks.map((link) => {
              const isProgramsNav =
                link.href === '/programs' && programCategories.length > 0;

              if (!isProgramsNav) {
                return (
                  <Link
                    key={link.id || `${link.name}-${link.href}`}
                    href={link.href}
                    className={`hover:text-brand-red transition ${
                      isActive(link.href) ? 'text-brand-blue' : ''
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              }

              return (
                <div
                  key={link.id || `${link.name}-${link.href}`}
                  className="relative group py-1"
                >
                  <Link
                    href={link.href}
                    className={`inline-flex items-center gap-1.5 hover:text-brand-red transition ${
                      isActive(link.href) ? 'text-brand-blue' : ''
                    }`}
                  >
                    <span>{link.name}</span>
                    <i className="fa-solid fa-chevron-down text-[10px] opacity-70 transition-transform duration-200 group-hover:rotate-180"></i>
                  </Link>

                  <div className="invisible opacity-0 translate-y-2 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200 absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50 w-80">
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl p-4 max-h-[70vh] overflow-y-auto space-y-4">
                      {programCategories.map((cat) => (
                        <div key={cat.id}>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-brand-red px-2.5 mb-1.5">
                            {cat.label}
                          </p>
                          <ul className="space-y-0.5">
                            {cat.programs.map((prog) => {
                              const progHref =
                                cat.id === 'welfare_of_needy'
                                  ? '/programs#welfare-of-needy'
                                  : `/programs/${prog.slug}`;
                              return (
                                <li key={prog.id || prog.slug}>
                                  <Link
                                    href={progHref}
                                    className="block px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-700 hover:bg-brand-softblue hover:text-brand-blue transition-colors"
                                  >
                                    {prog.title}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}

                      <div className="pt-2.5 border-t border-gray-100">
                        <Link
                          href="/programs"
                          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-bold text-brand-blue hover:bg-brand-cream transition-colors"
                        >
                          <span>View All Programmes</span>
                          <i className="fa-solid fa-arrow-right text-[10px]"></i>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              href={ctaHref}
              className="bg-brand-red text-white px-6 py-2.5 rounded-full font-bold text-sm hover:bg-red-800 transition-all hover:scale-105 btn-pulse-red flex items-center gap-2"
            >
              {ctaLabel} <i className="fa-solid fa-heart"></i>
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            className="lg:hidden text-brand-blue text-xl bg-brand-softblue w-10 h-10 rounded-full flex items-center justify-center"
          >
            <i
              className={`fa-solid ${isMobileMenuOpen ? 'fa-xmark' : 'fa-bars'}`}
            ></i>
          </button>
        </header>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t rounded-[2rem] mt-2 shadow-xl absolute w-[calc(100%-2rem)] left-4">
            <div className="flex flex-col px-4 py-4 space-y-4 font-medium text-center">
              {visibleNavLinks.map((link) => {
                const isProgramsNav =
                  link.href === '/programs' && programCategories.length > 0;

                if (!isProgramsNav) {
                  return (
                    <Link
                      key={link.id || `${link.name}-${link.href}`}
                      href={link.href}
                      onClick={closeMobileMenu}
                      className={
                        isActive(link.href) ? 'text-brand-blue' : 'text-gray-600'
                      }
                    >
                      {link.name}
                    </Link>
                  );
                }

                return (
                  <div
                    key={link.id || `${link.name}-${link.href}`}
                    className="flex flex-col items-center"
                  >
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={link.href}
                        onClick={closeMobileMenu}
                        className={
                          isActive(link.href) ? 'text-brand-blue' : 'text-gray-600'
                        }
                      >
                        {link.name}
                      </Link>
                      <button
                        type="button"
                        aria-label="Toggle programmes list"
                        aria-expanded={isMobileProgramsOpen}
                        onClick={() =>
                          setIsMobileProgramsOpen((open) => !open)
                        }
                        className="w-6 h-6 rounded-full bg-brand-softblue text-brand-blue flex items-center justify-center text-[10px]"
                      >
                        <i
                          className={`fa-solid fa-chevron-down transition-transform ${
                            isMobileProgramsOpen ? 'rotate-180' : ''
                          }`}
                        ></i>
                      </button>
                    </div>

                    {isMobileProgramsOpen && (
                      <div className="mt-2.5 w-full max-w-xs bg-brand-cream rounded-2xl p-3 text-left space-y-2.5">
                        {programCategories.map((cat) => (
                          <div key={cat.id}>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-brand-red px-2 mb-1">
                              {cat.label}
                            </p>
                            <div className="space-y-1">
                              {cat.programs.map((prog) => {
                                const progHref =
                                  cat.id === 'welfare_of_needy'
                                    ? '/programs#welfare-of-needy'
                                    : `/programs/${prog.slug}`;
                                return (
                                  <Link
                                    key={prog.id || prog.slug}
                                    href={progHref}
                                    onClick={closeMobileMenu}
                                    className="block px-2 py-1 rounded-lg text-xs font-medium text-gray-700 hover:bg-white hover:text-brand-blue transition"
                                  >
                                    {prog.title}
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <Link
                href={ctaHref}
                onClick={closeMobileMenu}
                className="bg-brand-red text-white mx-auto px-6 py-2 rounded-full w-max btn-pulse-red"
              >
                {ctaLabel} <i className="fa-solid fa-heart"></i>
              </Link>
              <div className="pt-3 border-t border-gray-100 flex flex-col items-center gap-2 text-xs text-gray-600">
                {siteInfo.phone && (
                  <a
                    href={`tel:${phoneClean}`}
                    className="hover:text-brand-blue flex items-center gap-2 font-medium"
                  >
                    <i className="fa-solid fa-phone text-brand-red"></i> {siteInfo.phone}
                  </a>
                )}
                {siteInfo.email && (
                  <a
                    href={`mailto:${siteInfo.email}`}
                    className="hover:text-brand-blue flex items-center gap-2 font-medium"
                  >
                    <i className="fa-solid fa-envelope text-brand-red"></i> {siteInfo.email}
                  </a>
                )}
                {siteInfo.shortAddress && (
                  <a
                    href={siteInfo.mapUrl || 'https://maps.app.goo.gl/829XT7dxZnk52BfMA'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-brand-blue flex items-center gap-2 font-medium text-center"
                  >
                    <i className="fa-solid fa-location-dot text-brand-red"></i> {siteInfo.shortAddress} (Open Maps)
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
