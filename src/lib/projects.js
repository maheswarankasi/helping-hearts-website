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

import { formatCategoryLabel } from './programs';

const COLLECTION = 'projects';

export function getCategoryLabel(categoryId, programs = []) {
  return formatCategoryLabel(categoryId || 'welfare_of_homeless', programs);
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
