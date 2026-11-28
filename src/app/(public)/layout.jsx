import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BackToTop from '@/components/BackToTop';
import ContentProtection from '@/components/ContentProtection';

export default function PublicLayout({ children }) {
  return (
    <div className="public-protected flex flex-col min-h-screen bg-brand-cream">
      <ContentProtection />
      <Header />

      <main className="grow">{children}</main>

      <Footer />
      <BackToTop />
    </div>
  );
}
