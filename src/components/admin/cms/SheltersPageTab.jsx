"use client";

import Link from 'next/link';
import CmsSectionCard, { cmsInputCls, cmsLabelCls } from './CmsSectionCard';
import CustomSectionsEditor from './CustomSectionsEditor';

export default function SheltersPageTab({ data, onChange, onSave, saving }) {
  const header = data.header || {};
  const update = (patch) => onChange({ ...data, ...patch });

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-blue-900 font-medium">
          Need to add, edit, or delete individual shelter homes and photos?
        </p>
        <Link
          href="/admin/shelters"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition"
        >
          Manage Shelters Directory
          <i className="fa-solid fa-arrow-right text-[10px]"></i>
        </Link>
      </div>

      <CmsSectionCard
        title="Shelters Page Header & Listing Intro (/shelters)"
        description="Customize the hero header and main directory heading on /shelters."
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
          <div>
            <label className={cmsLabelCls}>Shelters Section Heading</label>
            <input
              type="text"
              value={data.sectionTitle || ''}
              onChange={(e) => update({ sectionTitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Shelters Section Subtitle</label>
            <input
              type="text"
              value={data.sectionSubtitle || ''}
              onChange={(e) => update({ sectionSubtitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
        </div>
      </CmsSectionCard>

      <CustomSectionsEditor
        sections={data.customSections}
        onChange={(customSections) => update({ customSections })}
        folder="HelpingHearts/CMS/Shelters"
        pageLabel="the Shelters page"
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
              Saving Shelters Page…
            </>
          ) : (
            <>
              <i className="fa-solid fa-floppy-disk"></i>
              Save Shelters Page
            </>
          )}
        </button>
      </div>
    </div>
  );
}
