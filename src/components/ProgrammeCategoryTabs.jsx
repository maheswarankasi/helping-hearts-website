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
      : (contextPrograms || []).filter(
          (p) =>
            p &&
            p.category === 'welfare_of_homeless' &&
            p.slug !== 'emergency-care'
        );

  if (!sourcePrograms || sourcePrograms.length === 0) return null;

  return (
    <div className="w-full mb-10">
      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 max-w-5xl mx-auto p-1.5 bg-gray-100/90 dark:bg-[#0f1c36] rounded-2xl border border-gray-200 dark:border-slate-800">
        {sourcePrograms.map((prog) => {
          const slug = prog.slug || prog.id;
          const isActive =
            activeCategory === slug || activeCategory === prog.id;
          const count = shelterCounts[prog.id] ?? shelterCounts[slug];

          return (
            <Link
              key={prog.id || slug}
              href={`/programs/${slug}`}
              className={`flex-1 min-w-[180px] flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl font-heading text-sm md:text-base font-bold transition-all duration-200 ${
                isActive
                  ? 'bg-white dark:bg-[#192c54] text-brand-blue dark:text-blue-300 shadow-md border border-gray-200/80 dark:border-slate-700 scale-[1.01]'
                  : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-[#142342]'
              }`}
            >
              <i
                className={`${prog.icon || 'fa-solid fa-hand-holding-heart'} text-base ${
                  isActive
                    ? prog.tone === 'red'
                      ? 'text-brand-red dark:text-rose-400'
                      : prog.tone === 'amber'
                      ? 'text-amber-600 dark:text-amber-400'
                      : prog.tone === 'emerald'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-brand-blue dark:text-blue-300'
                    : 'text-gray-400 dark:text-slate-500'
                }`}
              ></i>
              <span className="truncate">{prog.shortTitle || prog.title}</span>
              {typeof count === 'number' && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-mono shrink-0 ${
                    isActive
                      ? 'bg-brand-softblue text-brand-blue dark:bg-blue-500/20 dark:text-blue-200'
                      : 'bg-gray-200 text-gray-600 dark:bg-[#142342] dark:text-slate-400'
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
