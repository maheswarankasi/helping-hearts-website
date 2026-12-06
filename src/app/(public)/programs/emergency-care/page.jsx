import EmergencyShortTermCare from '@/components/EmergencyShortTermCare';
import { getProjects } from '@/lib/projects';
import { getCmsProgramBySlug, getHomeContent } from '@/lib/cmsServer';

export const metadata = {
  title: 'Emergency Care & Short-Term Care | Helping Hearts NGO',
  description:
    'Frontline street rescue, crisis medical triage, psychiatric emergency care, and Government Hospital Campus ECRCs across Tamil Nadu by Helping Hearts.',
};

export const dynamic = 'force-dynamic';

export default async function EmergencyCarePage() {
  const [projects, cmsProgram, home] = await Promise.all([
    getProjects({
      category: 'welfare_of_homeless',
      pathway: 'emergency-care',
    }),
    getCmsProgramBySlug('emergency-care'),
    getHomeContent(),
  ]);

  return (
    <EmergencyShortTermCare
      program={cmsProgram}
      projects={projects}
      ctaData={home.volunteerCta}
    />
  );
}
