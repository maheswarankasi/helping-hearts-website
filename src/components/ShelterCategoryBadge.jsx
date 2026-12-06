"use client";

import React from 'react';
import { usePrograms } from '@/components/SiteConfigProvider';
import { getProgramToneStyle, resolveProgram } from '@/lib/programs';

/**
 * Fallback dictionary used only if a legacy shelter key does not match any live program.
 */
export const CATEGORY_LABELS = {
  'mid-term': 'Medium Term Rehabilitation Pathway',
  'medium-term': 'Medium Term Rehabilitation Pathway',
  'long-term': 'Long Term Residential & Dignified Care',
  livelihood: 'Livelihood Development and Social Reintegration',
  'emergency-care': 'Emergency Care & Short-Term Care',
  emergency: 'Emergency Care & Short-Term Care',
};

export const CATEGORY_ACCENTS = {
  'mid-term': { dot: 'bg-amber-400' },
  'medium-term': { dot: 'bg-amber-400' },
  'long-term': { dot: 'bg-sky-400' },
  livelihood: { dot: 'bg-emerald-400' },
  'emergency-care': { dot: 'bg-red-400' },
  emergency: { dot: 'bg-red-400' },
};

export function getCategoryBadgeData(category, livePrograms = []) {
  const matched = resolveProgram(livePrograms, category);
  if (matched) {
    const toneStyle = getProgramToneStyle(matched.tone);
    return {
      label: matched.title,
      dot: toneStyle.overlayDot || 'bg-sky-400',
    };
  }

  if (!category || typeof category !== 'string') {
    return {
      label: 'Long Term Residential & Dignified Care',
      dot: 'bg-sky-400',
    };
  }

  const normalizedKey = category.toLowerCase().trim();
  const label =
    CATEGORY_LABELS[normalizedKey] ||
    normalizedKey
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  const dot = CATEGORY_ACCENTS[normalizedKey]?.dot || 'bg-sky-400';

  return { label, dot };
}

/**
 * Floating program/category badge overlay positioned on top of shelter card image.
 * Automatically resolves live program titles from SiteConfigProvider so CMS renames
 * reflect instantly across all shelter cards.
 */
export default function ShelterCategoryBadge({
  category,
  programId,
  program = null,
  className = '',
}) {
  const livePrograms = usePrograms();
  const resolved =
    program || resolveProgram(livePrograms, programId || category);

  const { label, dot } = resolved
    ? {
        label: resolved.title,
        dot: getProgramToneStyle(resolved.tone).overlayDot || 'bg-sky-400',
      }
    : getCategoryBadgeData(programId || category, livePrograms);

  return (
    <span
      className={`absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-black/65 text-white backdrop-blur-md shadow-sm border border-white/15 max-w-[calc(100%-1.5rem)] pointer-events-none select-none ${className}`}
      title={label}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`}
        aria-hidden="true"
      />
      <span className="truncate">{label}</span>
    </span>
  );
}
