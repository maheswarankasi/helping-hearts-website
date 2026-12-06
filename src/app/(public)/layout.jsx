import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BackToTop from '@/components/BackToTop';
import ContentProtection from '@/components/ContentProtection';
import { SiteConfigProvider } from '@/components/SiteConfigProvider';
import { getCmsPrograms, getGlobalContent } from '@/lib/cmsServer';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function PublicLayout({ children }) {
  const [globalConfig, programs] = await Promise.all([
    getGlobalContent(),
    getCmsPrograms(),
  ]);

  return (
    <SiteConfigProvider config={globalConfig} programs={programs}>
      <div className="public-protected flex flex-col min-h-screen bg-brand-cream">
        <ContentProtection />
        <Header />

        <main className="grow">{children}</main>

        <Footer config={globalConfig} />
        <BackToTop />
      </div>
    </SiteConfigProvider>
  );
}
