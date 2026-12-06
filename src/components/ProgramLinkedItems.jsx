import Link from 'next/link';

/**
 * Displays clickable Projects, Events, and Shelters linked to a specific program
 * directly underneath its card on `/programs`.
 * Completely hides itself (returns null) when no linked items exist.
 */
export default function ProgramLinkedItems({
  shelters = [],
  projects = [],
  events = [],
  className = 'mb-6',
}) {
  const groups = [
    shelters.length > 0 && {
      key: 'shelters',
      label: shelters.length === 1 ? 'Linked Shelter' : 'Linked Shelters',
      icon: 'fa-solid fa-house-chimney-user text-emerald-600',
      items: shelters.map((s) => ({
        id: s.id,
        title: s.name || 'Shelter Facility',
        href: `/shelters/${s.id}`,
      })),
    },
    projects.length > 0 && {
      key: 'projects',
      label: projects.length === 1 ? 'Linked Project' : 'Linked Projects',
      icon: 'fa-solid fa-diagram-project text-brand-blue',
      items: projects.map((p) => ({
        id: p.id,
        title: p.titleText || 'Project',
        href:
          p.category === 'welfare_of_needy'
            ? '/programs#welfare-of-needy'
            : `/projects/${p.id}`,
      })),
    },
    events.length > 0 && {
      key: 'events',
      label: events.length === 1 ? 'Linked Event' : 'Linked Events',
      icon: 'fa-solid fa-calendar-days text-brand-red',
      items: events.map((ev) => ({
        id: ev.id,
        title: ev.title || 'Event',
        href: `/events/${ev.id}`,
      })),
    },
  ].filter(Boolean);

  if (groups.length === 0) return null;

  return (
    <div
      className={`pt-4 border-t border-gray-100 space-y-3 ${className}`.trim()}
    >
      {groups.map((group) => (
        <div key={group.key}>
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 flex items-center gap-1.5">
            <i className={group.icon}></i>
            <span>
              {group.label} ({group.items.length})
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {group.items.slice(0, 6).map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-cream hover:bg-brand-softblue text-gray-800 hover:text-brand-blue text-xs font-semibold border border-gray-200/80 transition-colors"
              >
                <span className="truncate max-w-[220px]">{item.title}</span>
                <i className="fa-solid fa-arrow-up-right-from-square text-[10px] opacity-60 shrink-0"></i>
              </Link>
            ))}
            {group.items.length > 6 && (
              <span className="inline-flex items-center px-2.5 py-1.5 text-xs font-semibold text-gray-500">
                +{group.items.length - 6} more
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
