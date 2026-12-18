import PageHeader from '@/components/PageHeader';
import SheltersSection from '@/components/SheltersSection';
import CustomSectionsRenderer from '@/components/CustomSectionsRenderer';
import VolunteerCTA from '@/components/VolunteerCTA';
import { getShelters } from '@/lib/shelters';
import { getHomeContent, getSheltersPageContent } from '@/lib/cmsServer';

export const metadata = {
  title: 'Our Shelters | Helping Hearts NGO',
  description:
    'Discover the safe havens we operate — each shelter is designed to provide care, comfort, and a loving environment.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function PublicSheltersPage() {
  const [shelters, sheltersPage, home] = await Promise.all([
    getShelters(),
    getSheltersPageContent(),
    getHomeContent(),
  ]);
  const header = sheltersPage.header || {};

  return (
    <>
      <PageHeader
        eyebrow={header.eyebrow || 'Homes of Hope'}
        title={header.title || 'Our Care Shelters'}
        description={header.description}
        breadcrumb="Our Shelters"
      />

      <SheltersSection
        shelters={shelters}
        title={sheltersPage.sectionTitle || 'Every Home Tells a Story'}
        subtitle={sheltersPage.sectionSubtitle}
        showViewAll={false}
        className="py-20 bg-brand-cream dark:bg-[#081021] transition-colors"
      />

      <CustomSectionsRenderer sections={sheltersPage.customSections} startAlt />

      <VolunteerCTA data={home.volunteerCta} />
    </>
  );
}
