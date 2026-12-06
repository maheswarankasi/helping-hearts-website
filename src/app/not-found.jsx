import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BackToTop from '@/components/BackToTop';
import ContentProtection from '@/components/ContentProtection';
import NotFoundContent from '@/components/NotFoundContent';
import { SiteConfigProvider } from '@/components/SiteConfigProvider';
import { ThemeProvider } from '@/components/ThemeProvider';
import { CMS_DEFAULTS } from '@/lib/cmsDefaults';
import { getCmsPrograms, getGlobalContent } from '@/lib/cmsServer';
import { getDefaultProgramsNormalized } from '@/lib/programs';

export const metadata = {
  title: 'Page Not Found | Helping Hearts NGO',
  description:
    'The page you are looking for could not be found. Return home or explore Helping Hearts NGO care programmes.',
};

export const dynamic = 'force-dynamic';

export default async function GlobalNotFound() {
  let globalConfig = CMS_DEFAULTS.global;
  let programs = getDefaultProgramsNormalized();

  try {
    const [liveGlobal, livePrograms] = await Promise.all([
      getGlobalContent(),
      getCmsPrograms(),
    ]);
    if (liveGlobal) globalConfig = liveGlobal;
    if (Array.isArray(livePrograms)) programs = livePrograms;
  } catch {
    // Gracefully keep defaults if CMS fetch fails or during static fallback
  }

  return (
    <ThemeProvider>
      <SiteConfigProvider config={globalConfig} programs={programs}>
        <div className="public-theme public-protected flex flex-col min-h-screen bg-brand-cream text-gray-700 dark:bg-[#081021] dark:text-slate-300 transition-colors duration-200">
          <ContentProtection />
          <Header />

          <main className="grow">
            <NotFoundContent />
          </main>

          <Footer config={globalConfig} />
          <BackToTop />
        </div>
      </SiteConfigProvider>
    </ThemeProvider>
  );
}
