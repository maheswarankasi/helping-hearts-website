"use client";

import CmsSectionCard, { cmsInputCls, cmsLabelCls } from './CmsSectionCard';

export default function ImpactTab({ data, onChange, onSave, saving }) {
  const stats = Array.isArray(data.stats) ? data.stats : [];
  const breakdown = data.rescueBreakdown || {
    total: '265',
    label: 'Rescued From Streets',
    detail: '',
    byGender: [],
    byCategory: [],
  };

  const update = (patch) => onChange({ ...data, ...patch });
  const updateBreakdown = (patch) =>
    update({ rescueBreakdown: { ...breakdown, ...patch } });

  const updateStat = (idx, field, val) => {
    const next = stats.map((s, i) => (i === idx ? { ...s, [field]: val } : s));
    update({ stats: next });
  };

  const moveStat = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= stats.length) return;
    const next = [...stats];
    [next[idx], next[target]] = [next[target], next[idx]];
    update({ stats: next });
  };

  const addStat = () => {
    update({
      stats: [
        {
          id: `stat-${Date.now()}`,
          label: String(new Date().getFullYear()),
          value: '0',
          icon: 'fa-solid fa-calendar-check',
        },
        ...stats,
      ],
    });
  };

  const removeStat = (idx) => {
    update({ stats: stats.filter((_, i) => i !== idx) });
  };

  const updateBreakdownList = (listKey, idx, field, val) => {
    const list = Array.isArray(breakdown[listKey]) ? breakdown[listKey] : [];
    const next = list.map((item, i) =>
      i === idx ? { ...item, [field]: val } : item
    );
    updateBreakdown({ [listKey]: next });
  };

  const addBreakdownItem = (listKey) => {
    const list = Array.isArray(breakdown[listKey]) ? breakdown[listKey] : [];
    updateBreakdown({
      [listKey]: [...list, { label: 'New Category', value: '0' }],
    });
  };

  const removeBreakdownItem = (listKey, idx) => {
    const list = Array.isArray(breakdown[listKey]) ? breakdown[listKey] : [];
    updateBreakdown({ [listKey]: list.filter((_, i) => i !== idx) });
  };

  return (
    <div className="space-y-6">
      {/* Year-Wise Our Impact Table */}
      <CmsSectionCard
        title="Year-Wise Our Impact Statistics"
        description="Displayed across the Home, Our Programs, Our Story, and Donate pages. Add, edit, reorder, or remove yearly figures."
        actions={
          <button
            type="button"
            onClick={addStat}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <i className="fa-solid fa-plus text-blue-600"></i>
            Add Year Entry
          </button>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
          <div>
            <label className={cmsLabelCls}>Home Section Title</label>
            <input
              type="text"
              value={data.title || ''}
              onChange={(e) => update({ title: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Home Section Subtitle</label>
            <input
              type="text"
              value={data.subtitle || ''}
              onChange={(e) => update({ subtitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Our Story Impact Title</label>
            <input
              type="text"
              value={data.storyTitle || ''}
              onChange={(e) => update({ storyTitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Our Story Impact Subtitle</label>
            <input
              type="text"
              value={data.storySubtitle || ''}
              onChange={(e) => update({ storySubtitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
        </div>

        <div className="space-y-3">
          {stats.length === 0 && (
            <p className="text-sm text-slate-500 text-center py-6 border border-dashed border-slate-200 rounded-lg">
              No impact entries yet. Click &ldquo;Add Year Entry&rdquo; above.
            </p>
          )}
          {stats.map((stat, idx) => (
            <div
              key={stat.id || idx}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3.5 rounded-lg border border-slate-200 bg-slate-50/50"
            >
              <div className="md:col-span-3">
                <label className={cmsLabelCls}>Year / Label</label>
                <input
                  type="text"
                  value={stat.label || ''}
                  onChange={(e) => updateStat(idx, 'label', e.target.value)}
                  placeholder="2026"
                  className={`${cmsInputCls} tabular-nums font-semibold`}
                />
              </div>
              <div className="md:col-span-3">
                <label className={cmsLabelCls}>Stat Value</label>
                <input
                  type="text"
                  value={stat.value || ''}
                  onChange={(e) => updateStat(idx, 'value', e.target.value)}
                  placeholder="250"
                  className={`${cmsInputCls} tabular-nums font-bold`}
                />
              </div>
              <div className="md:col-span-4">
                <label className={cmsLabelCls}>Icon Class</label>
                <input
                  type="text"
                  value={stat.icon || ''}
                  onChange={(e) => updateStat(idx, 'icon', e.target.value)}
                  placeholder="fa-solid fa-calendar-check"
                  className={cmsInputCls}
                />
              </div>
              <div className="md:col-span-2 flex items-end justify-end gap-1 pt-4 md:pt-5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveStat(idx, -1)}
                  title="Move up"
                  className="w-8 h-9 rounded-md border border-slate-200 bg-white text-slate-600 hover:text-blue-600 disabled:opacity-40"
                >
                  <i className="fa-solid fa-arrow-up text-xs"></i>
                </button>
                <button
                  type="button"
                  disabled={idx === stats.length - 1}
                  onClick={() => moveStat(idx, 1)}
                  title="Move down"
                  className="w-8 h-9 rounded-md border border-slate-200 bg-white text-slate-600 hover:text-blue-600 disabled:opacity-40"
                >
                  <i className="fa-solid fa-arrow-down text-xs"></i>
                </button>
                <button
                  type="button"
                  onClick={() => removeStat(idx)}
                  title="Remove entry"
                  className="w-8 h-9 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-red-600"
                >
                  <i className="fa-solid fa-trash-can text-xs"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </CmsSectionCard>

      {/* General Beneficiary / Street Rescue Breakdown */}
      <CmsSectionCard
        title="General Beneficiary & Rescue Counts"
        description="Headline rescue breakdown displayed in the Homeless Welfare Programme overview on /programs."
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          <div>
            <label className={cmsLabelCls}>Headline Total</label>
            <input
              type="text"
              value={breakdown.total || ''}
              onChange={(e) => updateBreakdown({ total: e.target.value })}
              className={`${cmsInputCls} tabular-nums font-bold`}
            />
          </div>
          <div className="md:col-span-2">
            <label className={cmsLabelCls}>Headline Label</label>
            <input
              type="text"
              value={breakdown.label || ''}
              onChange={(e) => updateBreakdown({ label: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-3">
            <label className={cmsLabelCls}>Footnote Caption</label>
            <input
              type="text"
              value={breakdown.detail || ''}
              onChange={(e) => updateBreakdown({ detail: e.target.value })}
              className={cmsInputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* By Gender */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                By Gender
              </h4>
              <button
                type="button"
                onClick={() => addBreakdownItem('byGender')}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                + Add
              </button>
            </div>
            {(breakdown.byGender || []).map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.label || ''}
                  onChange={(e) =>
                    updateBreakdownList('byGender', idx, 'label', e.target.value)
                  }
                  placeholder="Label"
                  className={cmsInputCls}
                />
                <input
                  type="text"
                  value={item.value || ''}
                  onChange={(e) =>
                    updateBreakdownList('byGender', idx, 'value', e.target.value)
                  }
                  placeholder="Count"
                  className={`${cmsInputCls} w-28 tabular-nums font-bold`}
                />
                <button
                  type="button"
                  onClick={() => removeBreakdownItem('byGender', idx)}
                  className="w-9 h-10 shrink-0 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-600"
                >
                  <i className="fa-solid fa-trash-can text-xs"></i>
                </button>
              </div>
            ))}
          </div>

          {/* By Vulnerability Category */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                By Beneficiary Category
              </h4>
              <button
                type="button"
                onClick={() => addBreakdownItem('byCategory')}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                + Add
              </button>
            </div>
            {(breakdown.byCategory || []).map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.label || ''}
                  onChange={(e) =>
                    updateBreakdownList(
                      'byCategory',
                      idx,
                      'label',
                      e.target.value
                    )
                  }
                  placeholder="Category"
                  className={cmsInputCls}
                />
                <input
                  type="text"
                  value={item.value || ''}
                  onChange={(e) =>
                    updateBreakdownList(
                      'byCategory',
                      idx,
                      'value',
                      e.target.value
                    )
                  }
                  placeholder="Count"
                  className={`${cmsInputCls} w-28 tabular-nums font-bold`}
                />
                <button
                  type="button"
                  onClick={() => removeBreakdownItem('byCategory', idx)}
                  className="w-9 h-10 shrink-0 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-600"
                >
                  <i className="fa-solid fa-trash-can text-xs"></i>
                </button>
              </div>
            ))}
          </div>
        </div>
      </CmsSectionCard>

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
              Saving Impact Metrics…
            </>
          ) : (
            <>
              <i className="fa-solid fa-floppy-disk"></i>
              Save Impact Metrics
            </>
          )}
        </button>
      </div>
    </div>
  );
}
