import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import {
  cleanImageList,
  formatDateParts,
  optionalRichText,
  optionalText,
  toDate,
} from './firestoreUtils';
import { toPlainText } from './richText';

const COLLECTION = 'projects';

export const PROJECT_CATEGORIES = [
  {
    id: 'welfare_of_homeless',
    label: 'Welfare of Homeless People',
    shortLabel: 'Homeless Welfare',
    description:
      'Add Events, Projects, or Shelters mapped to one of the four Care Pathways.',
    icon: 'fa-solid fa-house-chimney-medical',
  },
  {
    id: 'welfare_of_needy',
    label: 'Welfare of Needy People',
    shortLabel: 'Needy Welfare',
    description:
      'Add a community outreach or healthcare Project displayed inline on Our Programs.',
    icon: 'fa-solid fa-hand-holding-heart',
  },
];

export const CARE_PATHWAYS = [
  {
    id: 'emergency-care',
    step: '01',
    label: 'Emergency Care & Short Term Care',
    shortLabel: 'Emergency & Short-Term',
    href: '/programs/emergency-care',
    icon: 'fa-solid fa-truck-medical',
    tone: 'red',
  },
  {
    id: 'mid-term',
    step: '02',
    label: 'Medium Term Rehabilitation Pathway',
    shortLabel: 'Medium-Term Rehab',
    href: '/programs/mid-term',
    icon: 'fa-solid fa-heart-pulse',
    tone: 'amber',
  },
  {
    id: 'long-term',
    step: '03',
    label: 'Long-Term Residential & Dignified Care',
    shortLabel: 'Long-Term Care',
    href: '/programs/long-term',
    icon: 'fa-solid fa-house-chimney-user',
    tone: 'blue',
  },
  {
    id: 'livelihood',
    step: '04',
    label: 'Livelihood Development & Social Reintegration',
    shortLabel: 'Livelihood & Reintegration',
    href: '/programs/livelihood',
    icon: 'fa-solid fa-seedling',
    tone: 'emerald',
  },
];

export const PATHWAY_MAP = Object.fromEntries(
  CARE_PATHWAYS.map((pathway) => [pathway.id, pathway])
);

export function getPathwayInfo(pathwayId) {
  if (!pathwayId) return null;
  const key = String(pathwayId).toLowerCase().trim();
  return PATHWAY_MAP[key] || null;
}

export function getCategoryLabel(categoryId, programs = []) {
  if (!categoryId) return 'Welfare of Homeless People';
  const key = String(categoryId).toLowerCase().trim();
  if (key === 'welfare_of_needy') return 'Welfare of Needy People';
  if (key === 'welfare_of_homeless') return 'Welfare of Homeless People';
  const matched = Array.isArray(programs)
    ? programs.find((p) => String(p.category || '').toLowerCase().trim() === key && p.categoryLabel)
    : null;
  if (matched?.categoryLabel) return matched.categoryLabel;
  return key
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function toProject(id, data) {
  const createdAt = toDate(data.createdAt);
  const { label } = formatDateParts(createdAt);

  const rawImages = cleanImageList(data.images);
  const singleImage = optionalText(data.image);
  const images =
    rawImages.length > 0 ? rawImages : singleImage ? [singleImage] : [];

  const title = optionalRichText(data.title) ?? 'Untitled project';
  const description = optionalRichText(data.description) ?? '';
  const benefits = optionalRichText(data.benefits) ?? null;

  const rawCategory = optionalText(data.category)?.toLowerCase()?.trim();
  const category = rawCategory || 'welfare_of_homeless';

  const rawPathway = optionalText(data.pathway)?.toLowerCase()?.trim() || null;
  const rawProgramId = optionalText(data.programId)?.trim() || rawPathway || null;

  return {
    id,
    title,
    titleText: toPlainText(title) || 'Untitled project',
    description,
    descriptionText: toPlainText(description),
    benefits,
    benefitsText: benefits ? toPlainText(benefits) : '',
    category,
    pathway: rawPathway,
    programId: rawProgramId,
    images,
    image: images[0] ?? null,
    dateLabel: label,
    createdAt: createdAt ? createdAt.toISOString() : null,
    sortKey: createdAt ? createdAt.getTime() : 0,
  };
}

/**
 * Reads projects from Firestore, newest first.
 * Supports optional filtering by `category`, `pathway`, and/or `programId`.
 */
export async function getProjects({ category, pathway, programId, limit } = {}) {
  if (!isFirebaseConfigured) return [];

  let list = [];
  try {
    const snapshot = await getDocs(collection(db, COLLECTION));
    list = snapshot.docs
      .map((snap) => toProject(snap.id, snap.data()))
      .sort((a, b) => b.sortKey - a.sortKey);
  } catch (error) {
    console.warn(
      'Could not load projects from Firestore:',
      error?.message || error
    );
    return [];
  }

  if (category) {
    const targetCategory = String(category).toLowerCase().trim();
    list = list.filter((p) => p.category === targetCategory);
  }

  if (programId || pathway) {
    const target = String(programId || pathway).toLowerCase().trim();
    list = list.filter(
      (p) =>
        String(p.programId || '').toLowerCase().trim() === target ||
        String(p.pathway || '').toLowerCase().trim() === target
    );
  }

  return limit ? list.slice(0, limit) : list;
}

/** Returns a single project, or null when the id does not exist. */
export async function getProjectById(id) {
  if (!isFirebaseConfigured || !id) return null;

  try {
    const snap = await getDoc(doc(db, COLLECTION, id));
    return snap.exists() ? toProject(snap.id, snap.data()) : null;
  } catch (error) {
    console.warn(
      `Could not load project ${id} from Firestore:`,
      error?.message || error
    );
    return null;
  }
}

export async function createProject(payload) {
  return addDoc(collection(db, COLLECTION), {
    ...payload,
    createdAt: serverTimestamp(),
  });
}

export async function updateProject(id, payload) {
  return updateDoc(doc(db, COLLECTION, id), {
    ...payload,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProject(id) {
  return deleteDoc(doc(db, COLLECTION, id));
}
