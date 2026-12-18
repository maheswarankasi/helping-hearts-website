import PageHeader from '@/components/PageHeader';
import LegalDocument from '@/components/LegalDocument';
import CustomSectionsRenderer from '@/components/CustomSectionsRenderer';
import { getGlobalContent, getLegalContent } from '@/lib/cmsServer';

export const metadata = {
  title: 'Terms & Conditions | Helping Hearts NGO',
  description:
    'The terms that govern your use of the Helping Hearts website, donations, and volunteering with us.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function TermsPage() {
  const [legal, globalConfig] = await Promise.all([
    getLegalContent(),
    getGlobalContent(),
  ]);
  const doc = legal.terms || {};

  return (
    <>
      <PageHeader
        eyebrow={doc.eyebrow || 'Please Read Carefully'}
        title={doc.title || 'Terms & Conditions'}
        description={doc.description}
        breadcrumb="Terms & Conditions"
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
