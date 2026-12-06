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
  invalidateProgramsClientCache,
  normalizeProgram,
  sortPrograms,
} from './programs';

/**
 * Triggers on-demand Next.js cache revalidation after any CMS mutation
 * so public pages reflect changes immediately while preserving Spark free-tier reads.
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
 * Loads all 6 site_content documents for the Admin CMS in parallel (6 reads total)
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

  return { data, existingDocs };
}

/**
 * Saves a single page/scope document into `site_content/{docId}` and triggers
 * instant on-demand revalidation for the matching cache tag.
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
 * normalized `DEFAULT_PROGRAMS` with `isSeeded: false` so the admin can inspect & seed them.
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
 * Creates or updates a program record in `programs/{id}` and revalidates.
 * If the `programs` collection is currently empty (unseeded), automatically seeds
 * all built-in default programs in the same atomic batch so none of them vanish.
 */
export async function saveCmsProgramClient(program) {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }

  const slug = slugifyProgram(program.slug || program.title) || `program-${Date.now()}`;
  const id = program.id || slug;

  const clean = normalizeProgram(
    id,
    JSON.parse(
      JSON.stringify({
        ...program,
        id,
        slug,
        order: Number(program.order) || 1,
      })
    )
  );

  const existingSnap = await getDocs(collection(db, 'programs'));

  if (existingSnap.empty) {
    const batch = writeBatch(db);
    for (const defProg of DEFAULT_PROGRAMS) {
      if (defProg.id === id) continue;
      batch.set(doc(db, 'programs', defProg.id), {
        ...JSON.parse(JSON.stringify(normalizeProgram(defProg.id, defProg))),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'programs', id), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } else {
    await setDoc(
      doc(db, 'programs', id),
      {
        ...clean,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  invalidateProgramsClientCache();
  await triggerCmsRevalidate([CMS_TAGS.programs, CMS_TAGS.home]);
  return clean;
}

/**
 * Deletes a program record from `programs/{id}` and revalidates.
 * If the `programs` collection is currently empty (unseeded), seeds the remaining
 * default programs minus `programId` so the deletion actually persists.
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
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } else {
    await deleteDoc(doc(db, 'programs', programId));
  }

  invalidateProgramsClientCache();
  await triggerCmsRevalidate([CMS_TAGS.programs, CMS_TAGS.home]);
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
        updatedAt: serverTimestamp(),
      });
      seededProgramsCount += 1;
    }
  }

  if (seededDocsCount > 0 || seededProgramsCount > 0) {
    await batch.commit();
  }

  invalidateProgramsClientCache();
  await triggerCmsRevalidate(Object.values(CMS_TAGS));

  return { seededDocsCount, seededProgramsCount };
}
