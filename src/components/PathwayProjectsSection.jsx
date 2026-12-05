import Link from 'next/link';
import SmartImage from '@/components/SmartImage';
import RichText from '@/components/RichText';
import { ScrollStagger, ScrollStaggerItem } from '@/components/animations/ScrollStagger';

/**
 * Displays Homeless Welfare projects assigned to a specific Care Pathway.
 * Each card links to its dedicated detail page at `/projects/[id]`.
 */
export default function PathwayProjectsSection({ projects = [], pathwayLabel }) {
  if (!projects || projects.length === 0) return null;

  return (
    <section className="space-y-8 pt-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-200/80 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-red mb-1.5">
            Active Initiatives
          </p>
          <h2 className="font-heading text-2xl md:text-3xl font-black text-gray-900">
            Projects under {pathwayLabel}
          </h2>
        </div>

        <Link
          href="/projects"
          className="group inline-flex items-center gap-2 text-sm font-bold text-brand-blue hover:text-brand-red transition shrink-0"
        >
          <span>Explore All Projects</span>
          <i className="fa-solid fa-arrow-right text-xs pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
        </Link>
      </div>

      <ScrollStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {projects.map((project) => {
          const detailHref = `/projects/${project.id}`;
          return (
            <ScrollStaggerItem
              key={project.id}
              className="group bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              <Link
                href={detailHref}
                aria-label={`View project: ${project.titleText}`}
                className="relative h-52 w-full block overflow-hidden bg-gray-100"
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
                    <span className="text-xs font-semibold">Project</span>
                  </div>
                )}

                {project.images?.length > 1 && (
                  <div className="absolute bottom-3.5 right-3.5 bg-black/70 text-white text-xs px-2.5 py-1 rounded-full font-semibold backdrop-blur-xs flex items-center gap-1.5 tabular-nums">
                    <i className="fa-solid fa-camera text-[10px]"></i>
                    {project.images.length}
                  </div>
                )}
              </Link>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-heading text-xl font-bold text-gray-900 group-hover:text-brand-blue transition mb-2.5 leading-snug">
                    <Link href={detailHref} className="block">
                      <RichText
                        value={project.title}
                        className="[&>p]:mb-0"
                      />
                    </Link>
                  </h3>

                  {project.descriptionText && (
                    <p className="text-sm text-gray-600 leading-relaxed line-clamp-3 mb-5">
                      {project.descriptionText}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <Link
                    href={detailHref}
                    className="group/link inline-flex items-center gap-2 text-sm font-bold font-heading text-brand-blue hover:text-brand-red transition-colors"
                  >
                    <span>View Project Details</span>
                    <i className="fa-solid fa-arrow-right text-xs pt-[2px] transition-transform group-hover/link:translate-x-1 shrink-0"></i>
                  </Link>
                </div>
              </div>
            </ScrollStaggerItem>
          );
        })}
      </ScrollStagger>
    </section>
  );
}
