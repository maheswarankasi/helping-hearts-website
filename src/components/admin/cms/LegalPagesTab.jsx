"use client";

import { useState } from 'react';
import CmsSectionCard, { cmsInputCls, cmsLabelCls } from './CmsSectionCard';
import CustomSectionsEditor from './CustomSectionsEditor';
import RichTextEditor from '@/components/admin/RichTextEditor';
import { legalSectionsToRichDoc } from '@/lib/cmsDefaults';

export default function LegalPagesTab({ data, onChange, onSave, saving }) {
  const [activeDoc, setActiveDoc] = useState('privacyPolicy');

  const current = data[activeDoc] || {};
  const editorValue =
    current.richBody ||
    legalSectionsToRichDoc(current.intro || [], current.sections || []);

  const updateCurrent = (patch) => {
    onChange({
      ...data,
      [activeDoc]: {
        ...current,
        ...patch,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 bg-white p-1.5 rounded-xl border border-slate-200 w-fit">
        {[
          { key: 'privacyPolicy', label: 'Privacy Policy', icon: 'fa-shield-halved' },
          { key: 'terms', label: 'Terms & Conditions', icon: 'fa-file-contract' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setActiveDoc(item.key)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
              activeDoc === item.key
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <i className={`fa-solid ${item.icon}`}></i>
            {item.label}
          </button>
        ))}
      </div>

      <CmsSectionCard
        title={
          activeDoc === 'privacyPolicy'
            ? 'Privacy Policy (/privacy-policy)'
            : 'Terms & Conditions (/terms)'
        }
        description="Edit the page heading, last-updated date, and full legal copy using the rich text editor."
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
          <div>
            <label className={cmsLabelCls}>Page Eyebrow</label>
            <input
              type="text"
              value={current.eyebrow || ''}
              onChange={(e) => updateCurrent({ eyebrow: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Page Title</label>
            <input
              type="text"
              value={current.title || ''}
              onChange={(e) => updateCurrent({ title: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Last Updated Date</label>
            <input
              type="text"
              value={current.lastUpdated || ''}
              onChange={(e) => updateCurrent({ lastUpdated: e.target.value })}
              placeholder="e.g. 23 September 2026"
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-3">
            <label className={cmsLabelCls}>Header Subtitle</label>
            <textarea
              rows={2}
              value={current.description || ''}
              onChange={(e) => updateCurrent({ description: e.target.value })}
              className={cmsInputCls}
            />
          </div>
        </div>

        <div>
          <label className={cmsLabelCls}>Document Body</label>
          <RichTextEditor
            key={activeDoc}
            value={editorValue}
            onChange={(doc) => updateCurrent({ richBody: doc })}
            minHeight="20rem"
            placeholder="Write legal document copy..."
          />
        </div>
      </CmsSectionCard>

      <CustomSectionsEditor
        sections={data.customSections}
        onChange={(customSections) => onChange({ ...data, customSections })}
        folder="HelpingHearts/CMS/Legal"
        pageLabel="the Privacy Policy & Terms pages"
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
              Saving Legal Pages…
            </>
          ) : (
            <>
              <i className="fa-solid fa-floppy-disk"></i>
              Save Legal Pages
            </>
          )}
        </button>
      </div>
    </div>
  );
}
