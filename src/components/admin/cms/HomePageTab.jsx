"use client";

import CmsSectionCard, { cmsInputCls, cmsLabelCls } from './CmsSectionCard';
import CmsImageUploader from './CmsImageUploader';
import { extractYoutubeId } from '@/lib/cmsDefaults';

export default function HomePageTab({ data, onChange, onSave, saving }) {
  const hero = data.hero || {};
  const cards = Array.isArray(data.impactCards) ? data.impactCards : [];
  const motto = data.motto || {};
  const teaser = data.programsTeaser || {};
  const programsPage = data.programsPage || {};
  const video = data.video || {};
  const cta = data.volunteerCta || {};

  const update = (patch) => onChange({ ...data, ...patch });
  const updateHero = (patch) => update({ hero: { ...hero, ...patch } });
  const updateMotto = (patch) => update({ motto: { ...motto, ...patch } });
  const updateTeaser = (patch) =>
    update({ programsTeaser: { ...teaser, ...patch } });
  const updateProgramsPage = (patch) =>
    update({ programsPage: { ...programsPage, ...patch } });
  const updateVideo = (patch) => update({ video: { ...video, ...patch } });
  const updateCta = (patch) => update({ volunteerCta: { ...cta, ...patch } });

  const updateCard = (idx, field, val) => {
    const next = cards.map((c, i) => (i === idx ? { ...c, [field]: val } : c));
    update({ impactCards: next });
  };

  const addCard = () => {
    update({
      impactCards: [
        ...cards,
        {
          id: `pillar-${Date.now()}`,
          icon: 'fa-solid fa-heart',
          title: 'New Pillar',
          description: '',
          tone: 'blue',
        },
      ],
    });
  };

  const removeCard = (idx) => {
    update({ impactCards: cards.filter((_, i) => i !== idx) });
  };

  const parsedYoutubeId = extractYoutubeId(video.youtubeId);

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <CmsSectionCard
        title="Hero Section"
        description="Headline, tagline, call-to-action buttons, floating stat badge, and hero imagery."
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className={cmsLabelCls}>Headline Line 1</label>
            <input
              type="text"
              value={hero.titlePrefix || ''}
              onChange={(e) => updateHero({ titlePrefix: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Headline Line 2</label>
            <input
              type="text"
              value={hero.titleLine2 || ''}
              onChange={(e) => updateHero({ titleLine2: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Highlighted Phrase</label>
            <input
              type="text"
              value={hero.titleHighlight || ''}
              onChange={(e) => updateHero({ titleHighlight: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-3">
            <label className={cmsLabelCls}>Hero Tagline Quote</label>
            <input
              type="text"
              value={hero.tagline || ''}
              onChange={(e) => updateHero({ tagline: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-3">
            <label className={cmsLabelCls}>Hero Subtitle Paragraph</label>
            <textarea
              rows={3}
              value={hero.subtitle || ''}
              onChange={(e) => updateHero({ subtitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Primary Button Label</label>
            <input
              type="text"
              value={hero.primaryCtaLabel || ''}
              onChange={(e) => updateHero({ primaryCtaLabel: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Primary Button Link</label>
            <input
              type="text"
              value={hero.primaryCtaHref || ''}
              onChange={(e) => updateHero({ primaryCtaHref: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Floating Badge Stat</label>
            <input
              type="text"
              value={hero.badgeValue || ''}
              onChange={(e) => updateHero({ badgeValue: e.target.value })}
              className={`${cmsInputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Secondary Button Label</label>
            <input
              type="text"
              value={hero.secondaryCtaLabel || ''}
              onChange={(e) =>
                updateHero({ secondaryCtaLabel: e.target.value })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Secondary Button Link</label>
            <input
              type="text"
              value={hero.secondaryCtaHref || ''}
              onChange={(e) => updateHero({ secondaryCtaHref: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Floating Badge Label</label>
            <input
              type="text"
              value={hero.badgeLabel || ''}
              onChange={(e) => updateHero({ badgeLabel: e.target.value })}
              className={cmsInputCls}
            />
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100 space-y-5">
          <CmsImageUploader
            label="Hero Background Photo"
            value={hero.backgroundImage || ''}
            onChange={(url) => updateHero({ backgroundImage: url })}
            folder="HelpingHearts/CMS/Hero"
          />
          <CmsImageUploader
            label="Hero Primary Collage Photo"
            value={hero.primaryImage || ''}
            onChange={(url) => updateHero({ primaryImage: url })}
            folder="HelpingHearts/CMS/Hero"
          />
          <CmsImageUploader
            label="Hero Secondary Collage Photo"
            value={hero.secondaryImage || ''}
            onChange={(url) => updateHero({ secondaryImage: url })}
            folder="HelpingHearts/CMS/Hero"
          />
        </div>
      </CmsSectionCard>

      {/* Three Pillar Highlight Cards */}
      <CmsSectionCard
        title="Key Work Pillar Cards"
        description="The three featured cards overlapping the bottom of the hero (also shown on Our Story)."
        actions={
          <button
            type="button"
            onClick={addCard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <i className="fa-solid fa-plus text-blue-600"></i>
            Add Card
          </button>
        }
      >
        <div className="space-y-4">
          {cards.map((card, idx) => (
            <div
              key={card.id || idx}
              className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-5">
                  <label className={cmsLabelCls}>Title</label>
                  <input
                    type="text"
                    value={card.title || ''}
                    onChange={(e) => updateCard(idx, 'title', e.target.value)}
                    className={cmsInputCls}
                  />
                </div>
                <div className="md:col-span-4">
                  <label className={cmsLabelCls}>FontAwesome Icon</label>
                  <input
                    type="text"
                    value={card.icon || ''}
                    onChange={(e) => updateCard(idx, 'icon', e.target.value)}
                    className={cmsInputCls}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={cmsLabelCls}>Accent Tone</label>
                  <select
                    value={card.tone || 'blue'}
                    onChange={(e) => updateCard(idx, 'tone', e.target.value)}
                    className={cmsInputCls}
                  >
                    <option value="blue">Navy Blue</option>
                    <option value="red">Crimson Red</option>
                  </select>
                </div>
                <div className="md:col-span-1 flex items-end justify-end">
                  <button
                    type="button"
                    onClick={() => removeCard(idx)}
                    className="w-9 h-10 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-600"
                    title="Remove card"
                  >
                    <i className="fa-solid fa-trash-can text-xs"></i>
                  </button>
                </div>
              </div>
              <div>
                <label className={cmsLabelCls}>Description</label>
                <textarea
                  rows={2}
                  value={card.description || ''}
                  onChange={(e) =>
                    updateCard(idx, 'description', e.target.value)
                  }
                  className={cmsInputCls}
                />
              </div>
            </div>
          ))}
        </div>
      </CmsSectionCard>

      {/* Motto Section */}
      <CmsSectionCard
        title="Motto Section"
        description="Organization motto quote and link to Our Story."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>Eyebrow Label</label>
            <input
              type="text"
              value={motto.eyebrow || ''}
              onChange={(e) => updateMotto({ eyebrow: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Highlighted Tagline</label>
            <input
              type="text"
              value={motto.tagline || ''}
              onChange={(e) => updateMotto({ tagline: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={cmsLabelCls}>Motto Statement</label>
            <textarea
              rows={3}
              value={motto.text || ''}
              onChange={(e) => updateMotto({ text: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Footnote Line</label>
            <input
              type="text"
              value={motto.footnote || ''}
              onChange={(e) => updateMotto({ footnote: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>CTA Button Label</label>
            <input
              type="text"
              value={motto.ctaLabel || ''}
              onChange={(e) => updateMotto({ ctaLabel: e.target.value })}
              className={cmsInputCls}
            />
          </div>
        </div>
      </CmsSectionCard>

      {/* Programs Teaser & Programs Page Overview */}
      <CmsSectionCard
        title="What We Do (Programs Teaser & Overview)"
        description="Controls the homepage Programs Teaser and the introductory headers on /programs."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>Home Section Eyebrow</label>
            <input
              type="text"
              value={teaser.eyebrow || ''}
              onChange={(e) => updateTeaser({ eyebrow: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Home Section Title</label>
            <input
              type="text"
              value={teaser.title || ''}
              onChange={(e) => updateTeaser({ title: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Homeless Welfare Title</label>
            <input
              type="text"
              value={teaser.homelessTitle || ''}
              onChange={(e) => {
                updateTeaser({ homelessTitle: e.target.value });
                updateProgramsPage({ homelessTitle: e.target.value });
              }}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Needy Welfare Title</label>
            <input
              type="text"
              value={teaser.needyTitle || ''}
              onChange={(e) => {
                updateTeaser({ needyTitle: e.target.value });
                updateProgramsPage({ needyTitle: e.target.value });
              }}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Homeless Welfare Summary</label>
            <textarea
              rows={3}
              value={teaser.homelessDescription || ''}
              onChange={(e) => {
                updateTeaser({ homelessDescription: e.target.value });
                updateProgramsPage({ homelessDescription: e.target.value });
              }}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Needy Welfare Summary</label>
            <textarea
              rows={3}
              value={teaser.needyDescription || ''}
              onChange={(e) => {
                updateTeaser({ needyDescription: e.target.value });
                updateProgramsPage({ needyDescription: e.target.value });
              }}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>/programs Page Title</label>
            <input
              type="text"
              value={programsPage.title || ''}
              onChange={(e) => updateProgramsPage({ title: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>/programs Page Eyebrow</label>
            <input
              type="text"
              value={programsPage.eyebrow || ''}
              onChange={(e) => updateProgramsPage({ eyebrow: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={cmsLabelCls}>/programs Page Intro Description</label>
            <textarea
              rows={2}
              value={programsPage.description || ''}
              onChange={(e) =>
                updateProgramsPage({ description: e.target.value })
              }
              className={cmsInputCls}
            />
          </div>
        </div>
      </CmsSectionCard>

      {/* Impact Video Section */}
      <CmsSectionCard
        title="Video Section"
        description="Paste either a full YouTube URL or an 11-character YouTube video ID."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>Video Heading</label>
            <input
              type="text"
              value={video.title || ''}
              onChange={(e) => updateVideo({ title: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>YouTube URL or Video ID</label>
            <input
              type="text"
              value={video.youtubeId || ''}
              onChange={(e) =>
                updateVideo({ youtubeId: extractYoutubeId(e.target.value) })
              }
              placeholder="e.g. tgbNymZ7vqY or https://youtu.be/..."
              className={cmsInputCls}
            />
            {parsedYoutubeId && (
              <p className="text-[11px] text-slate-500 mt-1">
                Active video ID: <span className="font-mono font-semibold text-slate-700">{parsedYoutubeId}</span>
              </p>
            )}
          </div>
          <div className="md:col-span-2">
            <label className={cmsLabelCls}>Video Subtitle</label>
            <textarea
              rows={2}
              value={video.subtitle || ''}
              onChange={(e) => updateVideo({ subtitle: e.target.value })}
              className={cmsInputCls}
            />
          </div>
        </div>
      </CmsSectionCard>

      {/* Volunteer & Donate CTA Banner */}
      <CmsSectionCard
        title="Volunteer & Donate CTA Banner"
        description="Closing call-to-action banner shown on Home, Our Story, and Programs pages."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>Heading Prefix</label>
            <input
              type="text"
              value={cta.titlePrefix || ''}
              onChange={(e) => updateCta({ titlePrefix: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Highlighted Word</label>
            <input
              type="text"
              value={cta.titleHighlight || ''}
              onChange={(e) => updateCta({ titleHighlight: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={cmsLabelCls}>Description</label>
            <textarea
              rows={2}
              value={cta.description || ''}
              onChange={(e) => updateCta({ description: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Primary CTA Label</label>
            <input
              type="text"
              value={cta.primaryCtaLabel || ''}
              onChange={(e) => updateCta({ primaryCtaLabel: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Secondary CTA Label</label>
            <input
              type="text"
              value={cta.secondaryCtaLabel || ''}
              onChange={(e) => updateCta({ secondaryCtaLabel: e.target.value })}
              className={cmsInputCls}
            />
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
              Saving Home Page…
            </>
          ) : (
            <>
              <i className="fa-solid fa-floppy-disk"></i>
              Save Home Page
            </>
          )}
        </button>
      </div>
    </div>
  );
}
