"use client";

import CmsSectionCard, { cmsInputCls, cmsLabelCls } from './CmsSectionCard';
import CustomSectionsEditor from './CustomSectionsEditor';

export default function JoinUsPageTab({ data, onChange, onSave, saving }) {
  const header = data.header || {};
  const reasons = Array.isArray(data.reasons) ? data.reasons : [];
  const steps = Array.isArray(data.steps) ? data.steps : [];
  const points = Array.isArray(data.goodToKnowPoints)
    ? data.goodToKnowPoints
    : [];

  const update = (patch) => onChange({ ...data, ...patch });

  return (
    <div className="space-y-6">
      <CmsSectionCard
        title="Join Us Page Header (/join-us)"
        description="Top header banner and volunteer callout on /join-us."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>Page Eyebrow</label>
            <input
              type="text"
              value={header.eyebrow || ''}
              onChange={(e) =>
                update({ header: { ...header, eyebrow: e.target.value } })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Page Title</label>
            <input
              type="text"
              value={header.title || ''}
              onChange={(e) =>
                update({ header: { ...header, title: e.target.value } })
              }
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={cmsLabelCls}>Header Subtitle</label>
            <textarea
              rows={2}
              value={header.description || ''}
              onChange={(e) =>
                update({ header: { ...header, description: e.target.value } })
              }
              className={cmsInputCls}
            />
          </div>
        </div>
      </CmsSectionCard>

      {/* Why Volunteer Cards */}
      <CmsSectionCard
        title="Why Volunteer Feature Cards"
        description="Top highlight cards displayed above How It Works on /join-us."
        actions={
          <button
            type="button"
            onClick={() =>
              update({
                reasons: [
                  ...reasons,
                  {
                    id: `reason-${Date.now()}`,
                    icon: 'fa-solid fa-heart',
                    title: 'New Reason',
                    description: '',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <i className="fa-solid fa-plus text-blue-600"></i>
            Add Card
          </button>
        }
      >
        <div className="space-y-3">
          {reasons.map((item, idx) => (
            <div
              key={item.id || idx}
              className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2.5"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-5">
                  <input
                    type="text"
                    value={item.title || ''}
                    onChange={(e) =>
                      update({
                        reasons: reasons.map((r, i) =>
                          i === idx ? { ...r, title: e.target.value } : r
                        ),
                      })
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
                      update({
                        reasons: reasons.map((r, i) =>
                          i === idx ? { ...r, icon: e.target.value } : r
                        ),
                      })
                    }
                    placeholder="FontAwesome icon"
                    className={cmsInputCls}
                  />
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      update({
                        reasons: reasons.filter((_, i) => i !== idx),
                      })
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
                  update({
                    reasons: reasons.map((r, i) =>
                      i === idx ? { ...r, description: e.target.value } : r
                    ),
                  })
                }
                placeholder="Description"
                className={cmsInputCls}
              />
            </div>
          ))}
        </div>
      </CmsSectionCard>

      {/* Onboarding Steps */}
      <CmsSectionCard
        title="How Volunteering Works & Sign-Up Sidebar"
        description="Edit onboarding steps, form titles, and safeguarding checklist."
        actions={
          <button
            type="button"
            onClick={() =>
              update({
                steps: [
                  ...steps,
                  {
                    id: `jstep-${Date.now()}`,
                    number: String(steps.length + 1).padStart(2, '0'),
                    title: '',
                    description: '',
                  },
                ],
              })
            }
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
            <label className={cmsLabelCls}>How It Works Subtitle</label>
            <input
              type="text"
              value={data.howItWorksSubtitle || ''}
              onChange={(e) => update({ howItWorksSubtitle: e.target.value })}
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
                    onChange={(e) =>
                      update({
                        steps: steps.map((s, i) =>
                          i === idx ? { ...s, number: e.target.value } : s
                        ),
                      })
                    }
                    className={`${cmsInputCls} tabular-nums font-bold`}
                  />
                </div>
                <div className="md:col-span-9">
                  <input
                    type="text"
                    value={step.title || ''}
                    onChange={(e) =>
                      update({
                        steps: steps.map((s, i) =>
                          i === idx ? { ...s, title: e.target.value } : s
                        ),
                      })
                    }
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
                  update({
                    steps: steps.map((s, i) =>
                      i === idx ? { ...s, description: e.target.value } : s
                    ),
                  })
                }
                className={cmsInputCls}
              />
            </div>
          ))}
        </div>

        <div className="pt-5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={cmsLabelCls}>Form Heading</label>
            <input
              type="text"
              value={data.formHeading || ''}
              onChange={(e) => update({ formHeading: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Good-to-Know Heading</label>
            <input
              type="text"
              value={data.goodToKnowTitle || ''}
              onChange={(e) => update({ goodToKnowTitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={cmsLabelCls}>Form Subtitle</label>
            <textarea
              rows={2}
              value={data.formSubtitle || ''}
              onChange={(e) => update({ formSubtitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2 space-y-2">
            <div className="flex items-center justify-between">
              <label className={cmsLabelCls}>Safeguarding Checklist Points</label>
              <button
                type="button"
                onClick={() =>
                  update({ goodToKnowPoints: [...points, ''] })
                }
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                + Add Point
              </button>
            </div>
            {points.map((pt, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  value={pt || ''}
                  onChange={(e) =>
                    update({
                      goodToKnowPoints: points.map((p, i) =>
                        i === idx ? e.target.value : p
                      ),
                    })
                  }
                  className={cmsInputCls}
                />
                <button
                  type="button"
                  onClick={() =>
                    update({
                      goodToKnowPoints: points.filter((_, i) => i !== idx),
                    })
                  }
                  className="w-9 h-10 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-600"
                >
                  <i className="fa-solid fa-trash-can text-xs"></i>
                </button>
              </div>
            ))}
          </div>

          <div>
            <label className={cmsLabelCls}>Talk First Box Title</label>
            <input
              type="text"
              value={data.talkBoxTitle || ''}
              onChange={(e) => update({ talkBoxTitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Give Instead Box Title</label>
            <input
              type="text"
              value={data.giveBoxTitle || ''}
              onChange={(e) => update({ giveBoxTitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Talk First Box Description</label>
            <textarea
              rows={2}
              value={data.talkBoxDescription || ''}
              onChange={(e) => update({ talkBoxDescription: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Give Instead Box Description</label>
            <textarea
              rows={2}
              value={data.giveBoxDescription || ''}
              onChange={(e) => update({ giveBoxDescription: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Give Instead CTA Label</label>
            <input
              type="text"
              value={data.giveBoxCtaLabel || ''}
              onChange={(e) => update({ giveBoxCtaLabel: e.target.value })}
              className={cmsInputCls}
            />
          </div>
        </div>
      </CmsSectionCard>

      <CustomSectionsEditor
        sections={data.customSections}
        onChange={(customSections) => update({ customSections })}
        folder="HelpingHearts/CMS/JoinUs"
        pageLabel="the Join Us page"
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
              Saving Join Us Page…
            </>
          ) : (
            <>
              <i className="fa-solid fa-floppy-disk"></i>
              Save Join Us Page
            </>
          )}
        </button>
      </div>
    </div>
  );
}
