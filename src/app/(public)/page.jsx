import Hero from '@/components/Hero';
import ImpactCards from '@/components/ImpactCards';
import ImpactStats from '@/components/ImpactStats';
import MottoSection from '@/components/MottoSection';
import ProgramsTeaser from '@/components/ProgramsTeaser';
import VideoSection from '@/components/VideoSection';
import EventsSection from '@/components/EventsSection';
import SheltersSection from '@/components/SheltersSection';
import CustomSectionsRenderer from '@/components/CustomSectionsRenderer';
import VolunteerCTA from '@/components/VolunteerCTA';
import { getEvents } from '@/lib/events';
import { getShelters } from '@/lib/shelters';
import {
  getCmsPrograms,
  getHomeContent,
  getImpactContent,
} from '@/lib/cmsServer';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  const [events, shelters, home, impact, programs] = await Promise.all([
    getEvents({ limit: 3 }),
    getShelters({ limit: 2 }),
    getHomeContent(),
    getImpactContent(),
    getCmsPrograms(),
  ]);

  return (
    <>
      <Hero data={home.hero} />
      <ImpactCards cards={home.impactCards} />
      <MottoSection data={home.motto} />
      <ImpactStats
        stats={impact.stats}
        title={impact.title}
        subtitle={impact.subtitle}
      />
      <ProgramsTeaser data={home.programsTeaser} programs={programs} />
      <VideoSection data={home.video} />
      <EventsSection events={events} />
      <SheltersSection shelters={shelters} />
      <CustomSectionsRenderer sections={home.customSections} />
      <VolunteerCTA data={home.volunteerCta} />
    </>
  );
}
