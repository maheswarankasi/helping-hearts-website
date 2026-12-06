import { unstable_cache } from 'next/cache';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import {
  CMS_DEFAULTS,
  CMS_TAGS,
  DEFAULT_PROGRAMS,
  mergeCmsData,
} from './cmsDefaults';

/**
 * Recursively strips Firestore Timestamp objects so data is 100% JSON-serialisable
 * for Next.js unstable_cache and Server -> Client component props.
 */
function stripTimestamps(obj) {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj !== 'object') return obj;
  if (typeof obj.toMillis === 'function') return obj.toMillis();
  if (Array.isArray(obj)) return obj.map(stripTimestamps);
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'updatedAt' || k === 'createdAt') continue;
    out[k] = stripTimestamps(v);
  }
  return out;
}

async function fetchSiteContentDocUncached(docId) {
  const defaults = CMS_DEFAULTS[docId];
  if (!isFirebaseConfigured) return defaults;

  try {
    const snap = await getDoc(doc(db, 'site_content', docId));
    if (!snap.exists()) return defaults;
    const raw = stripTimestamps(snap.data());
    return mergeCmsData(defaults, raw);
  } catch (err) {
    console.warn(`[CMS] Falling back to defaults for site_content/${docId}:`, err.message);
    return defaults;
  }
}

async function fetchProgramsUncached() {
  if (!isFirebaseConfigured) return DEFAULT_PROGRAMS;

  try {
    const snap = await getDocs(collection(db, 'programs'));
    if (snap.empty) return DEFAULT_PROGRAMS;

    const list = snap.docs.map((d) => ({
      id: d.id,
      ...stripTimestamps(d.data()),
    }));

    list.sort((a, b) => {
      if (a.category !== b.category) {
        return a.category === 'welfare_of_homeless' ? -1 : 1;
      }
      return (Number(a.order) || 99) - (Number(b.order) || 99);
    });

    return list;
  } catch (err) {
    console.warn('[CMS] Falling back to default programs:', err.message);
    return DEFAULT_PROGRAMS;
  }
}

/**
 * Spark free-tier optimized cached getters.
 * Each page/scope document is cached with a dedicated tag and a 1-hour fallback TTL,
 * and purged instantaneously via `/api/cms/revalidate` whenever an admin saves.
 */
export const getGlobalContent = unstable_cache(
  async () => fetchSiteContentDocUncached('global'),
  ['cms-site-content-global'],
  { tags: [CMS_TAGS.global], revalidate: 3600 }
);

export const getHomeContent = unstable_cache(
  async () => fetchSiteContentDocUncached('home'),
  ['cms-site-content-home'],
  { tags: [CMS_TAGS.home], revalidate: 3600 }
);

export const getImpactContent = unstable_cache(
  async () => fetchSiteContentDocUncached('impact'),
  ['cms-site-content-impact'],
  { tags: [CMS_TAGS.impact], revalidate: 3600 }
);

export const getStoryContent = unstable_cache(
  async () => fetchSiteContentDocUncached('story'),
  ['cms-site-content-story'],
  { tags: [CMS_TAGS.story], revalidate: 3600 }
);

export const getContactContent = unstable_cache(
  async () => fetchSiteContentDocUncached('contact'),
  ['cms-site-content-contact'],
  { tags: [CMS_TAGS.contact], revalidate: 3600 }
);

export const getLegalContent = unstable_cache(
  async () => fetchSiteContentDocUncached('legal'),
  ['cms-site-content-legal'],
  { tags: [CMS_TAGS.legal], revalidate: 3600 }
);

export const getCmsPrograms = unstable_cache(
  async () => fetchProgramsUncached(),
  ['cms-programs-all'],
  { tags: [CMS_TAGS.programs], revalidate: 3600 }
);

export async function getCmsProgramBySlug(slug) {
  const normalized = String(slug || '').toLowerCase().trim();
  const programs = await getCmsPrograms();
  return (
    programs.find(
      (p) =>
        String(p.slug || '').toLowerCase() === normalized ||
        String(p.id || '').toLowerCase() === normalized
    ) || null
  );
}
