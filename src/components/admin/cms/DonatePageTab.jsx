"use client";

import CmsSectionCard, { cmsInputCls, cmsLabelCls } from './CmsSectionCard';
import CustomSectionsEditor from './CustomSectionsEditor';

export default function DonatePageTab({
  data,
  globalData,
  onChange,
  onChangeGlobal,
  onSave,
  saving,
}) {
  const header = data.header || {};
  const readyCard = data.readyCard || {};
  const closingCta = data.closingCta || {};
  const steps = Array.isArray(data.steps) ? data.steps : [];
  const allocations = Array.isArray(globalData?.donation?.allocations)
    ? globalData.donation.allocations
    : [];

  const update = (patch) => onChange({ ...data, ...patch });
  const updateHeader = (patch) => update({ header: { ...header, ...patch } });
  const updateReady = (patch) =>
    update({ readyCard: { ...readyCard, ...patch } });
  const updateClosing = (patch) =>
    update({ closingCta: { ...closingCta, ...patch } });

  const updateAllocations = (nextAllocations) => {
    onChangeGlobal({
      ...globalData,
      donation: {
        ...(globalData.donation || {}),
        allocations: nextAllocations,
      },
    });
  };

  const updateStep = (idx, field, val) => {
    const next = steps.map((s, i) => (i === idx ? { ...s, [field]: val } : s));
    update({ steps: next });
  };

  const addStep = () => {
    const num = String(steps.length + 1).padStart(2, '0');
    update({
      steps: [
        ...steps,
        { id: `dstep-${Date.now()}`, number: num, title: '', description: '' },
      ],
    });
  };

  return (
    <div className="space-y-6">
      <CmsSectionCard
        title="Donate Page Header & Ready Card (/donate)"
        description="Top banner and primary donation introduction box."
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
              onChange={(e) => updateHeader({ description: e.target.value })}
              className={cmsInputCls}
            />
          </div>

          <div className="md:col-span-2 pt-4 border-t border-slate-100 grid grid-cols-1 gap-4">
            <div>
              <label className={cmsLabelCls}>Ready Box Heading</label>
              <input
                type="text"
                value={readyCard.title || ''}
                onChange={(e) => updateReady({ title: e.target.value })}
                className={cmsInputCls}
              />
            </div>
            <div>
              <label className={cmsLabelCls}>Ready Box Description</label>
              <textarea
                rows={2}
                value={readyCard.description || ''}
                onChange={(e) => updateReady({ description: e.target.value })}
                className={cmsInputCls}
              />
            </div>
            <div>
              <label className={cmsLabelCls}>Security Note Below Button</label>
              <input
                type="text"
                value={readyCard.securityNote || ''}
                onChange={(e) => updateReady({ securityNote: e.target.value })}
                className={cmsInputCls}
              />
            </div>
          </div>
        </div>
      </CmsSectionCard>

      {/* Where Your Money Goes Cards */}
      <CmsSectionCard
        title="Where Your Money Goes"
        description="Allocation focus cards explaining how contributions fund street rescues, shelters, and healthcare."
        actions={
          <button
            type="button"
            onClick={() =>
              updateAllocations([
                ...allocations,
                {
                  id: `alloc-${Date.now()}`,
                  icon: 'fa-solid fa-hand-holding-heart',
                  label: 'New Focus Area',
                  description: '',
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <i className="fa-solid fa-plus text-blue-600"></i>
            Add Allocation Card
          </button>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          <div>
            <label className={cmsLabelCls}>Section Heading</label>
            <input
              type="text"
              value={data.allocationsTitle || ''}
              onChange={(e) => update({ allocationsTitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Section Subtitle</label>
            <input
              type="text"
              value={data.allocationsSubtitle || ''}
              onChange={(e) =>
                update({ allocationsSubtitle: e.target.value })
              }
              className={cmsInputCls}
            />
          </div>
        </div>

        <div className="space-y-3">
          {allocations.map((item, idx) => (
            <div
              key={item.id || idx}
              className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-5">
                  <input
                    type="text"
                    value={item.label || ''}
                    onChange={(e) =>
                      updateAllocations(
                        allocations.map((a, i) =>
                          i === idx ? { ...a, label: e.target.value } : a
                        )
                      )
                    }
                    placeholder="Card title"
                    className={cmsInputCls}
                  />
                </div>
                <div className="md:col-span-6">
                  <input
                    type="text"
                    value={item.icon || ''}
                    onChange={(e) =>
                      updateAllocations(
                        allocations.map((a, i) =>
                          i === idx ? { ...a, icon: e.target.value } : a
                        )
                      )
                    }
                    placeholder="FontAwesome icon class"
                    className={cmsInputCls}
                  />
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      updateAllocations(allocations.filter((_, i) => i !== idx))
                    }
                    className="w-8 h-9 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-red-600"
                  >
                    <i className="fa-solid fa-trash-can text-xs"></i>
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                value={item.description || ''}
                onChange={(e) =>
                  updateAllocations(
                    allocations.map((a, i) =>
                      i === idx ? { ...a, description: e.target.value } : a
                    )
                  )
                }
                placeholder="Allocation description"
                className={cmsInputCls}
              />
            </div>
          ))}
        </div>
      </CmsSectionCard>

      {/* How Donating Works */}
      <CmsSectionCard
        title="How Donating Works & Safety Notice"
        description="Step-by-step instructions and closing call-to-action banner."
        actions={
          <button
            type="button"
            onClick={addStep}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <i className="fa-solid fa-plus text-blue-600"></i>
            Add Step
          </button>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          <div>
            <label className={cmsLabelCls}>How It Works Heading</label>
            <input
              type="text"
              value={data.howItWorksTitle || ''}
              onChange={(e) => update({ howItWorksTitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Safety Box Heading</label>
            <input
              type="text"
              value={data.safetyHeading || ''}
              onChange={(e) => update({ safetyHeading: e.target.value })}
              className={cmsInputCls}
            />
          </div>
        </div>

        <div className="space-y-3 mb-6">
          {steps.map((step, idx) => (
            <div
              key={step.id || idx}
              className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2.5"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-2">
                  <input
                    type="text"
                    value={step.number || ''}
                    onChange={(e) => updateStep(idx, 'number', e.target.value)}
                    placeholder="01"
                    className={`${cmsInputCls} tabular-nums font-bold`}
                  />
                </div>
                <div className="md:col-span-9">
                  <input
                    type="text"
                    value={step.title || ''}
                    onChange={(e) => updateStep(idx, 'title', e.target.value)}
                    placeholder="Step heading"
                    className={cmsInputCls}
                  />
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      update({ steps: steps.filter((_, i) => i !== idx) })
                    }
                    className="w-8 h-9 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-red-600"
                  >
                    <i className="fa-solid fa-trash-can text-xs"></i>
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                value={step.description || ''}
                onChange={(e) =>
                  updateStep(idx, 'description', e.target.value)
                }
                placeholder="Step instructions"
                className={cmsInputCls}
              />
            </div>
          ))}
        </div>

        <div className="pt-5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={cmsLabelCls}>Closing CTA Prefix</label>
            <input
              type="text"
              value={closingCta.titlePrefix || ''}
              onChange={(e) => updateClosing({ titlePrefix: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Closing CTA Highlight</label>
            <input
              type="text"
              value={closingCta.titleHighlight || ''}
              onChange={(e) =>
                updateClosing({ titleHighlight: e.target.value })
              }
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={cmsLabelCls}>Closing CTA Copy</label>
            <textarea
              rows={2}
              value={closingCta.description || ''}
              onChange={(e) => updateClosing({ description: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Primary Button Label</label>
            <input
              type="text"
              value={closingCta.primaryLabel || ''}
              onChange={(e) => updateClosing({ primaryLabel: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Secondary Button Label</label>
            <input
              type="text"
              value={closingCta.secondaryLabel || ''}
              onChange={(e) =>
                updateClosing({ secondaryLabel: e.target.value })
              }
              className={cmsInputCls}
            />
          </div>
        </div>
      </CmsSectionCard>

      <CustomSectionsEditor
        sections={data.customSections}
        onChange={(customSections) => update({ customSections })}
        folder="HelpingHearts/CMS/Donate"
        pageLabel="the Donate page"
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
              Saving Donate Page…
            </>
          ) : (
            <>
              <i className="fa-solid fa-floppy-disk"></i>
              Save Donate Page
            </>
          )}
        </button>
      </div>
    </div>
  );
}
