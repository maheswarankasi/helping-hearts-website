"use client";

import { useMemo, useState } from 'react';
import Link from 'next/link';
import SmartImage from '@/components/SmartImage';
import RichText from '@/components/RichText';
import EmptyState from '@/components/EmptyState';
import { usePrograms } from '@/components/SiteConfigProvider';
import { matchesProgram, resolveProgram } from '@/lib/programs';
import { getAdaptiveCardGridClass } from '@/lib/layoutUtils';

export default function ProjectsDirectory({
  projects = [],
  programs: passedPrograms = null,
}) {
  const contextPrograms = usePrograms();
  const livePrograms = useMemo(() => {
    const src =
      Array.isArray(passedPrograms) && passedPrograms.length > 0
        ? passedPrograms
        : contextPrograms;
    return (src || []).filter((p) => p && p.category !== 'welfare_of_needy');
  }, [passedPrograms, contextPrograms]);

  const [selectedProgramId, setSelectedProgramId] = useState('all');

  const programCounts = useMemo(() => {
    const map = { all: projects.length };
    livePrograms.forEach((prog) => {
      map[prog.id] = projects.filter((p) => matchesProgram(p, prog)).length;
    });
    return map;
  }, [projects, livePrograms]);

  const filteredProjects = useMemo(() => {
    if (selectedProgramId === 'all') return projects;
    const targetProg = livePrograms.find(
      (p) => p.id === selectedProgramId || p.slug === selectedProgramId
    );
    if (!targetProg) return projects;
    return projects.filter((p) => matchesProgram(p, targetProg));
  }, [projects, selectedProgramId, livePrograms]);

  const gridClass = getAdaptiveCardGridClass(filteredProjects.length);

  return (
    <div className="space-y-10">
      {/* Dynamic Program / Care Pathway Filter Bar */}
      {livePrograms.length > 0 && (
        <div className="flex flex-wrap items-center gap-2.5 border-b border-gray-200 dark:border-slate-800 pb-6">
          <button
            type="button"
            onClick={() => setSelectedProgramId('all')}
            className={`px-4 py-2 rounded-full text-sm font-bold transition cursor-pointer tabular-nums ${
              selectedProgramId === 'all'
                ? 'bg-brand-blue dark:bg-blue-600 text-white shadow-sm'
                : 'bg-white dark:bg-[#0f1c36] text-gray-700 dark:text-slate-300 border border-gray-200 dark:border-slate-700 hover:border-brand-blue dark:hover:border-blue-400 hover:text-brand-blue dark:hover:text-blue-300'
            }`}
          >
            All Programs ({programCounts.all})
          </button>

          {livePrograms.map((prog) => {
            const isActive = selectedProgramId === prog.id;
            return (
              <button
                key={prog.id}
                type="button"
                onClick={() => setSelectedProgramId(prog.id)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition cursor-pointer tabular-nums ${
                  isActive
                    ? 'bg-brand-blue dark:bg-blue-600 text-white shadow-sm'
                    : 'bg-white dark:bg-[#0f1c36] text-gray-700 dark:text-slate-300 border border-gray-200 dark:border-slate-700 hover:border-brand-blue dark:hover:border-blue-400 hover:text-brand-blue dark:hover:text-blue-300'
                }`}
              >
                {prog.shortTitle || prog.title} ({programCounts[prog.id] || 0})
              </button>
            );
          })}
        </div>
      )}

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            icon="fa-solid fa-diagram-project"
            title="No projects listed for this program yet"
            message="Explore our other programmes or learn more about how Helping Hearts serves individuals in need across Tamil Nadu."
          />
          {selectedProgramId !== 'all' && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setSelectedProgramId('all')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-blue dark:bg-blue-600 text-white text-sm font-bold hover:bg-brand-red transition cursor-pointer"
              >
                Show All Programs
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className={`${gridClass} gap-8`}>
          {filteredProjects.map((project) => {
            const linkedProgram = resolveProgram(livePrograms, project);
            const detailHref = `/projects/${project.id}`;

            return (
              <article
                key={project.id}
                className="group bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl dark:hover:shadow-black/40 transition-all duration-300 flex flex-col"
              >
                <Link
                  href={detailHref}
                  aria-label={`View project: ${project.titleText}`}
                  className="relative h-56 w-full block overflow-hidden bg-gray-100 dark:bg-[#142342]"
                >
                  {project.image ? (
                    <SmartImage
                      src={project.image}
                      alt={project.titleText || 'Project'}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 dark:text-slate-600 bg-gray-50 dark:bg-[#142342]">
                      <i className="fa-solid fa-diagram-project text-3xl mb-2"></i>
                      <span className="text-xs font-semibold">No Photo</span>
                    </div>
                  )}

                  {project.images?.length > 1 && (
                    <div className="absolute bottom-3.5 right-3.5 bg-black/70 text-white text-xs px-2.5 py-1 rounded-full font-semibold backdrop-blur-xs flex items-center gap-1.5 tabular-nums">
                      <i className="fa-solid fa-camera text-[10px]"></i>
                      {project.images.length}
                    </div>
                  )}
                </Link>

                <div className="p-7 flex-1 flex flex-col justify-between">
                  <div>
                    {linkedProgram && (
                      <p className="text-xs font-bold uppercase tracking-wider text-brand-blue dark:text-blue-300 mb-2">
                        {linkedProgram.title}
                      </p>
                    )}

                    <h2 className="font-heading text-xl font-bold text-gray-900 dark:text-white group-hover:text-brand-blue dark:group-hover:text-blue-300 transition mb-3 leading-snug">
                      <Link href={detailHref} className="block">
                        <RichText
                          value={project.title}
                          className="[&>p]:mb-0"
                        />
                      </Link>
                    </h2>

                    {project.descriptionText && (
                      <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed line-clamp-3 mb-5">
                        {project.descriptionText}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <Link
                      href={detailHref}
                      className="group/link inline-flex items-center gap-2 text-sm font-bold font-heading text-brand-blue dark:text-blue-300 hover:text-brand-red dark:hover:text-rose-400 transition-colors"
                    >
                      <span>View Project</span>
                      <i className="fa-solid fa-arrow-right text-xs pt-[2px] transition-transform group-hover/link:translate-x-1 shrink-0"></i>
                    </Link>

                    {linkedProgram && (
                      <Link
                        href={`/programs/${linkedProgram.slug}`}
                        className="text-xs font-semibold text-gray-400 dark:text-slate-400 hover:text-brand-blue dark:hover:text-blue-300 transition"
                      >
                        Program
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
