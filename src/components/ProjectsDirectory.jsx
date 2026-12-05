"use client";

import { useMemo, useState } from 'react';
import Link from 'next/link';
import SmartImage from '@/components/SmartImage';
import RichText from '@/components/RichText';
import EmptyState from '@/components/EmptyState';
import { CARE_PATHWAYS, getPathwayInfo } from '@/lib/projects';

export default function ProjectsDirectory({ projects = [] }) {
  const [selectedPathway, setSelectedPathway] = useState('all');

  const pathwayCounts = useMemo(() => {
    const map = { all: projects.length };
    CARE_PATHWAYS.forEach((pw) => {
      map[pw.id] = projects.filter((p) => p.pathway === pw.id).length;
    });
    return map;
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedPathway === 'all') return projects;
    return projects.filter((p) => p.pathway === selectedPathway);
  }, [projects, selectedPathway]);

  return (
    <div className="space-y-10">
      {/* Care Pathway Filter Bar */}
      <div className="flex flex-wrap items-center gap-2.5 border-b border-gray-200 pb-6">
        <button
          type="button"
          onClick={() => setSelectedPathway('all')}
          className={`px-4 py-2 rounded-full text-sm font-bold transition cursor-pointer tabular-nums ${
            selectedPathway === 'all'
              ? 'bg-brand-blue text-white shadow-sm'
              : 'bg-white text-gray-700 border border-gray-200 hover:border-brand-blue hover:text-brand-blue'
          }`}
        >
          All Pathways ({pathwayCounts.all})
        </button>

        {CARE_PATHWAYS.map((pw) => {
          const isActive = selectedPathway === pw.id;
          return (
            <button
              key={pw.id}
              type="button"
              onClick={() => setSelectedPathway(pw.id)}
              className={`px-4 py-2 rounded-full text-sm font-bold transition cursor-pointer tabular-nums ${
                isActive
                  ? 'bg-brand-blue text-white shadow-sm'
                  : 'bg-white text-gray-700 border border-gray-200 hover:border-brand-blue hover:text-brand-blue'
              }`}
            >
              {pw.shortLabel} ({pathwayCounts[pw.id] || 0})
            </button>
          );
        })}
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            icon="fa-solid fa-diagram-project"
            title="No projects listed for this pathway yet"
            message="Explore our other care pathways or learn more about how Helping Hearts serves homeless individuals across Tamil Nadu."
          />
          {selectedPathway !== 'all' && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setSelectedPathway('all')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-blue text-white text-sm font-bold hover:bg-brand-red transition cursor-pointer"
              >
                Show All Pathways
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project) => {
            const pwInfo = getPathwayInfo(project.pathway);
            const detailHref = `/projects/${project.id}`;

            return (
              <article
                key={project.id}
                className="group bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <Link
                  href={detailHref}
                  aria-label={`View project: ${project.titleText}`}
                  className="relative h-56 w-full block overflow-hidden bg-gray-100"
                >
                  {project.image ? (
                    <SmartImage
                      src={project.image}
                      alt={project.titleText}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 bg-gray-50">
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
                    {pwInfo && (
                      <p className="text-xs font-bold uppercase tracking-wider text-brand-blue mb-2">
                        {pwInfo.label}
                      </p>
                    )}

                    <h2 className="font-heading text-xl font-bold text-gray-900 group-hover:text-brand-blue transition mb-3 leading-snug">
                      <Link href={detailHref} className="block">
                        <RichText
                          value={project.title}
                          className="[&>p]:mb-0"
                        />
                      </Link>
                    </h2>

                    {project.descriptionText && (
                      <p className="text-sm text-gray-600 leading-relaxed line-clamp-3 mb-5">
                        {project.descriptionText}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                    <Link
                      href={detailHref}
                      className="group/link inline-flex items-center gap-2 text-sm font-bold font-heading text-brand-blue hover:text-brand-red transition-colors"
                    >
                      <span>View Project</span>
                      <i className="fa-solid fa-arrow-right text-xs pt-[2px] transition-transform group-hover/link:translate-x-1 shrink-0"></i>
                    </Link>

                    {pwInfo && (
                      <Link
                        href={pwInfo.href}
                        className="text-xs font-semibold text-gray-400 hover:text-brand-blue transition"
                      >
                        Pathway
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
