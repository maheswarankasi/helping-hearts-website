"use client";

import CmsSectionCard, { cmsInputCls, cmsLabelCls } from './CmsSectionCard';
import CmsImageUploader from './CmsImageUploader';
import RichTextEditor from '@/components/admin/RichTextEditor';
import { EMPTY_DOC } from '@/lib/richText';

const LAYOUT_OPTIONS = [
  { value: 'text', label: 'Text-Only Editorial Block' },
  { value: 'image-left', label: 'Image Left + Content Right' },
  { value: 'image-right', label: 'Content Left + Image Right' },
  { value: 'banner', label: 'Full-Width Banner CTA' },
];

export default function CustomSectionsEditor({
  sections = [],
  onChange,
  folder = 'HelpingHearts/CMS/Custom',
  pageLabel = 'this page',
}) {
  const list = Array.isArray(sections) ? sections : [];

  const updateSection = (idx, patch) => {
    const next = list.map((sec, i) => (i === idx ? { ...sec, ...patch } : sec));
    onChange(next);
  };

  const addSection = () => {
    onChange([
      ...list,
      {
        id: `sec-${Date.now()}`,
        layout: 'text',
        tone: 'blue',
        visible: true,
        eyebrow: '',
        title: '',
        body: EMPTY_DOC,
        image: '',
        imageAlt: '',
        ctaLabel: '',
        ctaHref: '',
      },
    ]);
  };

  const moveSection = (idx, direction) => {
    const target = idx + direction;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  const removeSection = (idx) => {
    onChange(list.filter((_, i) => i !== idx));
  };

  return (
    <CmsSectionCard
      title="Custom Page Sections (Dynamic Builder)"
      description={`Add, reorder, show/hide, or delete custom content blocks rendered on ${pageLabel}.`}
      actions={
        <button
          type="button"
          onClick={addSection}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition shadow-2xs"
        >
          <i className="fa-solid fa-plus"></i>
          Add Custom Section
        </button>
      }
    >
      {list.length === 0 ? (
        <div className="text-center py-8 px-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/50">
          <i className="fa-solid fa-layer-group text-2xl text-slate-300 mb-2 block"></i>
          <p className="text-sm font-medium text-slate-600">
            No custom sections added to {pageLabel} yet.
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Click &ldquo;Add Custom Section&rdquo; above to insert a text block, image split, or banner CTA.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {list.map((sec, idx) => {
            const layout = sec.layout || 'text';
            return (
              <div
                key={sec.id || idx}
                className="p-5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-4"
              >
                {/* Section Controls Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center justify-center tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="text-sm font-bold text-slate-800">
                      {sec.title?.trim() || `Custom Section ${idx + 1}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer select-none mr-1">
                      <input
                        type="checkbox"
                        checked={sec.visible !== false}
                        onChange={(e) =>
                          updateSection(idx, { visible: e.target.checked })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      Visible
                    </label>

                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, -1)}
                      title="Move section up"
                      className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-blue-600 disabled:opacity-40"
                    >
                      <i className="fa-solid fa-arrow-up text-xs"></i>
                    </button>
                    <button
                      type="button"
                      disabled={idx === list.length - 1}
                      onClick={() => moveSection(idx, 1)}
                      title="Move section down"
                      className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-blue-600 disabled:opacity-40"
                    >
                      <i className="fa-solid fa-arrow-down text-xs"></i>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSection(idx)}
                      title="Delete section"
                      className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border border-red-200 bg-white text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <i className="fa-solid fa-trash-can"></i>
                      Delete
                    </button>
                  </div>
                </div>

                {/* Layout, Tone, Eyebrow, Heading */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={cmsLabelCls}>Layout Style</label>
                    <select
                      value={layout}
                      onChange={(e) =>
                        updateSection(idx, { layout: e.target.value })
                      }
                      className={cmsInputCls}
                    >
                      {LAYOUT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {layout === 'banner' ? (
                    <div>
                      <label className={cmsLabelCls}>Banner Color Tone</label>
                      <select
                        value={sec.tone || 'blue'}
                        onChange={(e) =>
                          updateSection(idx, { tone: e.target.value })
                        }
                        className={cmsInputCls}
                      >
                        <option value="blue">Brand Navy Blue</option>
                        <option value="red">Brand Crimson Red</option>
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className={cmsLabelCls}>Eyebrow Label (Optional)</label>
                      <input
                        type="text"
                        value={sec.eyebrow || ''}
                        onChange={(e) =>
                          updateSection(idx, { eyebrow: e.target.value })
                        }
                        placeholder="e.g. Community Highlight"
                        className={cmsInputCls}
                      />
                    </div>
                  )}

                  {layout === 'banner' && (
                    <div>
                      <label className={cmsLabelCls}>Eyebrow Label (Optional)</label>
                      <input
                        type="text"
                        value={sec.eyebrow || ''}
                        onChange={(e) =>
                          updateSection(idx, { eyebrow: e.target.value })
                        }
                        placeholder="e.g. Special Appeal"
                        className={cmsInputCls}
                      />
                    </div>
                  )}

                  <div className={layout === 'banner' ? '' : 'md:col-span-2'}>
                    <label className={cmsLabelCls}>Section Heading</label>
                    <input
                      type="text"
                      value={sec.title || ''}
                      onChange={(e) =>
                        updateSection(idx, { title: e.target.value })
                      }
                      placeholder="Clear heading for this section"
                      className={cmsInputCls}
                    />
                  </div>
                </div>

                {/* Rich Text Body */}
                <div>
                  <label className={cmsLabelCls}>Section Body Content</label>
                  <RichTextEditor
                    value={sec.body || EMPTY_DOC}
                    onChange={(doc) => updateSection(idx, { body: doc })}
                    minHeight="9rem"
                    placeholder="Write rich formatted paragraphs, bullet lists, or links..."
                  />
                </div>

                {/* Optional Image Uploader */}
                <div className="pt-2 border-t border-slate-200/80 grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                  <CmsImageUploader
                    label="Section Image (Optional — required for Image Left / Right splits)"
                    value={sec.image || ''}
                    onChange={(url) => updateSection(idx, { image: url })}
                    folder={folder}
                  />
                  <div>
                    <label className={cmsLabelCls}>Image Alt Description (Optional)</label>
                    <input
                      type="text"
                      value={sec.imageAlt || ''}
                      onChange={(e) =>
                        updateSection(idx, { imageAlt: e.target.value })
                      }
                      placeholder="Describe the image for accessibility"
                      className={cmsInputCls}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                      <div>
                        <label className={cmsLabelCls}>Button Label (Optional)</label>
                        <input
                          type="text"
                          value={sec.ctaLabel || ''}
                          onChange={(e) =>
                            updateSection(idx, { ctaLabel: e.target.value })
                          }
                          placeholder="e.g. Learn More"
                          className={cmsInputCls}
                        />
                      </div>
                      <div>
                        <label className={cmsLabelCls}>Button Link (Optional)</label>
                        <input
                          type="text"
                          value={sec.ctaHref || ''}
                          onChange={(e) =>
                            updateSection(idx, { ctaHref: e.target.value })
                          }
                          placeholder="/donate or https://..."
                          className={cmsInputCls}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </CmsSectionCard>
  );
}
