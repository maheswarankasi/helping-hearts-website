import { collection, getDocs } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { DEFAULT_PROGRAMS, slugifyProgram } from './cmsDefaults';

export const BUILT_IN_CATEGORIES = {
  welfare_of_homeless: {
    id: 'welfare_of_homeless',
    label: 'Welfare of Homeless People',
    shortLabel: 'Homeless Welfare',
    eyebrow: 'Homeless Welfare Programme',
    description:
      'Street rescue, crisis medical triage, psychiatric rehabilitation, dignified residential care, and livelihood reintegration.',
    adminDescription:
      'Add Events, Projects, or Shelters mapped to any Homeless Welfare Care Pathway.',
    icon: 'fa-solid fa-house-chimney-medical',
    tone: 'blue',
  },
  welfare_of_needy: {
    id: 'welfare_of_needy',
    label: 'Welfare of Needy People',
    shortLabel: 'Needy Welfare',
    eyebrow: 'Public Healthcare Access',
    description:
      'Hospital help desks, affordable diagnostic labs, transport, and healthcare support for underserved families.',
    adminDescription:
      'Add community outreach or healthcare initiatives linked to Needy Welfare programmes.',
    icon: 'fa-solid fa-hand-holding-heart',
    tone: 'red',
  },
};

const LEGACY_SLUG_ALIASES = {
  'medium-term': 'mid-term',
  emergency: 'emergency-care',
};

export function normalizeSlugAlias(val) {
  const key = String(val || '').toLowerCase().trim();
  if (!key) return '';
  return LEGACY_SLUG_ALIASES[key] || key;
}

export function slugifyCategory(label) {
  const raw = String(label || '').toLowerCase().trim();
  if (raw === 'welfare_of_homeless' || raw === 'welfare_of_needy') return raw;
  return raw
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/(^_|_$)/g, '')
    .slice(0, 48);
}

