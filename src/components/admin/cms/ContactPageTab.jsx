"use client";

import CmsSectionCard, { cmsInputCls, cmsLabelCls } from './CmsSectionCard';
import CustomSectionsEditor from './CustomSectionsEditor';

export default function ContactPageTab({ data, onChange, onSave, saving }) {
  const header = data.header || {};
  const talkBox = data.talkBox || {};
  const socialBox = data.socialBox || {};

  const update = (patch) => onChange({ ...data, ...patch });

  return (
    <div className="space-y-6">
      <CmsSectionCard
        title="Contact Page Copy (/contact)"
        description="Customize the header, form intro, and side callout boxes on /contact. (Shared phone, email, and office address live under Global Settings.)"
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
            <label className={cmsLabelCls}>Page Subtitle</label>
            <textarea
              rows={2}
              value={header.description || ''}
              onChange={(e) =>
                update({ header: { ...header, description: e.target.value } })
              }
              className={cmsInputCls}
            />
          </div>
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
            <label className={cmsLabelCls}>Form Subheading</label>
            <input
              type="text"
              value={data.formSubheading || ''}
              onChange={(e) => update({ formSubheading: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Direct Call Box Heading</label>
            <input
              type="text"
              value={talkBox.heading || ''}
              onChange={(e) =>
                update({ talkBox: { ...talkBox, heading: e.target.value } })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Social Box Heading</label>
            <input
              type="text"
              value={socialBox.heading || ''}
              onChange={(e) =>
                update({
                  socialBox: { ...socialBox, heading: e.target.value },
                })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Direct Call Box Copy</label>
            <textarea
              rows={2}
              value={talkBox.description || ''}
              onChange={(e) =>
                update({
                  talkBox: { ...talkBox, description: e.target.value },
                })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Social Box Copy</label>
            <textarea
              rows={2}
              value={socialBox.description || ''}
              onChange={(e) =>
                update({
                  socialBox: { ...socialBox, description: e.target.value },
                })
              }
              className={cmsInputCls}
            />
          </div>
        </div>
      </CmsSectionCard>

      <CustomSectionsEditor
        sections={data.customSections}
        onChange={(customSections) => update({ customSections })}
        folder="HelpingHearts/CMS/Contact"
        pageLabel="the Contact page"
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
              Saving Contact Page…
            </>
          ) : (
            <>
              <i className="fa-solid fa-floppy-disk"></i>
              Save Contact Page
            </>
          )}
        </button>
      </div>
    </div>
  );
}
