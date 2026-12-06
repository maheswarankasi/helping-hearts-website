"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SmartImage from './SmartImage';
import ThemeToggle from './ThemeToggle';
import { useSiteConfig } from './SiteConfigProvider';

export default function Header() {
  const pathname = usePathname();
  const siteInfo = useSiteConfig() || {};
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  const visibleNavLinks = (siteInfo.header?.links || []).filter(
    (link) => link && link.visible !== false && link.name && link.href
  );
  const ctaLabel = siteInfo.header?.ctaLabel || 'Join Us';
  const ctaHref = siteInfo.header?.ctaHref || '/join-us';
  const phoneClean = (siteInfo.phone || '').replace(/\s+/g, '');
  const whatsappClean = (siteInfo.whatsapp || '').replace(/\D/g, '');
  const socials = (Array.isArray(siteInfo.socials) ? siteInfo.socials : []).filter(
    (s) => s && s.href
  );

  const hasContactInfo = Boolean(
    siteInfo.phone ||
      whatsappClean ||
      siteInfo.email ||
      siteInfo.shortAddress ||
      siteInfo.officeHours
  );
  const showTopStrip = hasContactInfo || socials.length > 0;
  const hasMobileContact = Boolean(
    siteInfo.phone || siteInfo.email || siteInfo.shortAddress
  );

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

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const isActive = (href) =>
    href === '/' ? pathname === '/' : pathname?.startsWith(href);

  return (
    <>
      {/* Contact strip — hidden automatically if all contact & social fields are empty */}
      {showTopStrip && (
        <div className="bg-white text-brand-blue dark:bg-[#0b1529] dark:text-slate-300 dark:border-b dark:border-slate-800/70 text-sm py-2 px-4 hidden md:block transition-colors duration-200">
          <div className="container mx-auto flex justify-between items-center gap-4">
            <div className="flex items-center space-x-6 min-w-0">
              {siteInfo.phone && (
                <a
                  href={`tel:${phoneClean}`}
                  className="hover:text-brand-red dark:hover:text-rose-400 transition whitespace-nowrap"
                >
                  <i className="fa-solid fa-phone mr-2"></i> {siteInfo.phone}
                </a>
              )}
              {whatsappClean && (
                <a
                  href={`https://wa.me/91${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brand-red dark:hover:text-rose-400 transition whitespace-nowrap"
                >
                  <i className="fa-brands fa-whatsapp mr-2 text-green-600 dark:text-emerald-400"></i>{' '}
                  {siteInfo.whatsappDisplay || siteInfo.whatsapp}
                </a>
              )}
              {siteInfo.email && (
                <a
                  href={`mailto:${siteInfo.email}`}
                  className="hidden lg:inline hover:text-brand-red dark:hover:text-rose-400 transition truncate"
                >
                  <i className="fa-solid fa-envelope mr-2"></i> {siteInfo.email}
                </a>
              )}
              {siteInfo.shortAddress && (
                <a
                  href={siteInfo.mapUrl || 'https://maps.app.goo.gl/829XT7dxZnk52BfMA'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden xl:inline hover:text-brand-red dark:hover:text-rose-400 transition truncate"
                >
                  <i className="fa-solid fa-location-dot mr-2"></i>{' '}
                  {siteInfo.shortAddress}
                </a>
              )}
              {siteInfo.officeHours && (
                <span className="hidden 2xl:inline whitespace-nowrap">
                  <i className="fa-solid fa-clock mr-2"></i> {siteInfo.officeHours}
                </span>
              )}
            </div>
            {socials.length > 0 && (
              <div className="flex items-center space-x-4 shrink-0">
                {socials.map((social) => (
                  <a
                    key={social.id || social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="hover:text-brand-red dark:hover:text-rose-400 transition"
                  >
                    <i className={social.icon}></i>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating glass navigation */}
      <div
        className={`fixed w-full ${
          showTopStrip ? 'top-4 sm:top-12' : 'top-4'
        } z-50 px-4 transition-transform duration-500 ease-in-out ${
          isHidden ? '-translate-y-full' : ''
        }`}
      >
        <header
          className={`container mx-auto max-w-6xl glass-nav border border-white/60 dark:border-slate-700/70 rounded-full px-4 sm:px-6 py-2.5 sm:py-3 flex justify-between items-center gap-3 transition-all duration-300 ${
            isScrolled
              ? 'shadow-xl bg-white/95 dark:bg-[#0d172c]/95 dark:shadow-black/40'
              : 'shadow-lg shadow-brand-blue/5 dark:shadow-black/30'
          }`}
        >
          <Link href="/" className="flex items-center shrink-0">
            <span className="inline-flex items-center rounded-xl dark:bg-white/95 dark:px-1.5 dark:py-0.5 transition-colors">
              <SmartImage
                src={siteInfo.logo || '/helping-hearts.jpeg'}
                alt={siteInfo.name || 'Helping Hearts'}
                width={81}
                height={48}
                priority
                className="object-contain rounded h-11 sm:h-12 w-auto"
              />
            </span>
          </Link>

          {/* Desktop menu */}
          {visibleNavLinks.length > 0 && (
            <nav className="hidden lg:flex space-x-7 xl:space-x-8 items-center font-semibold text-gray-600 dark:text-slate-300 text-sm">
              {visibleNavLinks.map((link) => (
                <Link
                  key={link.id || `${link.name}-${link.href}`}
                  href={link.href}
                  className={`hover:text-brand-red dark:hover:text-rose-400 transition ${
                    isActive(link.href)
                      ? 'text-brand-blue dark:text-blue-300 font-bold'
                      : ''
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          )}

          {/* Desktop theme toggle + CTA */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <ThemeToggle />
            {ctaLabel && ctaHref && (
              <Link
                href={ctaHref}
                className="bg-brand-red text-white px-6 py-2.5 rounded-full font-bold text-sm hover:bg-red-800 transition-all hover:scale-105 btn-pulse-red flex items-center gap-2"
              >
                {ctaLabel} <i className="fa-solid fa-heart"></i>
              </Link>
            )}
          </div>

          {/* Mobile quick actions: Theme Toggle + Hamburger */}
          <div className="flex lg:hidden items-center gap-2">
            <div className="md:hidden">
              <ThemeToggle />
            </div>
            <button
              type="button"
              aria-label="Toggle navigation"
              aria-expanded={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              className="text-brand-blue dark:text-blue-300 text-xl bg-brand-softblue dark:bg-[#142342] dark:border dark:border-slate-700 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
            >
              <i
                className={`fa-solid ${isMobileMenuOpen ? 'fa-xmark' : 'fa-bars'}`}
              ></i>
            </button>
          </div>
        </header>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white dark:bg-[#0f1c36] border border-gray-100 dark:border-slate-800 rounded-[2rem] mt-2 shadow-xl dark:shadow-black/50 absolute w-[calc(100%-2rem)] left-4">
            <div className="flex flex-col px-4 py-5 space-y-4 font-medium text-center">
              {visibleNavLinks.map((link) => (
                <Link
                  key={link.id || `${link.name}-${link.href}`}
                  href={link.href}
                  onClick={closeMobileMenu}
                  className={
                    isActive(link.href)
                      ? 'text-brand-blue dark:text-blue-300 font-bold'
                      : 'text-gray-600 dark:text-slate-300 hover:text-brand-red dark:hover:text-rose-400 transition'
                  }
                >
                  {link.name}
                </Link>
              ))}

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {ctaLabel && ctaHref && (
                  <Link
                    href={ctaHref}
                    onClick={closeMobileMenu}
                    className="bg-brand-red text-white px-6 py-2 rounded-full w-max btn-pulse-red font-bold text-sm"
                  >
                    {ctaLabel} <i className="fa-solid fa-heart"></i>
                  </Link>
                )}
                <ThemeToggle variant="pill" />
              </div>

              {hasMobileContact && (
                <div className="pt-3 border-t border-gray-100 dark:border-slate-800 flex flex-col items-center gap-2 text-xs text-gray-600 dark:text-slate-400">
                  {siteInfo.phone && (
                    <a
                      href={`tel:${phoneClean}`}
                      className="hover:text-brand-blue dark:hover:text-blue-300 flex items-center gap-2 font-medium"
                    >
                      <i className="fa-solid fa-phone text-brand-red dark:text-rose-400"></i>{' '}
                      {siteInfo.phone}
                    </a>
                  )}
                  {siteInfo.email && (
                    <a
                      href={`mailto:${siteInfo.email}`}
                      className="hover:text-brand-blue dark:hover:text-blue-300 flex items-center gap-2 font-medium"
                    >
                      <i className="fa-solid fa-envelope text-brand-red dark:text-rose-400"></i>{' '}
                      {siteInfo.email}
                    </a>
                  )}
                  {siteInfo.shortAddress && (
                    <a
                      href={siteInfo.mapUrl || 'https://maps.app.goo.gl/829XT7dxZnk52BfMA'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-brand-blue dark:hover:text-blue-300 flex items-center gap-2 font-medium text-center"
                    >
                      <i className="fa-solid fa-location-dot text-brand-red dark:text-rose-400"></i>{' '}
                      {siteInfo.shortAddress} (Open Maps)
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
