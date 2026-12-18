"use client";

import CmsSectionCard, { cmsInputCls, cmsLabelCls } from './CmsSectionCard';
import CmsImageUploader from './CmsImageUploader';
import CustomSectionsEditor from './CustomSectionsEditor';
import RichTextEditor from '@/components/admin/RichTextEditor';

export default function StoryTab({ data, onChange, onSave, saving }) {
  const header = data.header || {};
  const history = data.history || {};
  const mission = data.mission || {};
  const vision = data.vision || {};
  const motto = data.motto || {};
  const leadership = data.leadership || { founder: {}, trustees: [] };
  const trustees = Array.isArray(leadership.trustees) ? leadership.trustees : [];
  const values = Array.isArray(data.values) ? data.values : [];

  const update = (patch) => onChange({ ...data, ...patch });

  const updateTrustee = (idx, field, val) => {
    const next = trustees.map((t, i) =>
      i === idx ? { ...t, [field]: val } : t
    );
    update({ leadership: { ...leadership, trustees: next } });
  };

  const addTrustee = () => {
    update({
      leadership: {
        ...leadership,
        trustees: [
          ...trustees,
          { id: `trustee-${Date.now()}`, name: '', role: 'Trustee', photo: '' },
        ],
      },
    });
  };

  const removeTrustee = (idx) => {
    update({
      leadership: {
        ...leadership,
        trustees: trustees.filter((_, i) => i !== idx),
      },
    });
  };

  const updateValue = (idx, field, val) => {
    const next = values.map((v, i) => (i === idx ? { ...v, [field]: val } : v));
    update({ values: next });
  };

  const addValue = () => {
    update({
      values: [
        ...values,
        {
          id: `val-${Date.now()}`,
          icon: 'fa-solid fa-heart',
          title: 'New Core Value',
          description: '',
        },
      ],
    });
  };

  const removeValue = (idx) => {
    update({ values: values.filter((_, i) => i !== idx) });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <CmsSectionCard
        title="Page Header"
        description="Hero banner copy displayed at the top of /our-story."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>Eyebrow</label>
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
            <label className={cmsLabelCls}>Subtitle Description</label>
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

      {/* Founding History */}
      <CmsSectionCard
        title="How It Began (History & Photo)"
        description="Founding narrative with rich text formatting and featured photograph."
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
          <div>
            <label className={cmsLabelCls}>Eyebrow</label>
            <input
              type="text"
              value={history.eyebrow || ''}
              onChange={(e) =>
                update({ history: { ...history, eyebrow: e.target.value } })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Heading Prefix</label>
            <input
              type="text"
              value={history.titlePrefix || ''}
              onChange={(e) =>
                update({ history: { ...history, titlePrefix: e.target.value } })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Highlighted Phrase</label>
            <input
              type="text"
              value={history.titleHighlight || ''}
              onChange={(e) =>
                update({
                  history: { ...history, titleHighlight: e.target.value },
                })
              }
              className={cmsInputCls}
            />
          </div>
        </div>

        <div className="mb-5">
          <label className={cmsLabelCls}>History Narrative</label>
          <RichTextEditor
            value={history.body}
            onChange={(doc) => update({ history: { ...history, body: doc } })}
            minHeight="12rem"
            placeholder="Write the founding story of Helping Hearts..."
          />
        </div>

        <CmsImageUploader
          label="Story Feature Photograph"
          value={history.image || ''}
          onChange={(url) => update({ history: { ...history, image: url } })}
          folder="HelpingHearts/CMS/Story"
        />
      </CmsSectionCard>

      {/* Mission, Vision & Motto */}
      <CmsSectionCard
        title="Mission, Vision & Motto"
        description="Core organizational statements featured on the Our Story page."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>Mission Title</label>
            <input
              type="text"
              value={mission.title || ''}
              onChange={(e) =>
                update({ mission: { ...mission, title: e.target.value } })
              }
              className={cmsInputCls}
            />
            <label className={`${cmsLabelCls} mt-3`}>Mission Statement</label>
            <textarea
              rows={3}
              value={mission.text || ''}
              onChange={(e) =>
                update({ mission: { ...mission, text: e.target.value } })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Vision Title</label>
            <input
              type="text"
              value={vision.title || ''}
              onChange={(e) =>
                update({ vision: { ...vision, title: e.target.value } })
              }
              className={cmsInputCls}
            />
            <label className={`${cmsLabelCls} mt-3`}>Vision Statement</label>
            <textarea
              rows={3}
              value={vision.text || ''}
              onChange={(e) =>
                update({ vision: { ...vision, text: e.target.value } })
              }
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={cmsLabelCls}>Motto Banner Eyebrow</label>
              <input
                type="text"
                value={motto.eyebrow || ''}
                onChange={(e) =>
                  update({ motto: { ...motto, eyebrow: e.target.value } })
                }
                className={cmsInputCls}
              />
            </div>
            <div>
              <label className={cmsLabelCls}>Motto Tagline</label>
              <input
                type="text"
                value={motto.tagline || ''}
                onChange={(e) =>
                  update({ motto: { ...motto, tagline: e.target.value } })
                }
                className={cmsInputCls}
              />
            </div>
            <div className="md:col-span-2">
              <label className={cmsLabelCls}>Motto Full Text</label>
              <textarea
                rows={3}
                value={motto.text || ''}
                onChange={(e) =>
                  update({ motto: { ...motto, text: e.target.value } })
                }
                className={cmsInputCls}
              />
            </div>
          </div>
        </div>
      </CmsSectionCard>

      {/* Leadership / Team */}
      <CmsSectionCard
        title="Leadership & Trustees"
        description="Manage the Founder and Trustees directory on /our-story."
        actions={
          <button
            type="button"
            onClick={addTrustee}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <i className="fa-solid fa-plus text-blue-600"></i>
            Add Team Member
          </button>
        }
      >
        <div className="space-y-5">
          <div>
            <label className={cmsLabelCls}>Section Heading</label>
            <input
              type="text"
              value={data.leadershipTitle || ''}
              onChange={(e) => update({ leadershipTitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>

          <div className="p-4 rounded-lg border border-blue-100 bg-blue-50/40 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-800">
              Founder
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={cmsLabelCls}>Full Name</label>
                <input
                  type="text"
                  value={leadership.founder?.name || ''}
                  onChange={(e) =>
                    update({
                      leadership: {
                        ...leadership,
                        founder: {
                          ...(leadership.founder || {}),
                          name: e.target.value,
                        },
                      },
                    })
                  }
                  className={cmsInputCls}
                />
              </div>
              <div>
                <label className={cmsLabelCls}>Role</label>
                <input
                  type="text"
                  value={leadership.founder?.role || ''}
                  onChange={(e) =>
                    update({
                      leadership: {
                        ...leadership,
                        founder: {
                          ...(leadership.founder || {}),
                          role: e.target.value,
                        },
                      },
                    })
                  }
                  className={cmsInputCls}
                />
              </div>
            </div>
            <CmsImageUploader
              label="Founder Photo (Optional)"
              value={leadership.founder?.photo || ''}
              onChange={(url) =>
                update({
                  leadership: {
                    ...leadership,
                    founder: { ...(leadership.founder || {}), photo: url },
                  },
                })
              }
              folder="HelpingHearts/CMS/Team"
              aspectClass="h-20 w-20"
            />
          </div>

          <div className="space-y-3">
            {trustees.map((person, idx) => (
              <div
                key={person.id || idx}
                className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <div className="md:col-span-5">
                    <label className={cmsLabelCls}>Name</label>
                    <input
                      type="text"
                      value={person.name || ''}
                      onChange={(e) =>
                        updateTrustee(idx, 'name', e.target.value)
                      }
                      className={cmsInputCls}
                    />
                  </div>
                  <div className="md:col-span-6">
                    <label className={cmsLabelCls}>Role / Title</label>
                    <input
                      type="text"
                      value={person.role || ''}
                      onChange={(e) =>
                        updateTrustee(idx, 'role', e.target.value)
                      }
                      className={cmsInputCls}
                    />
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeTrustee(idx)}
                      className="w-9 h-10 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-600"
                    >
                      <i className="fa-solid fa-trash-can text-xs"></i>
                    </button>
                  </div>
                </div>
                <CmsImageUploader
                  label="Member Photo (Optional)"
                  value={person.photo || ''}
                  onChange={(url) => updateTrustee(idx, 'photo', url)}
                  folder="HelpingHearts/CMS/Team"
                  aspectClass="h-16 w-16"
                />
              </div>
            ))}
          </div>
        </div>
      </CmsSectionCard>

      {/* Core Values */}
      <CmsSectionCard
        title="What We Stand For (Core Values)"
        description="Values cards displayed at the bottom of /our-story."
        actions={
          <button
            type="button"
            onClick={addValue}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <i className="fa-solid fa-plus text-blue-600"></i>
            Add Value
          </button>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          <div>
            <label className={cmsLabelCls}>Work Breakdown Title</label>
            <input
              type="text"
              value={data.workSectionTitle || ''}
              onChange={(e) => update({ workSectionTitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Values Section Heading</label>
            <input
              type="text"
              value={data.valuesTitle || ''}
              onChange={(e) => update({ valuesTitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Bottom CTA Label</label>
            <input
              type="text"
              value={data.ctaLabel || ''}
              onChange={(e) => update({ ctaLabel: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Bottom CTA Link</label>
            <input
              type="text"
              value={data.ctaHref || ''}
              onChange={(e) => update({ ctaHref: e.target.value })}
              className={cmsInputCls}
            />
          </div>
        </div>

        <div className="space-y-4">
          {values.map((val, idx) => (
            <div
              key={val.id || idx}
              className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-6">
                  <input
                    type="text"
                    value={val.title || ''}
                    onChange={(e) => updateValue(idx, 'title', e.target.value)}
                    placeholder="Value title"
                    className={cmsInputCls}
                  />
                </div>
                <div className="md:col-span-5">
                  <input
                    type="text"
                    value={val.icon || ''}
                    onChange={(e) => updateValue(idx, 'icon', e.target.value)}
                    placeholder="FontAwesome icon class"
                    className={cmsInputCls}
                  />
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeValue(idx)}
                    className="w-9 h-10 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-600"
                  >
                    <i className="fa-solid fa-trash-can text-xs"></i>
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                value={val.description || ''}
                onChange={(e) =>
                  updateValue(idx, 'description', e.target.value)
                }
                placeholder="Value description"
                className={cmsInputCls}
              />
            </div>
          ))}
        </div>
      </CmsSectionCard>

      <CustomSectionsEditor
        sections={data.customSections}
        onChange={(customSections) => update({ customSections })}
        folder="HelpingHearts/CMS/Story"
        pageLabel="the Our Story page"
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
              Saving Our Story…
            </>
          ) : (
            <>
              <i className="fa-solid fa-floppy-disk"></i>
              Save Our Story
            </>
          )}
        </button>
      </div>
    </div>
  );
}
