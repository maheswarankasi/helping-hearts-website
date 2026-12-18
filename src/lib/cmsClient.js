import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import {
  CMS_DEFAULTS,
  CMS_DOC_IDS,
  CMS_TAGS,
  DEFAULT_PROGRAMS,
  mergeCmsData,
  slugifyProgram,
} from './cmsDefaults';

import {
  getDefaultProgramsNormalized,
  normalizeProgram,
  sortPrograms,
} from './programs';

/**
 * Triggers on-demand Next.js cache revalidation after any CMS mutation
 * so public pages reflect changes immediately.
 */
export async function triggerCmsRevalidate(tags = [], paths = []) {
  try {
    await fetch('/api/cms/revalidate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tags, paths }),
    });
  } catch (err) {
    console.warn('CMS revalidation ping failed:', err);
  }
}

/**
 * Loads all per-page site_content documents for the Admin CMS in parallel
 * and merges each onto its built-in defaults, tracking which docs exist in Firestore.
 */
export async function loadAllCmsDocsClient() {
  const data = {};
  const existingDocs = {};

  if (!isFirebaseConfigured) {
    for (const id of CMS_DOC_IDS) {
      data[id] = CMS_DEFAULTS[id];
      existingDocs[id] = false;
    }
    return { data, existingDocs };
  }

  await Promise.all(
    CMS_DOC_IDS.map(async (id) => {
      try {
        const snap = await getDoc(doc(db, 'site_content', id));
        if (snap.exists()) {
          existingDocs[id] = true;
          const raw = { ...snap.data() };
          delete raw.updatedAt;
          data[id] = mergeCmsData(CMS_DEFAULTS[id], raw);
        } else {
          existingDocs[id] = false;
          data[id] = CMS_DEFAULTS[id];
        }
      } catch (err) {
        console.warn(`Could not load site_content/${id}:`, err);
        existingDocs[id] = false;
        data[id] = CMS_DEFAULTS[id];
      }
    })
  );

  // Smooth migration bridge: inherit legacy home.programsPage text into `programs` if not saved separately yet
  if (!existingDocs.programs && data.home?.programsPage) {
    const legacy = data.home.programsPage;
    data.programs = {
      ...data.programs,
      header: {
        ...data.programs.header,
        ...(legacy.eyebrow ? { eyebrow: legacy.eyebrow } : {}),
        ...(legacy.title ? { title: legacy.title } : {}),
        ...(legacy.description ? { description: legacy.description } : {}),
      },
      homeless: {
        ...data.programs.homeless,
        ...(legacy.homelessEyebrow ? { eyebrow: legacy.homelessEyebrow } : {}),
        ...(legacy.homelessTitle ? { title: legacy.homelessTitle } : {}),
        ...(legacy.homelessDescription
          ? { description: legacy.homelessDescription }
          : {}),
      },
      needy: {
        ...data.programs.needy,
        ...(legacy.needyEyebrow ? { eyebrow: legacy.needyEyebrow } : {}),
        ...(legacy.needyTitle ? { title: legacy.needyTitle } : {}),
        ...(legacy.needyDescription
          ? { description: legacy.needyDescription }
          : {}),
      },
    };
  }

  return { data, existingDocs };
}

/**
 * Saves a single page/scope document into `site_content/{docId}` and triggers
 * instant on-demand revalidation.
 */
