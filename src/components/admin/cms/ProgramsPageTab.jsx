"use client";

import { useState } from 'react';
import CmsSectionCard, { cmsInputCls, cmsLabelCls } from './CmsSectionCard';
import CmsImageUploader from './CmsImageUploader';
import CustomSectionsEditor from './CustomSectionsEditor';
import ProgramsManagerTab from './ProgramsManagerTab';

function ParagraphListEditor({ label, items = [], onChange, addLabel = 'Add Paragraph' }) {
  const list = Array.isArray(items) ? items : [];
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className={cmsLabelCls}>{label}</label>
        <button
          type="button"
          onClick={() => onChange([...list, ''])}
          className="text-xs font-semibold text-blue-600 hover:underline"
        >
          + {addLabel}
        </button>
      </div>
      {list.length === 0 && (
        <p className="text-xs text-slate-400 italic">No items yet.</p>
      )}
      {list.map((text, idx) => (
        <div key={idx} className="flex gap-2 items-start">
          <textarea
            rows={2}
            value={text || ''}
            onChange={(e) => {
              const next = list.map((item, i) =>
                i === idx ? e.target.value : item
              );
              onChange(next);
            }}
            className={cmsInputCls}
          />
          <button
            type="button"
            onClick={() => onChange(list.filter((_, i) => i !== idx))}
            title="Remove paragraph"
            className="w-9 h-10 shrink-0 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-600"
          >
            <i className="fa-solid fa-trash-can text-xs"></i>
          </button>
        </div>
      ))}
    </div>
  );
}

