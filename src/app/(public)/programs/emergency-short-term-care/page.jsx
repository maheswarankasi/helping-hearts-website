import EmergencyShortTermCare from '@/components/EmergencyShortTermCare';
import { getProjects } from '@/lib/projects';

export const metadata = {
  title: 'Emergency Care & Short-Term Care | Helping Hearts NGO',
  description:
    'Frontline street rescue, crisis medical triage, psychiatric emergency care, and Government Hospital Campus ECRCs across Tamil Nadu by Helping Hearts.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function EmergencyShortTermCarePage() {
  const projects = await getProjects({
    category: 'welfare_of_homeless',
    pathway: 'emergency-care',
  });
  return <EmergencyShortTermCare projects={projects} />;
}
