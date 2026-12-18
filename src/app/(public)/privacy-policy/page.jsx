import PageHeader from '@/components/PageHeader';
import LegalDocument from '@/components/LegalDocument';
import CustomSectionsRenderer from '@/components/CustomSectionsRenderer';
import { getGlobalContent, getLegalContent } from '@/lib/cmsServer';

export const metadata = {
  title: 'Privacy Policy | Helping Hearts NGO',
  description:
    'How Helping Hearts collects, uses, and protects the personal information of donors, volunteers, and website visitors.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function PrivacyPolicyPage() {
  const [legal, globalConfig] = await Promise.all([
    getLegalContent(),
    getGlobalContent(),
  ]);
  const doc = legal.privacyPolicy || {};

  return (
    <>
      <PageHeader
        eyebrow={doc.eyebrow || 'Your Trust Matters'}
        title={doc.title || 'Privacy Policy'}
        description={doc.description}
        breadcrumb="Privacy Policy"
      />
      <LegalDocument
        lastUpdated={doc.lastUpdated}
        intro={doc.intro || []}
        sections={doc.sections || []}
        richBody={doc.richBody}
        globalConfig={globalConfig}
      />
      <CustomSectionsRenderer sections={legal.customSections} />
    </>
  );
}
