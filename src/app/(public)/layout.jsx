import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BackToTop from '@/components/BackToTop';
import ContentProtection from '@/components/ContentProtection';
import { SiteConfigProvider } from '@/components/SiteConfigProvider';
import { ThemeProvider } from '@/components/ThemeProvider';
import { getCmsPrograms, getGlobalContent } from '@/lib/cmsServer';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function PublicLayout({ children }) {
  const [globalConfig, programs] = await Promise.all([
    getGlobalContent(),
    getCmsPrograms(),
  ]);

  return (
    <ThemeProvider>
      <SiteConfigProvider config={globalConfig} programs={programs}>
        <div className="public-theme public-protected flex flex-col min-h-screen bg-brand-cream text-gray-700 dark:bg-[#081021] dark:text-slate-300 transition-colors duration-200">
          <ContentProtection />
          <Header />

          <main className="grow">{children}</main>

          <Footer config={globalConfig} />
          <BackToTop />
        </div>
      </SiteConfigProvider>
    </ThemeProvider>
  );
}
