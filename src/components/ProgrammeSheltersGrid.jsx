import Link from 'next/link';
import EmptyState from './EmptyState';
import SmartImage from './SmartImage';
import { ScrollStagger, ScrollStaggerItem } from './animations/ScrollStagger';
import ShelterCategoryBadge from './ShelterCategoryBadge';
import { getProgramToneStyle } from '@/lib/programs';
import { getAdaptiveCardGridClass } from '@/lib/layoutUtils';

/**
 * Renders the filtered grid of shelters operating under a specific programme,
 * located directly beneath the "Operating Facilities & Model Centres" heading.
 */
export default function ProgrammeSheltersGrid({
  shelters = [],
  categoryTitle,
  categoryId,
  program = null,
}) {
  const toneStyle = getProgramToneStyle(
    program?.tone ||
      (categoryId === 'mid-term'
        ? 'amber'
        : categoryId === 'livelihood'
        ? 'emerald'
        : categoryId === 'emergency-care'
        ? 'red'
        : 'blue')
  );

  const gridClass = getAdaptiveCardGridClass(shelters.length);

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200/80 dark:border-slate-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400 mb-2">
            <span className={`w-2 h-2 rounded-full ${toneStyle.dot}`}></span>
            Active Facilities
          </div>
          <h2 className="font-heading text-2xl md:text-3xl font-black text-gray-900 dark:text-white">
            Operating Facilities &amp; Model Centres
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-gray-600 dark:text-slate-300 bg-white dark:bg-[#0f1c36] px-3.5 py-1.5 rounded-full border border-gray-200 dark:border-slate-700 shadow-2xs">
            {shelters.length}{' '}
            {shelters.length === 1 ? 'Shelter Operating' : 'Shelters Operating'}
          </span>
          <Link
            href="/shelters"
            className="group inline-flex items-center gap-2 text-sm font-bold text-brand-blue dark:text-blue-300 hover:text-brand-red dark:hover:text-rose-400 transition"
          >
            <span>All Shelters</span>
            <i className="fa-solid fa-arrow-right text-xs pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
          </Link>
        </div>
      </div>

      {/* Grid or Empty State */}
      {shelters.length === 0 ? (
        <div className="bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 p-8">
          <EmptyState
            icon="fa-solid fa-house-chimney-medical"
            title="No shelters currently listed under this program"
            message={`Our team is continually expanding our network of care facilities. Check back soon or browse all existing shelters across Coimbatore.`}
          />
        </div>
      ) : (
        <ScrollStagger className={`${gridClass} gap-8`}>
          {shelters.map((shelter) => {
            const detailHref = `/shelters/${shelter.id}`;

            return (
              <ScrollStaggerItem
                key={shelter.id}
                className="group bg-white dark:bg-[#0f1c36] rounded-[2rem] border border-gray-100 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl dark:hover:shadow-black/40 transition-all duration-300 flex flex-col"
              >
                {/* Photo Thumbnail */}
                <Link
                  href={detailHref}
                  className="relative h-56 w-full block overflow-hidden bg-gray-100 dark:bg-[#142342]"
                  aria-label={`View ${shelter.name}`}
                >
                  <ShelterCategoryBadge
                    program={program}
                    programId={
                      shelter.programId ||
                      shelter.pathway ||
                      shelter.category ||
                      categoryId
                    }
                    category={shelter.category || categoryId}
                  />

                  {shelter.image ? (
                    <SmartImage
                      src={shelter.image}
                      alt={shelter.name || 'Shelter'}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 dark:text-slate-600 bg-gray-50 dark:bg-[#142342]">
                      <i className="fa-solid fa-image text-3xl mb-2"></i>
                      <span className="text-xs font-semibold">
                        No Photo Available
                      </span>
                    </div>
                  )}

                  {shelter.images?.length > 1 && (
                    <div className="absolute bottom-4 right-4 bg-black/70 text-white text-xs px-2.5 py-1 rounded-full font-semibold backdrop-blur-xs flex items-center gap-1.5">
                      <i className="fa-solid fa-camera"></i>
                      {shelter.images.length}
                    </div>
                  )}
                </Link>

                {/* Body Content */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-heading text-xl font-bold text-gray-900 dark:text-white group-hover:text-brand-blue dark:group-hover:text-blue-300 transition">
                        <Link href={detailHref}>{shelter.name}</Link>
                      </h3>
                    </div>

                    <div className="space-y-2 text-sm text-gray-600 dark:text-slate-300 mb-6">
                      {shelter.address && (
                        <p className="flex items-start gap-2.5">
                          <i className="fa-solid fa-location-dot text-brand-red dark:text-rose-400 mt-1 shrink-0"></i>
                          <span className="line-clamp-2">{shelter.address}</span>
                        </p>
                      )}

                      {shelter.capacity && (
                        <p className="flex items-center gap-2.5 text-xs font-semibold text-gray-700 dark:text-slate-300">
                          <i
                            className={`${
                              shelter.capacityIcon || 'fa-solid fa-users'
                            } text-brand-blue dark:text-blue-300`}
                          ></i>
                          <span>Capacity: {shelter.capacity}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between">
                    <Link
                      href={detailHref}
                      className={`group inline-flex items-center gap-2 text-sm font-bold font-heading transition-colors duration-200 ${
                        categoryId === 'mid-term'
                          ? 'text-brand-red dark:text-rose-400 hover:text-brand-blue dark:hover:text-blue-300'
                          : categoryId === 'livelihood'
                          ? 'text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300'
                          : 'text-brand-blue dark:text-blue-300 hover:text-brand-red dark:hover:text-rose-400'
                      }`}
                    >
                      <span>Learn more</span>
                      <i className="fa-solid fa-arrow-right pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
                    </Link>
                  </div>
                </div>
              </ScrollStaggerItem>
            );
          })}
        </ScrollStagger>
      )}
    </div>
  );
}
