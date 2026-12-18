import { cache } from 'react';
import { unstable_noStore as noStore } from 'next/cache';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { CMS_DEFAULTS, mergeCmsData } from './cmsDefaults';
import {
  getDefaultProgramsNormalized,
  normalizeProgram,
  resolveProgram,
  sortPrograms,
} from './programs';

/**
 * Recursively strips Firestore Timestamp objects so data is 100% JSON-serialisable
 * for Server -> Client component props.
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

async function fetchSiteContentDocLive(docId) {
  noStore();
  const defaults = CMS_DEFAULTS[docId];
  if (!isFirebaseConfigured) return defaults;

  try {
    const snap = await getDoc(doc(db, 'site_content', docId));
    if (!snap.exists()) return defaults;
    const raw = stripTimestamps(snap.data());
    return mergeCmsData(defaults, raw);
  } catch (err) {
    console.warn(
      `[CMS] Falling back to defaults for site_content/${docId}:`,
      err?.message || err
    );
    return defaults;
  }
}

async function fetchProgramsLive() {
  noStore();
  if (!isFirebaseConfigured) return getDefaultProgramsNormalized();

  try {
    const snap = await getDocs(collection(db, 'programs'));
    if (snap.empty) return getDefaultProgramsNormalized();

    const list = snap.docs.map((d) =>
      normalizeProgram(d.id, stripTimestamps(d.data()))
    );

    return sortPrograms(list);
  } catch (err) {
    console.warn('[CMS] Falling back to default programs:', err?.message || err);
    return getDefaultProgramsNormalized();
  }
}

/**
 * Request-scoped deduplicated live Firestore getters.
 * React `cache()` ensures layout.jsx and page.jsx share a single Firestore read
 * during the same HTTP request while never serving stale cross-request data.
 */
export const getGlobalContent = cache(async () => fetchSiteContentDocLive('global'));
export const getHomeContent = cache(async () => fetchSiteContentDocLive('home'));
export const getImpactContent = cache(async () => fetchSiteContentDocLive('impact'));
export const getStoryContent = cache(async () => fetchSiteContentDocLive('story'));
export const getEventsPageContent = cache(async () =>
  fetchSiteContentDocLive('events')
);
export const getSheltersPageContent = cache(async () =>
  fetchSiteContentDocLive('shelters')
);
export const getDonatePageContent = cache(async () =>
  fetchSiteContentDocLive('donate')
);
export const getJoinPageContent = cache(async () =>
  fetchSiteContentDocLive('join')
);
export const getContactContent = cache(async () =>
  fetchSiteContentDocLive('contact')
);
export const getLegalContent = cache(async () => fetchSiteContentDocLive('legal'));
export const getCmsPrograms = cache(async () => fetchProgramsLive());

export const getProgramsPageContent = cache(async () => {
  noStore();
  const defaults = CMS_DEFAULTS.programs;
  if (!isFirebaseConfigured) return defaults;

  try {
    const snap = await getDoc(doc(db, 'site_content', 'programs'));
    if (snap.exists()) {
      const raw = stripTimestamps(snap.data());
      return mergeCmsData(defaults, raw);
    }

    // Smooth migration bridge: honor legacy home.programsPage copy if site_content/programs is not yet saved
    const home = await getHomeContent();
    const legacy = home?.programsPage;
    if (!legacy) return defaults;

    return {
      ...defaults,
      header: {
        ...defaults.header,
        ...(legacy.eyebrow ? { eyebrow: legacy.eyebrow } : {}),
        ...(legacy.title ? { title: legacy.title } : {}),
        ...(legacy.description ? { description: legacy.description } : {}),
      },
      homeless: {
        ...defaults.homeless,
        ...(legacy.homelessEyebrow ? { eyebrow: legacy.homelessEyebrow } : {}),
        ...(legacy.homelessTitle ? { title: legacy.homelessTitle } : {}),
        ...(legacy.homelessDescription
          ? { description: legacy.homelessDescription }
          : {}),
      },
      needy: {
        ...defaults.needy,
        ...(legacy.needyEyebrow ? { eyebrow: legacy.needyEyebrow } : {}),
        ...(legacy.needyTitle ? { title: legacy.needyTitle } : {}),
        ...(legacy.needyDescription
          ? { description: legacy.needyDescription }
          : {}),
      },
    };
  } catch (err) {
    console.warn('[CMS] Falling back to default programs page:', err?.message || err);
    return defaults;
  }
});

export async function getCmsProgramBySlug(slug) {
  const programs = await getCmsPrograms();
  return resolveProgram(programs, slug);
}
