"use client";

import { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { uploadImages, toFolderName } from '@/lib/cloudinary';
import { toDate } from '@/lib/firestoreUtils';
import { createProject, updateProject } from '@/lib/projects';
import {
  formatCategoryLabel,
  getDefaultProgramsNormalized,
  getProgramCategories,
  getProgramsClient,
  resolveProgram,
} from '@/lib/programs';
import {
  EMPTY_DOC,
  isRichEmpty,
  toPlainText,
  toStoredValue,
} from '@/lib/richText';
import RichTextEditor from '@/components/admin/RichTextEditor';

const CONTENT_TYPES = [
  {
    id: 'project',
    label: 'Projects',
    singular: 'Project',
    description:
      'Showcase an initiative with rich text title, description, benefits, and a multi-photo gallery.',
    icon: 'fa-solid fa-diagram-project',
  },
  {
    id: 'event',
    label: 'Events',
    singular: 'Event',
    description:
      'Publish an event with date, venue, impact highlights, chief guest, Event Partners, and photos.',
    icon: 'fa-solid fa-calendar-days',
  },
  {
    id: 'shelter',
    label: 'Shelters',
    singular: 'Shelter',
    description:
      'Add a care home or facility with address, Google Maps link, capacity, description, and photos.',
    icon: 'fa-solid fa-house-chimney-user',
  },
];

function getInitialProjectForm(editingItem) {
  if (editingItem?.itemType === 'project') {
    const raw = editingItem.raw;
    return {
      title: raw.title || EMPTY_DOC,
      description: raw.description || EMPTY_DOC,
      benefits: raw.benefits || EMPTY_DOC,
    };
  }
  return {
    title: EMPTY_DOC,
    description: EMPTY_DOC,
    benefits: EMPTY_DOC,
  };
}

function getInitialEventForm(editingItem) {
  if (editingItem?.itemType === 'event') {
    const raw = editingItem.raw;
    return {
      title: raw.title ?? '',
      eventDate:
        typeof raw.eventDate === 'string'
          ? raw.eventDate.slice(0, 10)
          : toDate(raw.eventDate)?.toISOString().slice(0, 10) ?? '',
      location: raw.location ?? '',
      description: raw.description || EMPTY_DOC,
      impact: raw.impact || EMPTY_DOC,
      chiefGuest: raw.chiefGuest || EMPTY_DOC,
      sponsors: raw.sponsors || EMPTY_DOC,
    };
  }
  return {
    title: '',
    eventDate: '',
    location: '',
    description: EMPTY_DOC,
    impact: EMPTY_DOC,
    chiefGuest: EMPTY_DOC,
    sponsors: EMPTY_DOC,
  };
}

function getInitialShelterForm(editingItem) {
  if (editingItem?.itemType === 'shelter') {
    const raw = editingItem.raw;
    return {
      name: raw.name ?? '',
      address: raw.address ?? '',
      mapUrl: raw.mapUrl ?? '',
      capacity: raw.capacity ?? '',
      description: raw.description || EMPTY_DOC,
    };
  }
  return {
    name: '',
    address: '',
    mapUrl: '',
    capacity: '',
    description: EMPTY_DOC,
  };
}

export default function ProjectWizardModal({
  programs: passedPrograms = null,
  editingItem = null,
  onClose,
  onSaved,
}) {
  const isEditing = Boolean(editingItem);

  const [fetchedPrograms, setFetchedPrograms] = useState(null);

  useEffect(() => {
    if (Array.isArray(passedPrograms) && passedPrograms.length > 0) return;
    let active = true;
    getProgramsClient().then((list) => {
      if (active) setFetchedPrograms(list);
    });
    return () => {
      active = false;
    };
  }, [passedPrograms]);

  const livePrograms = useMemo(() => {
    if (Array.isArray(passedPrograms) && passedPrograms.length > 0) {
      return passedPrograms;
    }
    if (Array.isArray(fetchedPrograms) && fetchedPrograms.length > 0) {
      return fetchedPrograms;
    }
    return getDefaultProgramsNormalized();
  }, [passedPrograms, fetchedPrograms]);

  const categories = useMemo(
    () => getProgramCategories(livePrograms),
    [livePrograms]
  );

  // Step state: 'category' | 'pathway' | 'type' | 'form'
  const [step, setStep] = useState(isEditing ? 'form' : 'category');

  const initialProgram = useMemo(
    () => (editingItem ? resolveProgram(livePrograms, editingItem) : null),
    [editingItem, livePrograms]
  );

  const [mainCategory, setMainCategory] = useState(
    editingItem?.mainCategory || initialProgram?.category || ''
  );
  const [programId, setProgramId] = useState(
    initialProgram?.id ||
      editingItem?.programId ||
      editingItem?.pathway ||
      ''
  );
  const [contentType, setContentType] = useState(
    editingItem?.itemType || ''
  );

  // Form states for the three content types
  const [projectForm, setProjectForm] = useState(() =>
    getInitialProjectForm(editingItem)
  );
  const [eventForm, setEventForm] = useState(() =>
    getInitialEventForm(editingItem)
  );
  const [shelterForm, setShelterForm] = useState(() =>
    getInitialShelterForm(editingItem)
  );

  // Image states
  const [existingImages, setExistingImages] = useState(
    editingItem?.raw?.images ?? []
  );
  const [newImages, setNewImages] = useState([]);
  const [existingSponsorLogos, setExistingSponsorLogos] = useState(
    editingItem?.itemType === 'event' ? editingItem.raw?.sponsorLogos ?? [] : []
  );
  const [newSponsorLogos, setNewSponsorLogos] = useState([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);

  const isNeedyProject =
    mainCategory === 'welfare_of_needy' && contentType === 'project';

  const programsForCategory = useMemo(() => {
    if (!mainCategory) return livePrograms;
    return livePrograms.filter((p) => p.category === mainCategory);
  }, [livePrograms, mainCategory]);

  const selectedProgram = useMemo(
    () => resolveProgram(livePrograms, programId),
    [livePrograms, programId]
  );

  const selectedCategoryObj = useMemo(
    () => categories.find((c) => c.id === mainCategory) || null,
    [categories, mainCategory]
  );

  // Step numbering for the progress bar in Create mode
  const getStepProgress = () => {
    if (isEditing) return null;
    if (mainCategory === 'welfare_of_needy') {
      return {
        current: step === 'category' ? 1 : 2,
        total: 2,
        labels: ['Category', 'Add Project'],
      };
    }
    const order = ['category', 'pathway', 'type', 'form'];
    return {
      current: order.indexOf(step) + 1,
      total: 4,
      labels: ['Category', 'Program / Pathway', 'Content Type', 'Details'],
    };
  };

  const stepMeta = getStepProgress();

  const handleNextFromCategory = () => {
    setError(null);
    if (!mainCategory) {
      setError('Please select a programme category to continue.');
      return;
    }
    if (mainCategory === 'welfare_of_needy') {
      setProgramId('');
      setContentType('project');
      // Enforce max 1 image when switching to Needy Welfare
      setExistingImages((prev) => prev.slice(0, 1));
      setNewImages((prev) => prev.slice(0, 1));
      setStep('form');
    } else {
      setStep('pathway');
    }
  };

  const handleNextFromPathway = () => {
    setError(null);
    if (!programId) {
      setError('Please choose a program / care pathway to link this entry to.');
      return;
    }
    setStep('type');
  };

  const handleNextFromType = () => {
    setError(null);
    if (!contentType) {
      setError('Please choose what you want to add (Events, Projects, or Shelters).');
      return;
    }
    setStep('form');
  };

  const handleBack = () => {
    setError(null);
    if (step === 'pathway') {
      setStep('category');
    } else if (step === 'type') {
      setStep('pathway');
    } else if (step === 'form') {
      if (mainCategory === 'welfare_of_needy') {
        setStep('category');
      } else {
        setStep('type');
      }
    }
  };

  const uploadBatch = async (files, folder, label) => {
    if (!files || files.length === 0) return [];
    try {
      return await uploadImages(files, folder, (done, total) =>
        setProgress(`Uploading ${label} ${done} of ${total}...`)
      );
    } catch (uploadErr) {
      console.warn('Image upload fallback (Cloudinary unconfigured):', uploadErr);
      return files.map((file) => URL.createObjectURL(file));
    }
  };

  const handleSingleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    // Single image only: replace any existing image
    setExistingImages([]);
    setNewImages([file]);
  };

  const handleMultiImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setError(null);
    setNewImages((prev) => [...prev, ...files]);
    e.target.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (contentType === 'project') {
      if (isRichEmpty(projectForm.title)) {
        setError('Please enter a project title.');
        return;
      }
      if (isRichEmpty(projectForm.description)) {
        setError('Please enter a project description.');
        return;
      }
      if (isRichEmpty(projectForm.benefits)) {
        setError('Please enter project benefits.');
        return;
      }
      if (existingImages.length === 0 && newImages.length === 0) {
        setError(
          isNeedyProject
            ? 'Please upload an image for this project.'
            : 'Please upload at least one photo for this project.'
        );
        return;
      }
      if (mainCategory !== 'welfare_of_needy' && !programId) {
        setError('Please select a linked Program / Care Pathway for this project.');
        return;
      }

      setIsSubmitting(true);
      try {
        const titlePlain = toPlainText(projectForm.title) || 'Project';
        const folderPrefix = isNeedyProject
          ? 'HelpingHearts/Projects/WelfareOfNeedy'
          : 'HelpingHearts/Projects/WelfareOfHomeless';
        const folder = `${folderPrefix}/${toFolderName(titlePlain)}`;

        const filesToUpload = isNeedyProject
          ? newImages.slice(0, 1)
          : newImages;

        const uploaded = await uploadBatch(filesToUpload, folder, 'image');

        const finalImages = isNeedyProject
          ? (uploaded.length > 0 ? uploaded : existingImages).slice(0, 1)
          : [...existingImages, ...uploaded];

        setProgress(isEditing ? 'Updating project...' : 'Saving project...');

        const resolvedProg = selectedProgram;
        const resolvedCategory =
          resolvedProg?.category || mainCategory || 'welfare_of_homeless';

        const payload = {
          title: toStoredValue(projectForm.title),
          description: toStoredValue(projectForm.description),
          benefits: toStoredValue(projectForm.benefits),
          category: resolvedCategory,
          programId: resolvedProg?.id || programId || null,
          pathway: resolvedProg?.slug || programId || null,
          image: finalImages[0] ?? null,
          images: finalImages,
        };

        if (isEditing) {
          await updateProject(editingItem.id, payload);
        } else {
          await createProject(payload);
        }

        await onSaved?.();
        onClose?.();
      } catch (err) {
        console.error('Save project failed:', err);
        setError(err.message || 'Failed to save project.');
      } finally {
        setIsSubmitting(false);
        setProgress(null);
      }
      return;
    }

    if (contentType === 'event') {
      if (!eventForm.title.trim()) {
        setError('Please enter an event title.');
        return;
      }
      if (!eventForm.eventDate) {
        setError('Please choose an event date.');
        return;
      }
      if (isRichEmpty(eventForm.description)) {
        setError('Please enter an event description.');
        return;
      }
      if (existingImages.length === 0 && newImages.length === 0) {
        setError('Please add at least one event photo.');
        return;
      }

      setIsSubmitting(true);
      try {
        const folder = `HelpingHearts/Events/${toFolderName(eventForm.title)}`;
        const uploaded = await uploadBatch(newImages, folder, 'photo');
        const uploadedLogos = await uploadBatch(
          newSponsorLogos,
          `${folder}/Sponsors`,
          'partner logo'
        );

        setProgress(isEditing ? 'Updating event...' : 'Saving event...');

        const resolvedProg = selectedProgram;

        const payload = {
          title: eventForm.title.trim(),
          eventDate: eventForm.eventDate,
          location: eventForm.location.trim(),
          description: toStoredValue(eventForm.description),
          impact: toStoredValue(eventForm.impact),
          chiefGuest: toStoredValue(eventForm.chiefGuest),
          sponsors: toStoredValue(eventForm.sponsors),
          images: [...existingImages, ...uploaded],
          sponsorLogos: [...existingSponsorLogos, ...uploadedLogos],
          category:
            resolvedProg?.category || mainCategory || 'welfare_of_homeless',
          programId: resolvedProg?.id || programId || null,
          pathway: resolvedProg?.slug || programId || null,
        };

        if (isEditing) {
          await updateDoc(doc(db, 'events', editingItem.id), {
            ...payload,
            updatedAt: serverTimestamp(),
          });
        } else {
          await addDoc(collection(db, 'events'), {
            ...payload,
            createdAt: serverTimestamp(),
          });
        }

        await onSaved?.();
        onClose?.();
      } catch (err) {
        console.error('Save event failed:', err);
        setError(err.message || 'Failed to save event.');
      } finally {
        setIsSubmitting(false);
        setProgress(null);
      }
      return;
    }

    if (contentType === 'shelter') {
      if (!shelterForm.name.trim()) {
        setError('Please enter a shelter name.');
        return;
      }
      if (!programId) {
        setError('Please select a linked Program / Care Pathway for this shelter.');
        return;
      }
      if (!shelterForm.address.trim()) {
        setError('Please enter a shelter address.');
        return;
      }
      if (!shelterForm.mapUrl.trim()) {
        setError('Please enter a Google Maps URL.');
        return;
      }
      if (isRichEmpty(shelterForm.description)) {
        setError('Please enter a shelter description.');
        return;
      }
      if (existingImages.length === 0 && newImages.length === 0) {
        setError('Please add at least one shelter photo.');
        return;
      }

      setIsSubmitting(true);
      try {
        const folder = `HelpingHearts/Shelters/${toFolderName(shelterForm.name)}`;
        const uploaded = await uploadBatch(newImages, folder, 'image');

        setProgress(isEditing ? 'Updating shelter...' : 'Saving shelter...');

        const resolvedProg = selectedProgram;
        const resolvedSlug = resolvedProg?.slug || programId;

        const payload = {
          name: shelterForm.name.trim(),
          category: resolvedSlug,
          mainCategory:
            resolvedProg?.category || mainCategory || 'welfare_of_homeless',
          programId: resolvedProg?.id || programId,
          pathway: resolvedSlug,
          address: shelterForm.address.trim(),
          mapUrl: shelterForm.mapUrl.trim(),
          capacity: shelterForm.capacity
            ? String(shelterForm.capacity).trim()
            : '',
          description: toStoredValue(shelterForm.description),
          images: [...existingImages, ...uploaded],
        };

        if (isEditing) {
          await updateDoc(doc(db, 'shelters', editingItem.id), {
            ...payload,
            updatedAt: serverTimestamp(),
          });
        } else {
          await addDoc(collection(db, 'shelters'), {
            ...payload,
            createdAt: serverTimestamp(),
          });
        }

        await onSaved?.();
        onClose?.();
      } catch (err) {
        console.error('Save shelter failed:', err);
        setError(err.message || 'Failed to save shelter.');
      } finally {
        setIsSubmitting(false);
        setProgress(null);
      }
    }
  };

  const modalTitle = (() => {
    if (isEditing) {
      if (contentType === 'event') return 'Edit Event';
      if (contentType === 'shelter') return 'Edit Shelter';
      return 'Edit Project';
    }
    if (step === 'category') return 'Add New Content';
    if (step === 'pathway') return 'Select Program / Pathway';
    if (step === 'type') return 'Select Content Type';
    if (contentType === 'event') return 'Add New Event';
    if (contentType === 'shelter') return 'Add New Shelter';
    return 'Add New Project';
  })();

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-wizard-title"
    >
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl border border-gray-200 overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between gap-4 bg-white shrink-0">
          <div>
            <h3
              id="project-wizard-title"
              className="text-xl font-bold text-gray-900"
            >
              {modalTitle}
            </h3>
            {stepMeta && (
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                {stepMeta.labels.map((label, idx) => {
                  const stepNum = idx + 1;
                  const isDone = stepNum < stepMeta.current;
                  const isCurrent = stepNum === stepMeta.current;
                  return (
                    <div key={label} className="flex items-center gap-1.5 text-xs">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center font-semibold tabular-nums ${
                          isCurrent
                            ? 'bg-blue-600 text-white'
                            : isDone
                            ? 'bg-emerald-600 text-white'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {isDone ? (
                          <i className="fa-solid fa-check text-[10px]"></i>
                        ) : (
                          stepNum
                        )}
                      </span>
                      <span
                        className={
                          isCurrent
                            ? 'font-semibold text-gray-900'
                            : isDone
                            ? 'text-gray-600'
                            : 'text-gray-400'
                        }
                      >
                        {label}
                      </span>
                      {idx < stepMeta.labels.length - 1 && (
                        <span className="text-gray-300 mx-0.5">/</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 flex items-center justify-center transition cursor-pointer disabled:opacity-50"
          >
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700 text-sm flex items-start gap-2.5">
              <i className="fa-solid fa-circle-exclamation mt-0.5 shrink-0"></i>
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: Select Main Category */}
          {step === 'category' && (
            <div className="space-y-5">
              <div>
                <p className="text-base font-semibold text-gray-900">
                  What are you adding this for?
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Choose the primary programme category to guide the rest of the setup.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((cat) => {
                  const selected = mainCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setMainCategory(cat.id);
                        setProgramId('');
                        setError(null);
                      }}
                      className={`text-left p-5 rounded-xl border-2 transition cursor-pointer flex flex-col gap-3 ${
                        selected
                          ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-100'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`w-11 h-11 rounded-lg flex items-center justify-center text-lg ${
                            selected
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          <i className={cat.icon}></i>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            selected
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-gray-300 bg-white'
                          }`}
                        >
                          {selected && (
                            <i className="fa-solid fa-check text-[10px]"></i>
                          )}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-base">
                          {cat.label}
                        </p>
                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                          {cat.adminDescription || cat.description}
                        </p>
                        <p className="text-[11px] font-semibold text-blue-600 mt-2">
                          {cat.programs.length}{' '}
                          {cat.programs.length === 1 ? 'Program' : 'Programs'} available
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2 (Dynamic Programs): Select Program / Care Pathway */}
          {step === 'pathway' && (
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
                  {selectedCategoryObj?.label ||
                    formatCategoryLabel(mainCategory, livePrograms)}
                </p>
                <p className="text-base font-semibold text-gray-900">
                  Select a Program / Care Pathway
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Choose which live CMS program this item belongs to.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {programsForCategory.map((prog, idx) => {
                  const selected = programId === prog.id;
                  return (
                    <button
                      key={prog.id}
                      type="button"
                      onClick={() => {
                        setProgramId(prog.id);
                        setError(null);
                      }}
                      className={`text-left p-4 rounded-xl border-2 transition cursor-pointer flex items-start gap-3.5 ${
                        selected
                          ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-100'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 text-base ${
                          selected
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        <i className={prog.icon || 'fa-solid fa-hand-holding-heart'}></i>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 tabular-nums">
                            Program {prog.step || String(idx + 1).padStart(2, '0')}
                          </span>
                          <span
                            className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              selected
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-gray-300 bg-white'
                            }`}
                          >
                            {selected && (
                              <i className="fa-solid fa-check text-[9px]"></i>
                            )}
                          </span>
                        </div>
                        <p className="font-semibold text-gray-900 text-sm mt-1 leading-snug">
                          {prog.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: Select Content Type */}
          {step === 'type' && (
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
                  {selectedCategoryObj?.label ||
                    formatCategoryLabel(mainCategory, livePrograms)}{' '}
                  · {selectedProgram?.title}
                </p>
                <p className="text-base font-semibold text-gray-900">
                  What would you like to add?
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Choose whether you are creating an Event, a Project, or a Shelter.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {CONTENT_TYPES.map((typeOption) => {
                  const selected = contentType === typeOption.id;
                  return (
                    <button
                      key={typeOption.id}
                      type="button"
                      onClick={() => {
                        setContentType(typeOption.id);
                        setError(null);
                      }}
                      className={`text-left p-5 rounded-xl border-2 transition cursor-pointer flex flex-col gap-3 ${
                        selected
                          ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-100'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center text-base ${
                            selected
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          <i className={typeOption.icon}></i>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            selected
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-gray-300 bg-white'
                          }`}
                        >
                          {selected && (
                            <i className="fa-solid fa-check text-[10px]"></i>
                          )}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-base">
                          {typeOption.label}
                        </p>
                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                          {typeOption.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4 (or Step 2 for Needy Welfare): Dynamic Form */}
          {step === 'form' && (
            <form id="project-wizard-form" onSubmit={handleSubmit} className="space-y-5">
              {/* Context summary strip */}
              <div className="rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-gray-800">
                    {formatCategoryLabel(mainCategory, livePrograms)}
                  </span>
                  {selectedProgram && (
                    <>
                      <span className="text-gray-400">/</span>
                      <span className="font-medium text-blue-700">
                        {selectedProgram.title}
                      </span>
                    </>
                  )}
                  <span className="text-gray-400">/</span>
                  <span className="font-semibold text-gray-900 capitalize">
                    {contentType}
                  </span>
                </div>
                {isNeedyProject && (
                  <span className="text-gray-500">
                    Single image · Shown inline on Our Programs
                  </span>
                )}
              </div>

              {/* Dynamic Program selector when editing or linking a Needy Welfare project */}
              {(isEditing || isNeedyProject) && (
                <label className="block">
                  <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                    Linked Program{' '}
                    {isNeedyProject && (
                      <span className="text-xs font-normal text-gray-400">
                        (optional — links this project to a specific CMS program)
                      </span>
                    )}
                  </span>
                  <select
                    value={programId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setProgramId(nextId);
                      const matched = resolveProgram(livePrograms, nextId);
                      if (matched?.category) {
                        setMainCategory(matched.category);
                      }
                    }}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">
                      {isNeedyProject
                        ? '— General Welfare of Needy People —'
                        : '— Select Linked Program —'}
                    </option>
                    {(isNeedyProject
                      ? livePrograms.filter((p) => p.category === 'welfare_of_needy')
                      : categories
                    ).map((entry) =>
                      isNeedyProject ? (
                        <option key={entry.id} value={entry.id}>
                          {entry.title}
                        </option>
                      ) : (
                        <optgroup key={entry.id} label={entry.label}>
                          {entry.programs.map((prog) => (
                            <option key={prog.id} value={prog.id}>
                              {prog.title}
                            </option>
                          ))}
                        </optgroup>
                      )
                    )}
                  </select>
                </label>
              )}

              {/* ==================== PROJECT FORM ==================== */}
              {contentType === 'project' && (
                <div className="space-y-5">
                  <div>
                    <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                      Title <span className="text-red-500">*</span>
                    </span>
                    <RichTextEditor
                      mode="inline"
                      minHeight="3.5rem"
                      placeholder="Enter project title..."
                      value={projectForm.title}
                      onChange={(docVal) =>
                        setProjectForm((prev) => ({ ...prev, title: docVal }))
                      }
                    />
                  </div>

                  <div>
                    <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                      Description <span className="text-red-500">*</span>
                    </span>
                    <RichTextEditor
                      minHeight="10rem"
                      placeholder="Describe the project scope, activities, and goals..."
                      value={projectForm.description}
                      onChange={(docVal) =>
                        setProjectForm((prev) => ({
                          ...prev,
                          description: docVal,
                        }))
                      }
                    />
                  </div>

                  <div>
                    <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                      Benefits <span className="text-red-500">*</span>
                    </span>
                    <RichTextEditor
                      minHeight="8rem"
                      placeholder="Highlight key benefits, outcomes, or impact points (lists work well)..."
                      value={projectForm.benefits}
                      onChange={(docVal) =>
                        setProjectForm((prev) => ({
                          ...prev,
                          benefits: docVal,
                        }))
                      }
                    />
                  </div>

                  {/* Image Upload: Single for Needy, Multiple for Homeless */}
                  {isNeedyProject ? (
                    <div className="space-y-3">
                      <span className="text-sm font-bold text-gray-800 block">
                        Upload Image <span className="text-red-500">*</span>{' '}
                        <span className="text-xs font-normal text-gray-500">
                          (Single image only — max 1 image)
                        </span>
                      </span>

                      {(existingImages[0] || newImages[0]) && (
                        <div className="relative w-44 h-28 rounded-xl overflow-hidden border border-gray-200 bg-gray-50 group">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={
                              newImages[0]
                                ? URL.createObjectURL(newImages[0])
                                : existingImages[0]
                            }
                            alt="Selected project image"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            title="Remove image"
                            onClick={() => {
                              setExistingImages([]);
                              setNewImages([]);
                            }}
                            className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/70 text-white text-xs flex items-center justify-center hover:bg-red-600 transition cursor-pointer"
                          >
                            <i className="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                      )}

                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleSingleImageChange}
                        className="w-full border border-gray-300 rounded-lg p-2 text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold hover:file:bg-blue-100"
                      />
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <span className="text-sm font-bold text-gray-800 block">
                        Upload Images <span className="text-red-500">*</span>{' '}
                        <span className="text-xs font-normal text-gray-500">
                          (Multiple images allowed — first photo is the cover)
                        </span>
                      </span>

                      {(existingImages.length > 0 || newImages.length > 0) && (
                        <div className="flex flex-wrap gap-3">
                          {existingImages.map((url, idx) => (
                            <div
                              key={url}
                              className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200 group"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={url}
                                alt={`Photo ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                title="Remove photo"
                                onClick={() =>
                                  setExistingImages((prev) =>
                                    prev.filter((u) => u !== url)
                                  )
                                }
                                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-600 transition cursor-pointer"
                              >
                                <i className="fa-solid fa-xmark"></i>
                              </button>
                              {idx === 0 && (
                                <span className="absolute bottom-0 inset-x-0 bg-blue-600/90 text-white text-[10px] text-center font-bold py-0.5">
                                  COVER
                                </span>
                              )}
                            </div>
                          ))}

                          {newImages.map((file, idx) => (
                            <div
                              key={`${file.name}-${idx}`}
                              className="relative w-24 h-24 rounded-lg overflow-hidden border border-blue-200 bg-blue-50/40 group"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={URL.createObjectURL(file)}
                                alt={file.name}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                title="Remove photo"
                                onClick={() =>
                                  setNewImages((prev) =>
                                    prev.filter((_, i) => i !== idx)
                                  )
                                }
                                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-600 transition cursor-pointer"
                              >
                                <i className="fa-solid fa-xmark"></i>
                              </button>
                              {existingImages.length === 0 && idx === 0 && (
                                <span className="absolute bottom-0 inset-x-0 bg-blue-600/90 text-white text-[10px] text-center font-bold py-0.5">
                                  COVER
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleMultiImageChange}
                        className="w-full border border-gray-300 rounded-lg p-2 text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold hover:file:bg-blue-100"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* ==================== EVENT FORM ==================== */}
              {contentType === 'event' && (
                <div className="space-y-4">
                  <label className="block">
                    <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                      Event Title <span className="text-red-500">*</span>
                    </span>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Health & Dignity Awareness Camp"
                      className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      value={eventForm.title}
                      onChange={(e) =>
                        setEventForm((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                        Event Date <span className="text-red-500">*</span>
                      </span>
                      <input
                        required
                        type="date"
                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        value={eventForm.eventDate}
                        onChange={(e) =>
                          setEventForm((prev) => ({
                            ...prev,
                            eventDate: e.target.value,
                          }))
                        }
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                        Location{' '}
                        <span className="text-xs font-normal text-gray-400">
                          (optional)
                        </span>
                      </span>
                      <input
                        type="text"
                        placeholder="e.g. RS Puram, Coimbatore"
                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        value={eventForm.location}
                        onChange={(e) =>
                          setEventForm((prev) => ({
                            ...prev,
                            location: e.target.value,
                          }))
                        }
                      />
                    </label>
                  </div>

                  <div>
                    <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                      Event Description <span className="text-red-500">*</span>
                    </span>
                    <RichTextEditor
                      minHeight="10rem"
                      placeholder="Tell the full story of the event..."
                      value={eventForm.description}
                      onChange={(docVal) =>
                        setEventForm((prev) => ({
                          ...prev,
                          description: docVal,
                        }))
                      }
                    />
                  </div>

                  <div>
                    <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                      Impact / Beneficiaries{' '}
                      <span className="text-xs font-normal text-gray-400">
                        (optional)
                      </span>
                    </span>
                    <RichTextEditor
                      minHeight="6.5rem"
                      placeholder="e.g. 450 beneficiaries reached..."
                      value={eventForm.impact}
                      onChange={(docVal) =>
                        setEventForm((prev) => ({ ...prev, impact: docVal }))
                      }
                    />
                  </div>

                  <div>
                    <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                      Chief Guest{' '}
                      <span className="text-xs font-normal text-gray-400">
                        (optional)
                      </span>
                    </span>
                    <RichTextEditor
                      minHeight="6rem"
                      placeholder="e.g. Dr. R. Meenakshi, District Collector..."
                      value={eventForm.chiefGuest}
                      onChange={(docVal) =>
                        setEventForm((prev) => ({
                          ...prev,
                          chiefGuest: docVal,
                        }))
                      }
                    />
                  </div>

                  {/* Event Photos */}
                  <div className="space-y-2.5">
                    <span className="text-sm font-bold text-gray-800 block">
                      Event Photos <span className="text-red-500">*</span>
                    </span>

                    {(existingImages.length > 0 || newImages.length > 0) && (
                      <div className="flex flex-wrap gap-3">
                        {existingImages.map((url, idx) => (
                          <div
                            key={url}
                            className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200 group"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={url}
                              alt={`Event photo ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setExistingImages((prev) =>
                                  prev.filter((u) => u !== url)
                                )
                              }
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-600 transition cursor-pointer"
                            >
                              <i className="fa-solid fa-xmark"></i>
                            </button>
                          </div>
                        ))}
                        {newImages.map((file, idx) => (
                          <div
                            key={`${file.name}-${idx}`}
                            className="relative w-20 h-20 rounded-lg overflow-hidden border border-blue-200 group"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={URL.createObjectURL(file)}
                              alt={file.name}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setNewImages((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-600 transition cursor-pointer"
                            >
                              <i className="fa-solid fa-xmark"></i>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleMultiImageChange}
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold hover:file:bg-blue-100"
                    />
                  </div>

                  {/* Event Partners */}
                  <div className="border-t border-gray-200 pt-4 space-y-3">
                    <p className="text-sm font-bold text-gray-800">
                      <i className="fa-solid fa-handshake-angle text-gray-400 mr-2"></i>
                      Event Partners{' '}
                      <span className="text-xs font-normal text-gray-400">
                        (optional)
                      </span>
                    </p>

                    <div>
                      <span className="text-xs font-semibold text-gray-700 mb-1 block">
                        Partner name(s)
                      </span>
                      <RichTextEditor
                        minHeight="6rem"
                        placeholder="e.g. Acme Industries, Coimbatore Rotary Club..."
                        value={eventForm.sponsors}
                        onChange={(docVal) =>
                          setEventForm((prev) => ({
                            ...prev,
                            sponsors: docVal,
                          }))
                        }
                      />
                    </div>

                    {existingSponsorLogos.length > 0 && (
                      <div className="flex flex-wrap gap-3">
                        {existingSponsorLogos.map((url, idx) => (
                          <div
                            key={url}
                            className="relative w-24 h-14 rounded-lg overflow-hidden border border-gray-200 bg-white group"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={url}
                              alt={`Partner logo ${idx + 1}`}
                              className="w-full h-full object-contain p-1"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setExistingSponsorLogos((prev) =>
                                  prev.filter((u) => u !== url)
                                )
                              }
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-600 transition cursor-pointer"
                            >
                              <i className="fa-solid fa-xmark"></i>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <label className="block">
                      <span className="text-xs font-semibold text-gray-700 mb-1 block">
                        Partner logos
                      </span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={(e) =>
                          setNewSponsorLogos(Array.from(e.target.files || []))
                        }
                        className="w-full border border-gray-300 rounded-lg p-2 text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold hover:file:bg-blue-100"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* ==================== SHELTER FORM ==================== */}
              {contentType === 'shelter' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className="block sm:col-span-2">
                      <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                        Shelter Name <span className="text-red-500">*</span>
                      </span>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Anbalayam Shelter"
                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        value={shelterForm.name}
                        onChange={(e) =>
                          setShelterForm((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                        Capacity
                      </span>
                      <input
                        type="number"
                        min="0"
                        placeholder="e.g. 45"
                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        value={shelterForm.capacity}
                        onChange={(e) =>
                          setShelterForm((prev) => ({
                            ...prev,
                            capacity: e.target.value,
                          }))
                        }
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                      Address <span className="text-red-500">*</span>
                    </span>
                    <input
                      required
                      type="text"
                      placeholder="e.g. 12, Gandhipuram, Coimbatore 641012"
                      className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      value={shelterForm.address}
                      onChange={(e) =>
                        setShelterForm((prev) => ({
                          ...prev,
                          address: e.target.value,
                        }))
                      }
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                      Google Maps URL <span className="text-red-500">*</span>
                    </span>
                    <input
                      required
                      type="url"
                      placeholder="https://maps.app.goo.gl/..."
                      className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      value={shelterForm.mapUrl}
                      onChange={(e) =>
                        setShelterForm((prev) => ({
                          ...prev,
                          mapUrl: e.target.value,
                        }))
                      }
                    />
                  </label>

                  <div>
                    <span className="text-sm font-bold text-gray-800 mb-1.5 block">
                      Description <span className="text-red-500">*</span>
                    </span>
                    <RichTextEditor
                      minHeight="10rem"
                      placeholder="Describe the shelter, residents supported, and available facilities..."
                      value={shelterForm.description}
                      onChange={(docVal) =>
                        setShelterForm((prev) => ({
                          ...prev,
                          description: docVal,
                        }))
                      }
                    />
                  </div>

                  <div className="space-y-2.5">
                    <span className="text-sm font-bold text-gray-800 block">
                      Shelter Photos <span className="text-red-500">*</span>
                    </span>

                    {(existingImages.length > 0 || newImages.length > 0) && (
                      <div className="flex flex-wrap gap-3">
                        {existingImages.map((url, idx) => (
                          <div
                            key={url}
                            className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200 group"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={url}
                              alt={`Shelter photo ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setExistingImages((prev) =>
                                  prev.filter((u) => u !== url)
                                )
                              }
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-600 transition cursor-pointer"
                            >
                              <i className="fa-solid fa-xmark"></i>
                            </button>
                          </div>
                        ))}
                        {newImages.map((file, idx) => (
                          <div
                            key={`${file.name}-${idx}`}
                            className="relative w-20 h-20 rounded-lg overflow-hidden border border-blue-200 group"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={URL.createObjectURL(file)}
                              alt={file.name}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setNewImages((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-600 transition cursor-pointer"
                            >
                              <i className="fa-solid fa-xmark"></i>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleMultiImageChange}
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold hover:file:bg-blue-100"
                    />
                  </div>
                </div>
              )}

              {progress && (
                <div className="text-sm text-blue-600 font-medium flex items-center gap-2 pt-1">
                  <i className="fa-solid fa-spinner fa-spin"></i>
                  <span>{progress}</span>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between gap-3 shrink-0">
          <div>
            {!isEditing && step !== 'category' && (
              <button
                type="button"
                onClick={handleBack}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 text-sm font-medium inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <i className="fa-solid fa-arrow-left text-xs"></i>
                Back
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 text-sm font-medium transition cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>

            {step === 'category' && (
              <button
                type="button"
                onClick={handleNextFromCategory}
                className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer"
              >
                Next
                <i className="fa-solid fa-arrow-right text-xs"></i>
              </button>
            )}

            {step === 'pathway' && (
              <button
                type="button"
                onClick={handleNextFromPathway}
                className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer"
              >
                Next
                <i className="fa-solid fa-arrow-right text-xs"></i>
              </button>
            )}

            {step === 'type' && (
              <button
                type="button"
                onClick={handleNextFromType}
                className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer"
              >
                Next
                <i className="fa-solid fa-arrow-right text-xs"></i>
              </button>
            )}

            {step === 'form' && (
              <button
                type="submit"
                form="project-wizard-form"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    Saving...
                  </>
                ) : isEditing ? (
                  'Save Changes'
                ) : contentType === 'event' ? (
                  'Save Event'
                ) : contentType === 'shelter' ? (
                  'Create Shelter'
                ) : (
                  'Save Project'
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