function PhotoSlotsEditor({ label, photos = [], onChange, folder }) {
  const list = Array.isArray(photos) ? photos : [];

  const updatePhoto = (idx, patch) => {
    const next = list.map((item, i) =>
      i === idx ? { ...item, ...patch } : item
    );
    onChange(next);
  };

  const addPhoto = () => {
    onChange([
      ...list,
      { id: `photo-${Date.now()}`, url: '', caption: '' },
    ]);
  };

  const removePhoto = (idx) => {
    onChange(list.filter((_, i) => i !== idx));
  };

  return (
    <div className="pt-4 border-t border-slate-200 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
          {label}
        </h4>
        <button
          type="button"
          onClick={addPhoto}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <i className="fa-solid fa-plus text-blue-600"></i>
          Add Photo Slot
        </button>
      </div>

      {list.length === 0 && (
        <p className="text-xs text-slate-400 italic">
          No photo frames configured. Click &ldquo;Add Photo Slot&rdquo; to upload Cloudinary photos.
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((photo, idx) => (
          <div
            key={photo.id || idx}
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-600">
                Photo #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() => removePhoto(idx)}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Remove Slot
              </button>
            </div>
            <CmsImageUploader
              label="Cloudinary Image"
              value={photo.url || ''}
              onChange={(url) => updatePhoto(idx, { url })}
              folder={folder}
              aspectClass="h-24 w-36"
            />
            <div>
              <label className={cmsLabelCls}>Caption / Placeholder Label</label>
              <input
                type="text"
                value={photo.caption || ''}
                onChange={(e) => updatePhoto(idx, { caption: e.target.value })}
                placeholder="Caption shown below photo"
                className={cmsInputCls}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProgramsPageTab({
  data,
  onChange,
  onSave,
  saving,
  programs,
  isSeeded,
  onSaveProgram,
  onDeleteProgram,
  onSeedDefaults,
  seeding,
}) {
  const [subTab, setSubTab] = useState('content');
  const [verticalTab, setVerticalTab] = useState('rescue');

  const header = data.header || {};
  const whatWeDo = data.whatWeDo || {};
  const rescue = whatWeDo.rescueHelpline || {};
  const healthcare = whatWeDo.integratedHealthcare || {};
  const diet = whatWeDo.dietSanitation || {};
  const homeless = data.homeless || {};
  const needy = data.needy || {};

  const update = (patch) => onChange({ ...data, ...patch });
  const updateHeader = (patch) => update({ header: { ...header, ...patch } });
  const updateWhatWeDo = (patch) =>
    update({ whatWeDo: { ...whatWeDo, ...patch } });
  const updateRescue = (patch) =>
    updateWhatWeDo({ rescueHelpline: { ...rescue, ...patch } });
  const updateHealthcare = (patch) =>
    updateWhatWeDo({ integratedHealthcare: { ...healthcare, ...patch } });
  const updateDiet = (patch) =>
    updateWhatWeDo({ dietSanitation: { ...diet, ...patch } });
  const updateHomeless = (patch) =>
    update({ homeless: { ...homeless, ...patch } });
  const updateNeedy = (patch) => update({ needy: { ...needy, ...patch } });

  const rescueImpactRows = Array.isArray(rescue.impactRows)
    ? rescue.impactRows
    : [];

  return (
    <div className="space-y-6">
      {/* Sub-Navigation: Page Content vs Program Cards */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-xl border border-slate-200 w-fit">
        <button
          type="button"
          onClick={() => setSubTab('content')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            subTab === 'content'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <i className="fa-solid fa-file-lines"></i>
          Page Content &amp; What We Do (PDF)
        </button>
        <button
          type="button"
          onClick={() => setSubTab('cards')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            subTab === 'cards'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <i className="fa-solid fa-layer-group"></i>
          Care Pathways &amp; Initiative Cards ({programs.length})
        </button>
      </div>

      {subTab === 'cards' ? (
        <ProgramsManagerTab
          programs={programs}
          isSeeded={isSeeded}
          onSaveProgram={onSaveProgram}
          onDeleteProgram={onDeleteProgram}
          onSeedDefaults={onSeedDefaults}
          seeding={seeding}
        />
      ) : (
        <div className="space-y-6">
          {/* Page Header */}
          <CmsSectionCard
            title="Our Programs Page Header (/programs)"
            description="Controls the top blue header banner copy on /programs."
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className={cmsLabelCls}>Page Eyebrow</label>
                <input
                  type="text"
                  value={header.eyebrow || ''}
                  onChange={(e) => updateHeader({ eyebrow: e.target.value })}
                  className={cmsInputCls}
                />
              </div>
              <div>
                <label className={cmsLabelCls}>Page Title</label>
                <input
                  type="text"
                  value={header.title || ''}
                  onChange={(e) => updateHeader({ title: e.target.value })}
                  className={cmsInputCls}
                />
              </div>
              <div className="md:col-span-2">
                <label className={cmsLabelCls}>Header Subtitle</label>
                <textarea
                  rows={2}
                  value={header.description || ''}
                  onChange={(e) =>
                    updateHeader({ description: e.target.value })
                  }
                  className={cmsInputCls}
                />
              </div>
            </div>
          </CmsSectionCard>

          {/* What We Do Showcase (PDF Content) */}
          <CmsSectionCard
            title="What We Do Showcase (Top of /programs)"
            description="Interactive 3-tab showcase (Rescue & Helpline, Integrated Healthcare, Diet & Sanitation) sourced from the NGO programme PDF."
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 pb-6 border-b border-slate-100">
              <div>
                <label className={cmsLabelCls}>Section Eyebrow</label>
                <input
                  type="text"
                  value={whatWeDo.eyebrow || ''}
                  onChange={(e) =>
                    updateWhatWeDo({ eyebrow: e.target.value })
                  }
                  className={cmsInputCls}
                />
              </div>
              <div>
                <label className={cmsLabelCls}>Section Title</label>
                <input
                  type="text"
                  value={whatWeDo.title || ''}
                  onChange={(e) => updateWhatWeDo({ title: e.target.value })}
                  className={cmsInputCls}
                />
              </div>
              <div className="md:col-span-2">
                <label className={cmsLabelCls}>Section Subtitle</label>
                <textarea
                  rows={2}
                  value={whatWeDo.subtitle || ''}
                  onChange={(e) =>
                    updateWhatWeDo({ subtitle: e.target.value })
                  }
                  className={cmsInputCls}
                />
              </div>
            </div>

            {/* Vertical Switcher */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {[
                { id: 'rescue', label: '01. Rescue & Helpline' },
                { id: 'healthcare', label: '02. Integrated Healthcare' },
                { id: 'diet', label: '03. Diet & Sanitation' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setVerticalTab(t.id)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold border transition ${
                    verticalTab === t.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Rescue & Helpline */}
            {verticalTab === 'rescue' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={cmsLabelCls}>Step Prefix</label>
                    <input
                      type="text"
                      value={rescue.stepLabel || ''}
                      onChange={(e) =>
                        updateRescue({ stepLabel: e.target.value })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                  <div>
                    <label className={cmsLabelCls}>Tab Label</label>
                    <input
                      type="text"
                      value={rescue.tabLabel || ''}
                      onChange={(e) =>
                        updateRescue({
                          tabLabel: e.target.value,
                          title: e.target.value,
                        })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                  <div>
                    <label className={cmsLabelCls}>Headline</label>
                    <input
                      type="text"
                      value={rescue.headline || ''}
                      onChange={(e) =>
                        updateRescue({ headline: e.target.value })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                </div>

                <ParagraphListEditor
                  label="Introductory Paragraphs"
                  items={rescue.paragraphs || []}
                  onChange={(paragraphs) => updateRescue({ paragraphs })}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                  <div>
                    <label className={cmsLabelCls}>Help Section Heading</label>
                    <input
                      type="text"
                      value={rescue.helpHeading || ''}
                      onChange={(e) =>
                        updateRescue({ helpHeading: e.target.value })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                  <div>
                    <label className={cmsLabelCls}>Focus Bullets Heading</label>
                    <input
                      type="text"
                      value={rescue.focusHeading || ''}
                      onChange={(e) =>
                        updateRescue({ focusHeading: e.target.value })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={cmsLabelCls}>Help Section Copy</label>
                    <textarea
                      rows={2}
                      value={rescue.helpDescription || ''}
                      onChange={(e) =>
                        updateRescue({ helpDescription: e.target.value })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                </div>

                <ParagraphListEditor
                  label="Our Efforts Focus Points"
                  items={rescue.focusPoints || []}
                  onChange={(focusPoints) => updateRescue({ focusPoints })}
                  addLabel="Add Focus Point"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                  <div>
                    <label className={cmsLabelCls}>Helpline Label</label>
                    <input
                      type="text"
                      value={rescue.helplineLabel || ''}
                      onChange={(e) =>
                        updateRescue({ helplineLabel: e.target.value })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                  <div>
                    <label className={cmsLabelCls}>Emergency Helpline Number</label>
                    <input
                      type="text"
                      value={rescue.helplineNumber || ''}
                      onChange={(e) =>
                        updateRescue({ helplineNumber: e.target.value })
                      }
                      className={`${cmsInputCls} tabular-nums font-bold`}
                    />
                  </div>
                  <div>
                    <label className={cmsLabelCls}>Highlight Quote</label>
                    <input
                      type="text"
                      value={rescue.quote || ''}
                      onChange={(e) => updateRescue({ quote: e.target.value })}
                      className={cmsInputCls}
                    />
                  </div>
                  <div>
                    <label className={cmsLabelCls}>Closing Call-to-Action</label>
                    <textarea
                      rows={2}
                      value={rescue.closingNote || ''}
                      onChange={(e) =>
                        updateRescue({ closingNote: e.target.value })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                </div>

                {/* FY Impact Breakdown Table */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className={cmsLabelCls}>
                      Rescue Impact Table (FY Beneficiary Counts)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateRescue({
                          impactRows: [
                            ...rescueImpactRows,
                            {
                              id: `fy-${Date.now()}`,
                              period: 'FY 26-27',
                              count: '0',
                            },
                          ],
                        })
                      }
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      + Add FY Row
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-2">
                    <div>
                      <label className={cmsLabelCls}>Table Heading</label>
                      <input
                        type="text"
                        value={rescue.impactTitle || ''}
                        onChange={(e) =>
                          updateRescue({ impactTitle: e.target.value })
                        }
                        className={cmsInputCls}
                      />
                    </div>
                    <div>
                      <label className={cmsLabelCls}>Total Row Label</label>
                      <input
                        type="text"
                        value={rescue.impactTotalLabel || ''}
                        onChange={(e) =>
                          updateRescue({ impactTotalLabel: e.target.value })
                        }
                        className={cmsInputCls}
                      />
                    </div>
                    <div>
                      <label className={cmsLabelCls}>Total Beneficiaries</label>
                      <input
                        type="text"
                        value={rescue.impactTotalValue || ''}
                        onChange={(e) =>
                          updateRescue({ impactTotalValue: e.target.value })
                        }
                        className={`${cmsInputCls} tabular-nums font-bold`}
                      />
                    </div>
                  </div>

                  {rescueImpactRows.map((row, idx) => (
                    <div key={row.id || idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={row.period || ''}
                        onChange={(e) =>
                          updateRescue({
                            impactRows: rescueImpactRows.map((r, i) =>
                              i === idx ? { ...r, period: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="FY Period (e.g. FY 24-25)"
                        className={cmsInputCls}
                      />
                      <input
                        type="text"
                        value={row.count || ''}
                        onChange={(e) =>
                          updateRescue({
                            impactRows: rescueImpactRows.map((r, i) =>
                              i === idx ? { ...r, count: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Beneficiaries"
                        className={`${cmsInputCls} w-36 tabular-nums font-bold`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateRescue({
                            impactRows: rescueImpactRows.filter(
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

                <PhotoSlotsEditor
                  label="Rescue & Helpline Photographs"
                  photos={rescue.photos || []}
                  onChange={(photos) => updateRescue({ photos })}
                  folder="HelpingHearts/CMS/Programs/Rescue"
                />
              </div>
            )}

            {/* Tab 2: Integrated Healthcare */}
            {verticalTab === 'healthcare' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={cmsLabelCls}>Step Prefix</label>
                    <input
                      type="text"
                      value={healthcare.stepLabel || ''}
                      onChange={(e) =>
                        updateHealthcare({ stepLabel: e.target.value })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                  <div>
                    <label className={cmsLabelCls}>Tab Label</label>
                    <input
                      type="text"
                      value={healthcare.tabLabel || ''}
                      onChange={(e) =>
                        updateHealthcare({
                          tabLabel: e.target.value,
                          title: e.target.value,
                        })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                  <div>
                    <label className={cmsLabelCls}>Headline</label>
                    <input
                      type="text"
                      value={healthcare.headline || ''}
                      onChange={(e) =>
                        updateHealthcare({ headline: e.target.value })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                </div>

                <ParagraphListEditor
                  label="Programme Paragraphs"
                  items={healthcare.paragraphs || []}
                  onChange={(paragraphs) => updateHealthcare({ paragraphs })}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
                  <div>
                    <label className={cmsLabelCls}>Highlight Figure</label>
                    <input
                      type="text"
                      value={healthcare.statValue || ''}
                      onChange={(e) =>
                        updateHealthcare({ statValue: e.target.value })
                      }
                      className={`${cmsInputCls} tabular-nums font-bold`}
                    />
                  </div>
                  <div>
                    <label className={cmsLabelCls}>Figure Label</label>
                    <input
                      type="text"
                      value={healthcare.statLabel || ''}
                      onChange={(e) =>
                        updateHealthcare({ statLabel: e.target.value })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                  <div>
                    <label className={cmsLabelCls}>Period Subtext</label>
                    <input
                      type="text"
                      value={healthcare.statPeriod || ''}
                      onChange={(e) =>
                        updateHealthcare({ statPeriod: e.target.value })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className={cmsLabelCls}>Stat Callout Sentence</label>
                    <input
                      type="text"
                      value={healthcare.statHighlightText || ''}
                      onChange={(e) =>
                        updateHealthcare({ statHighlightText: e.target.value })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                </div>

                <PhotoSlotsEditor
                  label="Integrated Healthcare Photographs"
                  photos={healthcare.photos || []}
                  onChange={(photos) => updateHealthcare({ photos })}
                  folder="HelpingHearts/CMS/Programs/Healthcare"
                />
              </div>
            )}

            {/* Tab 3: Diet & Sanitation */}
            {verticalTab === 'diet' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={cmsLabelCls}>Step Prefix</label>
                    <input
                      type="text"
                      value={diet.stepLabel || ''}
                      onChange={(e) =>
                        updateDiet({ stepLabel: e.target.value })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                  <div>
                    <label className={cmsLabelCls}>Tab Label</label>
                    <input
                      type="text"
                      value={diet.tabLabel || ''}
                      onChange={(e) =>
                        updateDiet({
                          tabLabel: e.target.value,
                          title: e.target.value,
                        })
                      }
                      className={cmsInputCls}
                    />
                  </div>
                  <div>
                    <label className={cmsLabelCls}>Headline</label>
                    <input
                      type="text"
                      value={diet.headline || ''}
                      onChange={(e) => updateDiet({ headline: e.target.value })}
                      className={cmsInputCls}
                    />
                  </div>
                </div>

                <ParagraphListEditor
                  label="Programme Paragraphs"
                  items={diet.paragraphs || []}
                  onChange={(paragraphs) => updateDiet({ paragraphs })}
                />

                <div>
                  <label className={cmsLabelCls}>Motto Quote</label>
                  <input
                    type="text"
                    value={diet.quote || ''}
                    onChange={(e) => updateDiet({ quote: e.target.value })}
                    className={cmsInputCls}
                  />
                </div>

                <PhotoSlotsEditor
                  label="Diet & Sanitation Photographs"
                  photos={diet.photos || []}
                  onChange={(photos) => updateDiet({ photos })}
                  folder="HelpingHearts/CMS/Programs/DietSanitation"
                />
              </div>
            )}
          </CmsSectionCard>

          {/* Welfare of Homeless People & Care Pathways Section Headers */}
          <CmsSectionCard
            title="Homeless & Needy Welfare Section Headers"
            description="Headings wrapping the Care Pathways 2x2 grid and Public Healthcare Access cards on /programs."
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className={cmsLabelCls}>Homeless Programme Eyebrow</label>
                <input
                  type="text"
                  value={homeless.eyebrow || ''}
                  onChange={(e) => updateHomeless({ eyebrow: e.target.value })}
                  className={cmsInputCls}
                />
              </div>
              <div>
                <label className={cmsLabelCls}>Homeless Programme Title</label>
                <input
                  type="text"
                  value={homeless.title || ''}
                  onChange={(e) => updateHomeless({ title: e.target.value })}
                  className={cmsInputCls}
                />
              </div>
              <div className="md:col-span-2">
                <label className={cmsLabelCls}>Homeless Programme Intro</label>
                <textarea
                  rows={3}
                  value={homeless.description || ''}
                  onChange={(e) =>
                    updateHomeless({ description: e.target.value })
                  }
                  className={cmsInputCls}
                />
              </div>
              <div>
                <label className={cmsLabelCls}>Care Pathways Grid Heading</label>
                <input
                  type="text"
                  value={homeless.pathwaysHeading || ''}
                  onChange={(e) =>
                    updateHomeless({ pathwaysHeading: e.target.value })
                  }
                  placeholder="How We Deliver"
                  className={cmsInputCls}
                />
              </div>
              <div>
                <label className={cmsLabelCls}>Care Pathways Grid Subtitle</label>
                <input
                  type="text"
                  value={homeless.pathwaysSubtitle || ''}
                  onChange={(e) =>
                    updateHomeless({ pathwaysSubtitle: e.target.value })
                  }
                  className={cmsInputCls}
                />
              </div>

              <div className="md:col-span-2 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={cmsLabelCls}>Needy Programme Eyebrow</label>
                  <input
                    type="text"
                    value={needy.eyebrow || ''}
                    onChange={(e) => updateNeedy({ eyebrow: e.target.value })}
                    className={cmsInputCls}
                  />
                </div>
                <div>
                  <label className={cmsLabelCls}>Needy Programme Title</label>
                  <input
                    type="text"
                    value={needy.title || ''}
                    onChange={(e) => updateNeedy({ title: e.target.value })}
                    className={cmsInputCls}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={cmsLabelCls}>Needy Programme Intro</label>
                  <textarea
                    rows={2}
                    value={needy.description || ''}
                    onChange={(e) =>
                      updateNeedy({ description: e.target.value })
                    }
                    className={cmsInputCls}
                  />
                </div>
              </div>
            </div>
          </CmsSectionCard>

          <CustomSectionsEditor
            sections={data.customSections}
            onChange={(customSections) => update({ customSections })}
            folder="HelpingHearts/CMS/Programs"
            pageLabel="the Our Programs page"
          />

          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={onSave}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition shadow-sm disabled:opacity-60"
            >
              {saving ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin"></i>
                  Saving Our Programs Page…
                </>
              ) : (
                <>
                  <i className="fa-solid fa-floppy-disk"></i>
                  Save Our Programs Page
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
