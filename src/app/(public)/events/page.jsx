import PageHeader from '@/components/PageHeader';
import EventsSection from '@/components/EventsSection';
import CustomSectionsRenderer from '@/components/CustomSectionsRenderer';
import VolunteerCTA from '@/components/VolunteerCTA';
import { getEvents } from '@/lib/events';
import { getEventsPageContent, getHomeContent } from '@/lib/cmsServer';

export const metadata = {
  title: 'Events | Helping Hearts NGO',
  description:
    'Celebrations, medical camps, and donation drives — a look at the moments we have shared with our community.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function EventsPage() {
  const [events, eventsPage, home] = await Promise.all([
    getEvents(),
    getEventsPageContent(),
    getHomeContent(),
  ]);
  const header = eventsPage.header || {};

  return (
    <>
      <PageHeader
        eyebrow={header.eyebrow || 'Moments Together'}
        title={header.title || 'Our Events'}
        description={header.description}
        breadcrumb="Events"
      />

      <EventsSection
        events={events}
        title={eventsPage.sectionTitle || 'All Events'}
        subtitle={eventsPage.sectionSubtitle}
        showViewAll={false}
        className="py-20 bg-white dark:bg-[#081021] transition-colors"
      />

      <CustomSectionsRenderer sections={eventsPage.customSections} startAlt />

      <VolunteerCTA data={home.volunteerCta} />
    </>
  );
}
