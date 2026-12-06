"use client";

import Link from 'next/link';
import { usePrograms } from '@/components/SiteConfigProvider';

/**
 * Dynamic category switcher tabs built from live Firestore programs.
 * Automatically updates when programs are added, renamed, or deleted in Website CMS.
 */
export default function ProgrammeCategoryTabs({
  activeCategory,
  shelterCounts = {},
  programs: passedPrograms = null,
}) {
  const contextPrograms = usePrograms();
  const sourcePrograms =
    Array.isArray(passedPrograms) && passedPrograms.length > 0
      ? passedPrograms
      : contextPrograms.filter(
          (p) =>
            p.category === 'welfare_of_homeless' && p.slug !== 'emergency-care'
        );

  if (!sourcePrograms || sourcePrograms.length === 0) return null;

  return (
    <div className="w-full mb-10">
      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 max-w-5xl mx-auto p-1.5 bg-gray-100/90 rounded-2xl border border-gray-200">
        {sourcePrograms.map((prog) => {
          const slug = prog.slug || prog.id;
          const isActive =
            activeCategory === slug || activeCategory === prog.id;
          const count =
            shelterCounts[prog.id] ?? shelterCounts[slug];

          return (
            <Link
              key={prog.id || slug}
              href={`/programs/${slug}`}
              className={`flex-1 min-w-[180px] flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl font-heading text-sm md:text-base font-bold transition-all duration-200 ${
                isActive
                  ? 'bg-white text-brand-blue shadow-md border border-gray-200/80 scale-[1.01]'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
              }`}
            >
              <i
                className={`${prog.icon || 'fa-solid fa-hand-holding-heart'} text-base ${
                  isActive
                    ? prog.tone === 'red'
                      ? 'text-brand-red'
                      : prog.tone === 'amber'
                      ? 'text-amber-600'
                      : prog.tone === 'emerald'
                      ? 'text-emerald-600'
                      : 'text-brand-blue'
                    : 'text-gray-400'
                }`}
              ></i>
              <span className="truncate">{prog.shortTitle || prog.title}</span>
              {typeof count === 'number' && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-mono shrink-0 ${
                    isActive
                      ? 'bg-brand-softblue text-brand-blue'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