export function formatCategoryLabel(categoryId, programs = []) {
  const key = String(categoryId || '').toLowerCase().trim();
  if (!key) return 'General Programme';
  if (BUILT_IN_CATEGORIES[key]) return BUILT_IN_CATEGORIES[key].label;

  const matchedProg = Array.isArray(programs)
    ? programs.find((p) => String(p.category || '').toLowerCase().trim() === key && p.categoryLabel)
    : null;
  if (matchedProg?.categoryLabel) return matchedProg.categoryLabel;

  return key
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function getProgramToneStyle(tone) {
  switch (String(tone || 'blue').toLowerCase()) {
    case 'red':
      return {
        dot: 'bg-red-500',
        overlayDot: 'bg-red-400',
        badgeBg: 'bg-red-50 text-red-800 border-red-200',
        pillBg: 'bg-red-50 text-brand-red border-red-200',
        iconBg: 'bg-red-50 text-brand-red',
        text: 'text-brand-red',
        buttonHover: 'hover:bg-brand-red',
      };
    case 'amber':
      return {
        dot: 'bg-amber-500',
        overlayDot: 'bg-amber-400',
        badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
        pillBg: 'bg-amber-50 text-amber-800 border-amber-200',
        iconBg: 'bg-amber-50 text-amber-600',
        text: 'text-amber-700',
        buttonHover: 'hover:bg-amber-600',
      };
    case 'emerald':
      return {
        dot: 'bg-emerald-500',
        overlayDot: 'bg-emerald-400',
        badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        pillBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        iconBg: 'bg-emerald-50 text-emerald-600',
        text: 'text-emerald-700',
        buttonHover: 'hover:bg-emerald-700',
      };
    default:
      return {
        dot: 'bg-blue-500',
        overlayDot: 'bg-sky-400',
        badgeBg: 'bg-blue-50 text-blue-800 border-blue-200',
        pillBg: 'bg-brand-softblue text-brand-blue border-blue-200',
        iconBg: 'bg-brand-softblue text-brand-blue',
        text: 'text-brand-blue',
        buttonHover: 'hover:bg-brand-blue',
      };
  }
}

export function normalizeProgram(id, data = {}) {
  const rawSlug = data.slug || slugifyProgram(data.title) || id;
  const slug = String(rawSlug || id || '').toLowerCase().trim();
  const stableId = String(id || data.id || slug).trim();
  const category =
    String(data.category || 'welfare_of_homeless').toLowerCase().trim() ||
    'welfare_of_homeless';
  const order = Number(data.order) || 99;
  const title = String(data.title || 'Untitled Program').trim();
  const isNeedy = category === 'welfare_of_needy';

  return {
    ...data,
    id: stableId,
    slug,
    title,
    shortTitle: String(data.shortTitle || title).trim(),
    category,
    categoryLabel:
      String(data.categoryLabel || '').trim() || formatCategoryLabel(category),
    order,
    step: String(data.step || String(order).padStart(2, '0')).trim(),
    badge: String(data.badge || '').trim(),
    icon:
      String(data.icon || '').trim() ||
      (isNeedy ? 'fa-solid fa-briefcase-medical' : 'fa-solid fa-hand-holding-heart'),
    tone: String(data.tone || (isNeedy ? 'red' : 'blue')).trim(),
    tagline: String(data.tagline || '').trim(),
    shortDescription: String(data.shortDescription || '').trim(),
    description: data.description ?? '',
    benefits: data.benefits ?? null,
    beneficiaries: String(data.beneficiaries || '').trim(),
    stat: String(data.stat || '').trim(),
    image: String(data.image || '').trim(),
    imageAlt: String(data.imageAlt || title).trim(),
    objectives: Array.isArray(data.objectives) ? data.objectives : [],
    whoItSupports: String(data.whoItSupports || '').trim(),
    reportingSummary: String(data.reportingSummary || '').trim(),
    impactMetrics: Array.isArray(data.impactMetrics) ? data.impactMetrics : [],
    facilities: Array.isArray(data.facilities) ? data.facilities : [],
    services: Array.isArray(data.services) ? data.services : [],
    href: `/programs/${slug}`,
  };
}

export function sortPrograms(list = []) {
  const rankCategory = (cat) => {
    if (cat === 'welfare_of_homeless') return 0;
    if (cat === 'welfare_of_needy') return 1;
    return 2;
  };

  return [...list].sort((a, b) => {
    const rankDiff = rankCategory(a.category) - rankCategory(b.category);
    if (rankDiff !== 0) return rankDiff;
    if (a.category !== b.category) {
      return String(a.category).localeCompare(String(b.category));
    }
    return (Number(a.order) || 99) - (Number(b.order) || 99);
  });
}

export function getDefaultProgramsNormalized() {
  return sortPrograms(
    DEFAULT_PROGRAMS.map((prog) => normalizeProgram(prog.id, prog))
  );
}

let clientProgramsCache = null;
let clientProgramsCacheTime = 0;
let clientProgramsInFlight = null;
const CLIENT_CACHE_TTL_MS = 30_000;

/**
 * Clears the short-lived in-memory client programs cache after CMS mutations.
 */
export function invalidateProgramsClientCache() {
  clientProgramsCache = null;
  clientProgramsCacheTime = 0;
  clientProgramsInFlight = null;
}

/**
 * Client-side live fetcher for the `programs` collection.
 * Deduplicates concurrent requests and caches briefly to minimize Firestore Spark reads.
 * Always falls back safely to normalized DEFAULT_PROGRAMS if Firestore is empty or unconfigured.
 */
export async function getProgramsClient({ force = false } = {}) {
  if (!isFirebaseConfigured) return getDefaultProgramsNormalized();

  const now = Date.now();
  if (
    !force &&
    clientProgramsCache &&
    now - clientProgramsCacheTime < CLIENT_CACHE_TTL_MS
  ) {
    return clientProgramsCache;
  }

  if (!force && clientProgramsInFlight) {
    return clientProgramsInFlight;
  }

  clientProgramsInFlight = (async () => {
    try {
      const snap = await getDocs(collection(db, 'programs'));
      const result = snap.empty
        ? getDefaultProgramsNormalized()
        : sortPrograms(snap.docs.map((d) => normalizeProgram(d.id, d.data())));

      clientProgramsCache = result;
      clientProgramsCacheTime = Date.now();
      return result;
    } catch (err) {
      console.warn('[Programs] Falling back to default programs:', err?.message || err);
      return getDefaultProgramsNormalized();
    } finally {
      clientProgramsInFlight = null;
    }
  })();

  return clientProgramsInFlight;
}

/**
 * Resolves a live program object from the `programs` list using:
 * - direct string ID or slug
 * - or a Project / Event / Shelter record `{ programId, pathway, category }`
 *
 * Resolving via `programId` first guarantees that renaming a program in Website CMS
 * automatically reflects across every linked Project, Event, and Shelter.
 */
export function resolveProgram(programs = [], ref) {
  if (!ref || !Array.isArray(programs) || programs.length === 0) return null;

  const candidates = [];
  if (typeof ref === 'string') {
    candidates.push(ref);
  } else if (typeof ref === 'object') {
    if (ref.programId) candidates.push(ref.programId);
    if (ref.pathway) candidates.push(ref.pathway);
    // Legacy shelter records stored the pathway slug inside `category` without programId/pathway
    if (
      !ref.programId &&
      !ref.pathway &&
      ref.category &&
      ref.category !== 'welfare_of_homeless' &&
      ref.category !== 'welfare_of_needy'
    ) {
      candidates.push(ref.category);
    }
  }

  for (const raw of candidates) {
    const key = normalizeSlugAlias(raw);
    if (!key) continue;

    const byId = programs.find(
      (p) => normalizeSlugAlias(p.id) === key
    );
    if (byId) return byId;

    const bySlug = programs.find(
      (p) => normalizeSlugAlias(p.slug) === key
    );
    if (bySlug) return bySlug;
  }

  return null;
}

/**
 * Checks whether a Project, Event, or Shelter item is linked to a given program.
 */
export function matchesProgram(item, program) {
  if (!item || !program) return false;

  const targetIds = new Set(
    [program.id, program.slug].map(normalizeSlugAlias).filter(Boolean)
  );
  if (targetIds.size === 0) return false;

  const itemRefs = [item.programId, item.pathway];
  if (
    !item.programId &&
    !item.pathway &&
    item.category &&
    item.category !== 'welfare_of_homeless' &&
    item.category !== 'welfare_of_needy'
  ) {
    itemRefs.push(item.category);
  }

  return itemRefs.some((ref) => {
    const normalized = normalizeSlugAlias(ref);
    return normalized && targetIds.has(normalized);
  });
}

/**
 * Dynamically builds the list of program categories from the live `programs` collection.
 * Supports built-in categories (`welfare_of_homeless`, `welfare_of_needy`) AND any
 * custom categories created by admins in Website CMS.
 */
export function getProgramCategories(programs = []) {
  const source =
    Array.isArray(programs) && programs.length > 0
      ? programs
      : getDefaultProgramsNormalized();

  const categoryMap = new Map();

  for (const prog of source) {
    const catId = String(prog.category || 'welfare_of_homeless')
      .toLowerCase()
      .trim();

    if (!categoryMap.has(catId)) {
      const builtIn = BUILT_IN_CATEGORIES[catId];
      categoryMap.set(catId, {
        id: catId,
        label: builtIn?.label || prog.categoryLabel || formatCategoryLabel(catId, source),
        shortLabel:
          builtIn?.shortLabel ||
          prog.categoryLabel ||
          formatCategoryLabel(catId, source),
        eyebrow:
          builtIn?.eyebrow ||
          prog.categoryLabel ||
          formatCategoryLabel(catId, source),
        description:
          builtIn?.description ||
          `Explore our active initiatives and community support under ${
            prog.categoryLabel || formatCategoryLabel(catId, source)
          }.`,
        adminDescription:
          builtIn?.adminDescription ||
          `Add Events, Projects, or Shelters linked to ${
            prog.categoryLabel || formatCategoryLabel(catId, source)
          }.`,
        icon: builtIn?.icon || prog.icon || 'fa-solid fa-layer-group',
        tone: builtIn?.tone || prog.tone || 'blue',
        programs: [],
      });
    }

    categoryMap.get(catId).programs.push(prog);
  }

  const ordered = Array.from(categoryMap.values());
  const rank = (id) => {
    if (id === 'welfare_of_homeless') return 0;
    if (id === 'welfare_of_needy') return 1;
    return 2;
  };

  ordered.sort((a, b) => {
    const diff = rank(a.id) - rank(b.id);
    if (diff !== 0) return diff;
    return a.label.localeCompare(b.label);
  });

  return ordered;
}
