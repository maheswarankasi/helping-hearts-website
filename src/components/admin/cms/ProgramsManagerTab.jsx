"use client";

import { useMemo, useState } from 'react';
import SmartImage from '@/components/SmartImage';
import RichTextEditor from '@/components/admin/RichTextEditor';
import CmsSectionCard, { cmsInputCls, cmsLabelCls } from './CmsSectionCard';
import CmsImageUploader from './CmsImageUploader';
import { EMPTY_DOC, fromPlainText, isRichDoc, toPlainText } from '@/lib/richText';
import { slugifyProgram } from '@/lib/cmsDefaults';

const EMPTY_PROGRAM = {
  id: '',
  slug: '',
  category: 'welfare_of_homeless',
  order: 5,
  step: '05',
  title: '',
  shortTitle: '',
  badge: '',
  icon: 'fa-solid fa-hand-holding-heart',
  tone: 'blue',
  tagline: '',
  shortDescription: '',
  description: EMPTY_DOC,
  benefits: EMPTY_DOC,
  stat: '',
  image: '',
  imageAlt: '',
  objectives: [],
  whoItSupports: '',
  reportingSummary: '',
  impactMetrics: [],
  facilities: [],
};

export default function ProgramsManagerTab({
  programs = [],
  isSeeded,
  onSaveProgram,
  onDeleteProgram,
  onSeedDefaults,
  seeding,
}) {
  const [filterCat, setFilterCat] = useState('all');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return programs.filter((p) => {
      if (filterCat !== 'all' && p.category !== filterCat) return false;
      if (!q) return true;
      return (
        String(p.title || '').toLowerCase().includes(q) ||
        String(p.slug || '').toLowerCase().includes(q) ||
        String(p.shortDescription || '').toLowerCase().includes(q)
      );
    });
  }, [programs, filterCat, search]);

  const openNew = () => {
    setFormError(null);
    const nextOrder = programs.length + 1;
    setEditing({
      ...EMPTY_PROGRAM,
      order: nextOrder,
      step: String(nextOrder).padStart(2, '0'),
    });
  };

  const openEdit = (prog) => {
    setFormError(null);
    setEditing({
      ...EMPTY_PROGRAM,
      ...prog,
      description: isRichDoc(prog.description)
        ? prog.description
        : fromPlainText(prog.description || prog.overview || ''),
      benefits: isRichDoc(prog.benefits)
        ? prog.benefits
        : fromPlainText(prog.benefits || prog.stat || ''),
      objectives: Array.isArray(prog.objectives) ? [...prog.objectives] : [],
      impactMetrics: Array.isArray(prog.impactMetrics)
        ? prog.impactMetrics.map((m) => ({ ...m }))
        : [],
      facilities: Array.isArray(prog.facilities)
        ? prog.facilities.map((f) => ({
            ...f,
            locations: Array.isArray(f.locations) ? [...f.locations] : [],
          }))
        : [],
    });
  };

  const updateField = (patch) => {
    setEditing((prev) => ({ ...prev, ...patch }));
    setFormError(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing?.title?.trim()) {
      setFormError('Program title is required.');
      return;
    }

    const computedSlug =
      slugifyProgram(editing.slug || editing.title) || `program-${Date.now()}`;

    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        ...editing,
        slug: computedSlug,
        id: editing.id || computedSlug,
        shortTitle: editing.shortTitle || editing.title,
        shortDescription:
          editing.shortDescription?.trim() ||
          toPlainText(editing.description).slice(0, 220),
        stat:
          editing.stat?.trim() ||
          (editing.category === 'welfare_of_needy'
            ? toPlainText(editing.benefits)
            : ''),
        objectives: (editing.objectives || [])
          .map((o) => String(o || '').trim())
          .filter(Boolean),
        impactMetrics: (editing.impactMetrics || []).filter(
          (m) => String(m.label || '').trim() || String(m.value || '').trim()
        ),
      };

      await onSaveProgram(payload);
      setEditing(null);
    } catch (err) {
      setFormError(err?.message || 'Failed to save program.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeleteProgram(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  // --- CREATE / EDIT FORM VIEW ---
  if (editing) {
    const isHomeless = editing.category === 'welfare_of_homeless';
    const isNew = !editing.id;

    return (
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition"
          >
            <i className="fa-solid fa-arrow-left text-xs"></i>
            Back to Programs List
          </button>
          <span className="text-xs font-semibold text-slate-500">
            {isNew ? 'Creating New Program' : `Editing: ${editing.title}`}
          </span>
        </div>

        {formError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center gap-2">
            <i className="fa-solid fa-circle-exclamation"></i>
            {formError}
          </div>
        )}

        <CmsSectionCard
          title="Program Details & Routing"
          description="Core metadata, category placement, and display order on /programs."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={cmsLabelCls}>Program Category</label>
              <select
                value={editing.category}
                onChange={(e) => updateField({ category: e.target.value })}
                className={cmsInputCls}
              >
                <option value="welfare_of_homeless">
                  Welfare of Homeless People (Care Pathway)
                </option>
                <option value="welfare_of_needy">
                  Welfare of Needy People (Public Healthcare)
                </option>
              </select>
            </div>

            <div>
              <label className={cmsLabelCls}>Program Title *</label>
              <input
                type="text"
                required
                value={editing.title || ''}
                onChange={(e) => {
                  const title = e.target.value;
                  updateField({
                    title,
                    ...(isNew ? { slug: slugifyProgram(title) } : {}),
                  });
                }}
                placeholder="e.g. Emergency Care & Short-Term Care"
                className={cmsInputCls}
              />
            </div>

            <div>
              <label className={cmsLabelCls}>URL Slug</label>
              <input
                type="text"
                value={editing.slug || ''}
                onChange={(e) =>
                  updateField({ slug: slugifyProgram(e.target.value) })
                }
                placeholder="e.g. emergency-care"
                className={`${cmsInputCls} font-mono text-xs`}
              />
              {isHomeless && (
                <p className="text-[11px] text-slate-500 mt-1">
                  Public detail URL: <span className="font-mono">/programs/{editing.slug || '...'}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={cmsLabelCls}>Order</label>
                <input
                  type="number"
                  min={1}
                  value={editing.order ?? 1}
                  onChange={(e) =>
                    updateField({ order: Number(e.target.value) || 1 })
                  }
                  className={`${cmsInputCls} tabular-nums`}
                />
              </div>
              <div>
                <label className={cmsLabelCls}>Step Badge</label>
                <input
                  type="text"
                  value={editing.step || ''}
                  onChange={(e) => updateField({ step: e.target.value })}
                  placeholder="01"
                  className={`${cmsInputCls} tabular-nums`}
                />
              </div>
              <div>
                <label className={cmsLabelCls}>Tone</label>
                <select
                  value={editing.tone || 'blue'}
                  onChange={(e) => updateField({ tone: e.target.value })}
                  className={cmsInputCls}
                >
                  <option value="blue">Navy Blue</option>
                  <option value="red">Crimson Red</option>
                  <option value="emerald">Emerald</option>
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className={cmsLabelCls}>Card Summary / Tagline</label>
              <textarea
                rows={2}
                value={editing.shortDescription || ''}
                onChange={(e) =>
                  updateField({
                    shortDescription: e.target.value,
                    tagline: editing.tagline || e.target.value,
                  })
                }
                placeholder="Concise summary displayed on the /programs overview card"
                className={cmsInputCls}
              />
            </div>

            {isHomeless && (
              <div className="md:col-span-2">
                <label className={cmsLabelCls}>Detail Page Tagline / Lead Statement</label>
                <textarea
                  rows={2}
                  value={editing.tagline || ''}
                  onChange={(e) => updateField({ tagline: e.target.value })}
                  placeholder="Lead statement displayed in the detail page header"
                  className={cmsInputCls}
                />
              </div>
            )}
          </div>
        </CmsSectionCard>

        <CmsSectionCard
          title="Rich Description, Benefits & Media"
          description="Upload cover imagery to Cloudinary and format full narrative details."
        >
          <div className="space-y-5">
            <CmsImageUploader
              label="Program Cover Image"
              value={editing.image || ''}
              onChange={(url) => updateField({ image: url })}
              folder={`HelpingHearts/CMS/Programs/${editing.slug || 'general'}`}
            />

            <div>
              <label className={cmsLabelCls}>Full Program Description</label>
              <RichTextEditor
                value={editing.description}
                onChange={(doc) => updateField({ description: doc })}
                minHeight="10rem"
                placeholder="Describe this program's services and care approach..."
              />
            </div>

            {editing.category === 'welfare_of_needy' ? (
              <div>
                <label className={cmsLabelCls}>
                  Headline Impact / Benefit Line (shown with chart icon on card)
                </label>
                <input
                  type="text"
                  value={editing.stat || ''}
                  onChange={(e) => updateField({ stat: e.target.value })}
                  placeholder="e.g. 2,01,351+ people guided through our stalls"
                  className={cmsInputCls}
                />
              </div>
            ) : (
              <div>
                <label className={cmsLabelCls}>
                  Key Benefits / Concluding Note (Optional)
                </label>
                <RichTextEditor
                  value={editing.benefits}
                  onChange={(doc) => updateField({ benefits: doc })}
                  minHeight="7rem"
                  placeholder="Highlight key benefits or outcomes..."
                />
              </div>
            )}
          </div>
        </CmsSectionCard>

        {/* Per-Program Impact Metrics & Beneficiary Numbers */}
        <CmsSectionCard
          title="Per-Program Impact Metrics & Beneficiary Numbers"
          description="Independent KPI metrics shown inside this program's detail page (separate from the main site-wide Our Impact section)."
          actions={
            <button
              type="button"
              onClick={() =>
                updateField({
                  impactMetrics: [
                    ...(editing.impactMetrics || []),
                    { label: '', value: '', subtext: '' },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <i className="fa-solid fa-plus text-blue-600"></i>
              Add Metric
            </button>
          }
        >
          <div className="space-y-4">
            {isHomeless && (
              <div>
                <label className={cmsLabelCls}>Reporting Period Summary</label>
                <textarea
                  rows={2}
                  value={editing.reportingSummary || ''}
                  onChange={(e) =>
                    updateField({ reportingSummary: e.target.value })
                  }
                  placeholder="Summary quote above the metrics grid..."
                  className={cmsInputCls}
                />
              </div>
            )}

            {(editing.impactMetrics || []).length === 0 ? (
              <p className="text-xs text-slate-500 py-3 text-center border border-dashed border-slate-200 rounded-lg">
                No per-program impact metrics added yet.
              </p>
            ) : (
              <div className="space-y-3">
                {(editing.impactMetrics || []).map((metric, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3 rounded-lg border border-slate-200 bg-slate-50/50"
                  >
                    <div className="md:col-span-3">
                      <input
                        type="text"
                        value={metric.value || ''}
                        onChange={(e) => {
                          const next = editing.impactMetrics.map((m, i) =>
                            i === idx ? { ...m, value: e.target.value } : m
                          );
                          updateField({ impactMetrics: next });
                        }}
                        placeholder="Value (e.g. 394)"
                        className={`${cmsInputCls} tabular-nums font-bold`}
                      />
                    </div>
                    <div className="md:col-span-4">
                      <input
                        type="text"
                        value={metric.label || ''}
                        onChange={(e) => {
                          const next = editing.impactMetrics.map((m, i) =>
                            i === idx ? { ...m, label: e.target.value } : m
                          );
                          updateField({ impactMetrics: next });
                        }}
                        placeholder="Label (e.g. Beneficiaries Benefitted)"
                        className={cmsInputCls}
                      />
                    </div>
                    <div className="md:col-span-4">
                      <input
                        type="text"
                        value={metric.subtext || ''}
                        onChange={(e) => {
                          const next = editing.impactMetrics.map((m, i) =>
                            i === idx ? { ...m, subtext: e.target.value } : m
                          );
                          updateField({ impactMetrics: next });
                        }}
                        placeholder="Subtext caption"
                        className={cmsInputCls}
                      />
                    </div>
                    <div className="md:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          updateField({
                            impactMetrics: editing.impactMetrics.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="w-8 h-9 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-red-600"
                      >
                        <i className="fa-solid fa-trash-can text-xs"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CmsSectionCard>

        {/* Objectives & Who It Supports (for Homeless Care Pathways) */}
        {isHomeless && (
          <CmsSectionCard
            title="Objectives & Who It Supports"
            description="Shown on the dedicated Care Pathway detail page."
            actions={
              <button
                type="button"
                onClick={() =>
                  updateField({
                    objectives: [...(editing.objectives || []), ''],
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <i className="fa-solid fa-plus text-blue-600"></i>
                Add Objective
              </button>
            }
          >
            <div className="space-y-4">
              <div>
                <label className={cmsLabelCls}>Who It Supports</label>
                <textarea
                  rows={2}
                  value={editing.whoItSupports || ''}
                  onChange={(e) =>
                    updateField({ whoItSupports: e.target.value })
                  }
                  className={cmsInputCls}
                />
              </div>

              <div className="space-y-2.5">
                <label className={cmsLabelCls}>Programme Objectives</label>
                {(editing.objectives || []).map((obj, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={obj}
                      onChange={(e) => {
                        const next = editing.objectives.map((o, i) =>
                          i === idx ? e.target.value : o
                        );
                        updateField({ objectives: next });
                      }}
                      placeholder="Objective statement"
                      className={cmsInputCls}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateField({
                          objectives: editing.objectives.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="w-9 h-10 shrink-0 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-600"
                    >
                      <i className="fa-solid fa-trash-can text-xs"></i>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </CmsSectionCard>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition shadow-sm disabled:opacity-60"
          >
            {saving ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i>
                Saving Program…
              </>
            ) : (
              <>
                <i className="fa-solid fa-floppy-disk"></i>
                {isNew ? 'Create Program' : 'Save Program Changes'}
              </>
            )}
          </button>
        </div>
      </form>
    );
  }

  // --- LIST VIEW ---
  return (
    <div className="space-y-5">
      {!isSeeded && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm text-blue-900">
            <p className="font-bold">Default Programs Preview</p>
            <p className="text-xs text-blue-800/80 mt-0.5">
              These 9 programs are currently loaded from built-in defaults. Initialize CMS content to save them to Firestore so you can edit or delete any of them.
            </p>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={onSeedDefaults}
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition disabled:opacity-60"
          >
            {seeding ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i> Seeding…
              </>
            ) : (
              <>
                <i className="fa-solid fa-database"></i> Seed Programs to Firestore
              </>
            )}
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: `All (${programs.length})` },
            {
              id: 'welfare_of_homeless',
              label: `Homeless Welfare (${programs.filter((p) => p.category === 'welfare_of_homeless').length})`,
            },
            {
              id: 'welfare_of_needy',
              label: `Needy Welfare (${programs.filter((p) => p.category === 'welfare_of_needy').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterCat(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                filterCat === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <i className="fa-solid fa-magnifying-glass text-slate-400 text-xs absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search programs..."
              className="pl-8 pr-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800 outline-none focus:border-blue-500 w-full sm:w-56"
            />
          </div>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition shadow-2xs"
          >
            <i className="fa-solid fa-plus"></i>
            Add Program
          </button>
        </div>
      </div>

      {/* Programs Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-slate-500 text-sm">
            No programs match your current filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((prog) => (
              <div
                key={prog.id}
                className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="relative w-16 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                    {prog.image ? (
                      <SmartImage
                        src={prog.image}
                        alt={prog.title}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <i className="fa-solid fa-layer-group text-slate-400"></i>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-slate-900 text-sm truncate">
                        {prog.title}
                      </h4>
                      <span className="text-[11px] font-medium text-slate-500 font-mono">
                        /{prog.slug}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                      {prog.category === 'welfare_of_homeless'
                        ? 'Welfare of Homeless People'
                        : 'Welfare of Needy People'}{' '}
                      · Order{' '}
                      <span className="tabular-nums font-semibold">
                        {prog.order ?? 1}
                      </span>
                      {Array.isArray(prog.impactMetrics) &&
                        prog.impactMetrics.length > 0 && (
                          <>
                            {' '}
                            ·{' '}
                            <span className="tabular-nums">
                              {prog.impactMetrics.length}
                            </span>{' '}
                            metrics
                          </>
                        )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => openEdit(prog)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 transition"
                  >
                    <i className="fa-solid fa-pen"></i>
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(prog)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:border-red-200 hover:text-red-600 transition"
                  >
                    <i className="fa-solid fa-trash-can"></i>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <i className="fa-solid fa-triangle-exclamation"></i>
              </div>
              <div>
                <h4 className="font-bold text-slate-900">Delete Program?</h4>
                <p className="text-sm text-slate-600 mt-1">
                  Are you sure you want to permanently remove{' '}
                  <span className="font-semibold text-slate-900">
                    {deleteTarget.title}
                  </span>{' '}
                  from the public website?
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i> Deleting…
                  </>
                ) : (
                  'Delete Program'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
