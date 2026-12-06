import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BackToTop from '@/components/BackToTop';
import ContentProtection from '@/components/ContentProtection';
import { SiteConfigProvider } from '@/components/SiteConfigProvider';
import { getGlobalContent } from '@/lib/cmsServer';

export default async function PublicLayout({ children }) {
  const globalConfig = await getGlobalContent();

  return (
    <SiteConfigProvider config={globalConfig}>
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