export async function saveCmsDocClient(docId, payload) {
  if (!isFirebaseConfigured) {
    throw new Error(
      'Firebase is not configured. Check your NEXT_PUBLIC_FIREBASE_* environment variables.'
    );
  }

  const cleanPayload = JSON.parse(JSON.stringify(payload));
  await setDoc(
    doc(db, 'site_content', docId),
    {
      ...cleanPayload,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  const tag = CMS_TAGS[docId];
  await triggerCmsRevalidate(tag ? [tag] : Object.values(CMS_TAGS));
}

/**
 * Loads all documents from the `programs` collection.
 * Returns `{ programs, isSeeded }`: if Firestore has 0 program docs, returns
 * normalized `DEFAULT_PROGRAMS` with `isSeeded: false`.
 */
export async function loadCmsProgramsClient() {
  if (!isFirebaseConfigured) {
    return { programs: getDefaultProgramsNormalized(), isSeeded: false };
  }

  try {
    const snap = await getDocs(collection(db, 'programs'));
    if (snap.empty) {
      return { programs: getDefaultProgramsNormalized(), isSeeded: false };
    }

    const list = snap.docs.map((d) => {
      const raw = d.data();
      const { updatedAt: _u, createdAt: _c, ...rest } = raw;
      return normalizeProgram(d.id, rest);
    });

    return { programs: sortPrograms(list), isSeeded: true };
  } catch (err) {
    console.warn('Could not load programs collection:', err);
    return { programs: getDefaultProgramsNormalized(), isSeeded: false };
  }
}

/**
 * Generates a unique kebab-case slug that does not collide with existing IDs or slugs.
 */
function ensureUniqueSlug(baseSlug, takenKeys) {
  let candidate = baseSlug || `program-${Date.now()}`;
  if (!takenKeys.has(candidate)) return candidate;
  let suffix = 2;
  while (takenKeys.has(`${candidate}-${suffix}`)) {
    suffix += 1;
  }
  return `${candidate}-${suffix}`;
}

/**
 * Creates or updates a program record in `programs/{id}` and revalidates.
 * - Auto-generates a unique kebab-case slug for new programs.
 * - Saves `createdAt` for newly created programs and `updatedAt` on all writes.
 * - If the `programs` collection is currently empty (unseeded), atomically seeds
 *   built-in default programs in the same batch so none of them vanish.
 */
export async function saveCmsProgramClient(program) {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }

  const existingSnap = await getDocs(collection(db, 'programs'));
  const isNew = !program.id;

  const baseSlug =
    slugifyProgram(program.slug || program.title) || `program-${Date.now()}`;

  // Collect taken IDs and slugs (excluding the current document if editing)
  const takenKeys = new Set();
  if (existingSnap.empty) {
    for (const defProg of DEFAULT_PROGRAMS) {
      if (defProg.id !== program.id) {
        takenKeys.add(String(defProg.id).toLowerCase());
        if (defProg.slug) takenKeys.add(String(defProg.slug).toLowerCase());
      }
    }
  } else {
    for (const d of existingSnap.docs) {
      if (d.id === program.id) continue;
      takenKeys.add(String(d.id).toLowerCase());
      const docSlug = d.data()?.slug;
      if (docSlug) takenKeys.add(String(docSlug).toLowerCase());
    }
  }

  const finalSlug = ensureUniqueSlug(baseSlug, takenKeys);
  const finalId = isNew ? finalSlug : String(program.id).trim();

  const clean = normalizeProgram(
    finalId,
    JSON.parse(
      JSON.stringify({
        ...program,
        id: finalId,
        slug: finalSlug,
        order: Number(program.order) || 1,
      })
    )
  );

  const firestoreDoc = {
    ...clean,
    updatedAt: serverTimestamp(),
    ...(isNew ? { createdAt: serverTimestamp() } : {}),
  };

  if (existingSnap.empty) {
    const batch = writeBatch(db);
    for (const defProg of DEFAULT_PROGRAMS) {
      if (defProg.id === finalId) continue;
      batch.set(doc(db, 'programs', defProg.id), {
        ...JSON.parse(JSON.stringify(normalizeProgram(defProg.id, defProg))),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'programs', finalId), firestoreDoc);
    await batch.commit();
  } else {
    await setDoc(doc(db, 'programs', finalId), firestoreDoc, { merge: true });
  }

  await triggerCmsRevalidate(
    [CMS_TAGS.programs, CMS_TAGS.home],
    ['/', '/programs', `/programs/${finalSlug}`]
  );
  return clean;
}

/**
 * Deletes a program record from `programs/{id}` and revalidates.
 * If the `programs` collection is currently empty (unseeded), seeds the remaining
 * default programs minus `programId` so the deletion persists immediately.
 */
export async function deleteCmsProgramClient(programId) {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }

  const existingSnap = await getDocs(collection(db, 'programs'));
  if (existingSnap.empty) {
    const batch = writeBatch(db);
    for (const defProg of DEFAULT_PROGRAMS) {
      if (defProg.id === programId) continue;
      batch.set(doc(db, 'programs', defProg.id), {
        ...JSON.parse(JSON.stringify(normalizeProgram(defProg.id, defProg))),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } else {
    await deleteDoc(doc(db, 'programs', programId));
  }

  await triggerCmsRevalidate(
    [CMS_TAGS.programs, CMS_TAGS.home],
    ['/', '/programs', `/programs/${programId}`]
  );
}

/**
 * One-click "Initialize / Seed Default Content" action.
 * Writes any missing `site_content/*` documents and (if `programs` is empty
 * or `overwrite` is true) writes all default programs in a single atomic batch.
 */
export async function seedDefaultCmsContent({ overwrite = false } = {}) {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }

  const batch = writeBatch(db);
  let seededDocsCount = 0;
  let seededProgramsCount = 0;

  for (const docId of CMS_DOC_IDS) {
    const ref = doc(db, 'site_content', docId);
    let shouldWrite = overwrite;
    if (!shouldWrite) {
      const snap = await getDoc(ref);
      shouldWrite = !snap.exists();
    }
    if (shouldWrite) {
      batch.set(ref, {
        ...JSON.parse(JSON.stringify(CMS_DEFAULTS[docId])),
        updatedAt: serverTimestamp(),
      });
      seededDocsCount += 1;
    }
  }

  const existingProgramsSnap = await getDocs(collection(db, 'programs'));
  if (overwrite || existingProgramsSnap.empty) {
    for (const prog of DEFAULT_PROGRAMS) {
      const ref = doc(db, 'programs', prog.id);
      batch.set(ref, {
        ...JSON.parse(JSON.stringify(normalizeProgram(prog.id, prog))),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      seededProgramsCount += 1;
    }
  }

  if (seededDocsCount > 0 || seededProgramsCount > 0) {
    await batch.commit();
  }

  await triggerCmsRevalidate(Object.values(CMS_TAGS));

  return { seededDocsCount, seededProgramsCount };
}
