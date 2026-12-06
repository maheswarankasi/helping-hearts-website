import { notFound } from 'next/navigation';
import EmergencyShortTermCare from '@/components/EmergencyShortTermCare';
import { getProjects } from '@/lib/projects';
import { getEvents } from '@/lib/events';
import { getShelters } from '@/lib/shelters';
import { getCmsPrograms, getHomeContent } from '@/lib/cmsServer';
import { matchesProgram, resolveProgram } from '@/lib/programs';

export const metadata = {
  title: 'Emergency Care & Short-Term Care | Helping Hearts NGO',
  description:
    'Frontline street rescue, crisis medical triage, psychiatric emergency care, and Government Hospital Campus ECRCs across Tamil Nadu by Helping Hearts.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function EmergencyShortTermCarePage() {
  const [allProjects, allEvents, allShelters, allPrograms, home] =
    await Promise.all([
      getProjects(),
      getEvents(),
      getShelters(),
      getCmsPrograms(),
      getHomeContent(),
    ]);

  const cmsProgram = resolveProgram(allPrograms, 'emergency-care');
  if (!cmsProgram) {
    notFound();
  }

  const projects = allProjects.filter(
    (p) => p.category !== 'welfare_of_needy' && matchesProgram(p, cmsProgram)
  );
  const events = allEvents.filter((ev) => matchesProgram(ev, cmsProgram));
  const shelters = allShelters.filter((s) => matchesProgram(s, cmsProgram));

  return (
    <EmergencyShortTermCare
      program={cmsProgram}
      projects={projects}
      events={events}
      shelters={shelters}
      ctaData={home.volunteerCta}
    />
  );
}
