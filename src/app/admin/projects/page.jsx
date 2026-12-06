"use client";

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { deleteDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { deleteProject, getProjects } from '@/lib/projects';
import { getEvents } from '@/lib/events';
import { getShelters } from '@/lib/shelters';
import {
  formatCategoryLabel,
  getDefaultProgramsNormalized,
  getProgramCategories,
  getProgramsClient,
  matchesProgram,
  resolveProgram,
} from '@/lib/programs';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import ProjectWizardModal from '@/components/admin/ProjectWizardModal';

function normalizeUnifiedItems(projects, events, shelters, programs) {
  const projectRows = projects.map((p) => {
    const linkedProgram = resolveProgram(programs, p);
    return {
      uid: `project-${p.id}`,
      id: p.id,
      itemType: 'project',
      title: p.titleText || 'Untitled project',
      subtitle: p.descriptionText || '',
      mainCategory: linkedProgram?.category || p.category || 'welfare_of_homeless',
      pathway: linkedProgram?.slug || p.pathway || null,
      programId: linkedProgram?.id || p.programId || p.pathway || null,
      image: p.image || null,
      imageCount: p.images?.length || (p.image ? 1 : 0),
      publicHref:
        (linkedProgram?.category || p.category) === 'welfare_of_needy'
          ? '/programs#welfare-of-needy'
          : `/projects/${p.id}`,
      sortKey: p.sortKey || 0,
      raw: p,
    };
  });

  const eventRows = events.map((ev) => {
    const linkedProgram = resolveProgram(programs, ev);
    return {
      uid: `event-${ev.id}`,
      id: ev.id,
      itemType: 'event',
      title: ev.title || 'Untitled event',
      subtitle: [ev.dateLabel, ev.location].filter(Boolean).join(' · '),
      mainCategory: linkedProgram?.category || ev.category || 'welfare_of_homeless',
      pathway: linkedProgram?.slug || ev.pathway || null,
      programId: linkedProgram?.id || ev.programId || ev.pathway || null,
      image: ev.image || null,
      imageCount: ev.images?.length || 0,
      publicHref: `/events/${ev.id}`,
      sortKey: ev.sortKey || 0,
      raw: ev,
    };
  });

  const shelterRows = shelters.map((sh) => {
    const linkedProgram = resolveProgram(programs, sh);
    return {
      uid: `shelter-${sh.id}`,
      id: sh.id,
      itemType: 'shelter',
      title: sh.name || 'Our Shelter',
      subtitle: sh.address || '',
      mainCategory:
        linkedProgram?.category || sh.mainCategory || 'welfare_of_homeless',
      pathway: linkedProgram?.slug || sh.pathway || sh.category || 'long-term',
      programId:
        linkedProgram?.id || sh.programId || sh.pathway || sh.category || 'long-term',
      image: sh.image || null,
      imageCount: sh.images?.length || 0,
      publicHref: `/shelters/${sh.id}`,
      sortKey: sh.sortKey || 0,
      raw: sh,
    };
  });

  return [...projectRows, ...eventRows, ...shelterRows].sort(
    (a, b) => b.sortKey - a.sortKey
  );
}

const TYPE_STYLES = {
  project: {
    label: 'Project',
    icon: 'fa-solid fa-diagram-project',
    classes: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  event: {
    label: 'Event',
    icon: 'fa-solid fa-calendar-days',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  shelter: {
    label: 'Shelter',
    icon: 'fa-solid fa-house-chimney-user',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
};

export default function AdminManageProjectsPage() {
  const [programs, setPrograms] = useState(() => getDefaultProgramsNormalized());
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [programFilter, setProgramFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state
  const [wizardState, setWizardState] = useState({
    open: false,
    editingItem: null,
    nonce: 0,
  });

  // Delete confirmation state
  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    const [livePrograms, projects, events, shelters] = await Promise.all([
      getProgramsClient(),
      getProjects(),
      getEvents(),
      getShelters(),
    ]);
    return {
      livePrograms,
      unified: normalizeUnifiedItems(projects, events, shelters, livePrograms),
    };
  }, []);

  useEffect(() => {
    let isActive = true;

    fetchAll()
      .then(({ livePrograms, unified }) => {
        if (isActive) {
          setPrograms(livePrograms);
          setItems(unified);
        }
      })
      .catch((err) => {
        console.error('Error loading unified projects view:', err);
        if (isActive) {
          setError('Could not load items from Firestore. Check the console.');
        }
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [fetchAll]);

  const refresh = async () => {
    try {
      const { livePrograms, unified } = await fetchAll();
      setPrograms(livePrograms);
      setItems(unified);
      setError(null);
    } catch (err) {
      console.error('Refresh failed:', err);
      setError('Could not refresh items.');
    }
  };

  const openAddNew = () => {
    setWizardState((prev) => ({
      open: true,
      editingItem: null,
      nonce: prev.nonce + 1,
    }));
  };

  const openEdit = (item) => {
    setWizardState((prev) => ({
      open: true,
      editingItem: item,
      nonce: prev.nonce + 1,
    }));
  };

  const closeWizard = () => {
    setWizardState((prev) => ({
      ...prev,
      open: false,
      editingItem: null,
    }));
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;

    setIsDeleting(true);
    try {
      if (pendingDelete.itemType === 'project') {
        await deleteProject(pendingDelete.id);
      } else if (pendingDelete.itemType === 'event') {
        await deleteDoc(doc(db, 'events', pendingDelete.id));
      } else if (pendingDelete.itemType === 'shelter') {
        await deleteDoc(doc(db, 'shelters', pendingDelete.id));
      }
      setPendingDelete(null);
      await refresh();
    } catch (err) {
      console.error('Delete failed:', err);
      setError(err.message || 'Failed to delete item.');
      setPendingDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const categories = useMemo(() => getProgramCategories(programs), [programs]);

  const filterablePrograms = useMemo(() => {
    if (categoryFilter === 'all') return programs;
    return programs.filter((p) => p.category === categoryFilter);
  }, [programs, categoryFilter]);

  const counts = useMemo(() => {
    return {
      all: items.length,
      project: items.filter((i) => i.itemType === 'project').length,
      event: items.filter((i) => i.itemType === 'event').length,
      shelter: items.filter((i) => i.itemType === 'shelter').length,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const selectedProgramObj =
      programFilter === 'all'
        ? null
        : programs.find((p) => p.id === programFilter || p.slug === programFilter);

    return items.filter((item) => {
      if (typeFilter !== 'all' && item.itemType !== typeFilter) return false;
      if (categoryFilter !== 'all' && item.mainCategory !== categoryFilter) {
        return false;
      }
      if (programFilter !== 'all') {
        if (selectedProgramObj) {
          if (!matchesProgram(item, selectedProgramObj)) return false;
        } else if (
          item.programId !== programFilter &&
          item.pathway !== programFilter
        ) {
          return false;
        }
      }
      if (q) {
        const linkedProg = resolveProgram(programs, item);
        const catLabel = formatCategoryLabel(item.mainCategory, programs);
        const haystack = [
          item.title,
          item.subtitle,
          item.itemType,
          linkedProg?.title || '',
          catLabel,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [items, typeFilter, categoryFilter, programFilter, searchQuery, programs]);

  const hasActiveFilters =
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    programFilter !== 'all' ||
    searchQuery.trim() !== '';

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Manage Projects</h2>
          <p className="text-sm text-gray-500 mt-1">
            Unified workspace for Projects, Events, and Shelters dynamically linked to your live Website CMS programs.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddNew}
          className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-blue-700 transition shadow-sm cursor-pointer shrink-0"
        >
          <i className="fa-solid fa-plus"></i>
          Add New
        </button>
      </div>

      {/* Compact Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Total Entries
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">
            {counts.all}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Projects
          </p>
          <p className="text-2xl font-bold text-indigo-700 mt-1 tabular-nums">
            {counts.project}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Events
          </p>
          <p className="text-2xl font-bold text-amber-700 mt-1 tabular-nums">
            {counts.event}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Shelters
          </p>
          <p className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
            {counts.shelter}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700 text-sm">
          <i className="fa-solid fa-circle-exclamation mr-2"></i>
          {error}
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Type Tabs */}
          <div className="inline-flex rounded-lg border border-gray-200 p-1 bg-gray-50 text-xs font-medium flex-wrap">
            {[
              { id: 'all', label: `All (${counts.all})` },
              { id: 'project', label: `Projects (${counts.project})` },
              { id: 'event', label: `Events (${counts.event})` },
              { id: 'shelter', label: `Shelters (${counts.shelter})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md transition cursor-pointer tabular-nums ${
                  typeFilter === tab.id
                    ? 'bg-white text-gray-900 shadow-xs font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs"></i>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, program, location..."
              className="w-full pl-8 pr-8 py-2 rounded-lg border border-gray-200 text-xs focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <i className="fa-solid fa-xmark text-xs"></i>
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Secondary Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-gray-100">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setProgramFilter('all');
            }}
            aria-label="Filter by Program Category"
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-700 bg-white focus:outline-hidden focus:border-blue-500"
          >
            <option value="all">All Categories ({categories.length})</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>

          <select
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            aria-label="Filter by Linked Program"
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-700 bg-white focus:outline-hidden focus:border-blue-500 max-w-xs"
          >
            <option value="all">All Programs / Pathways</option>
            {filterablePrograms.map((prog) => (
              <option key={prog.id} value={prog.id}>
                {prog.title}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setTypeFilter('all');
                setCategoryFilter('all');
                setProgramFilter('all');
                setSearchQuery('');
              }}
              className="text-xs font-medium text-blue-600 hover:text-blue-800 cursor-pointer"
            >
              Reset filters
            </button>
          )}

          <span className="ml-auto text-xs text-gray-500 tabular-nums">
            Showing {filteredItems.length} of {items.length}
          </span>
        </div>
      </div>

      {/* Unified Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <th className="px-5 py-3.5">Title / Name</th>
              <th className="px-5 py-3.5">Type</th>
              <th className="px-5 py-3.5">Category &amp; Linked Program</th>
              <th className="px-5 py-3.5">Media</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {isLoading ? (
              <tr>
                <td colSpan="5" className="text-center py-10 text-gray-500">
                  <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                  Loading projects, events, and shelters...
                </td>
              </tr>
            ) : filteredItems.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center py-12 text-gray-500">
                  <div className="max-w-sm mx-auto space-y-2">
                    <i className="fa-solid fa-folder-open text-2xl text-gray-300"></i>
                    <p className="font-medium text-gray-700">
                      {hasActiveFilters
                        ? 'No items match the current filters.'
                        : 'No items yet. Click “Add New” to create your first entry.'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => {
                const typeStyle = TYPE_STYLES[item.itemType] || TYPE_STYLES.project;
                const linkedProgram = resolveProgram(programs, item);
                const categoryLabel = formatCategoryLabel(
                  linkedProgram?.category || item.mainCategory,
                  programs
                );

                return (
                  <tr key={item.uid} className="hover:bg-gray-50/80 transition">
                    {/* Thumbnail + Title */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 shrink-0 flex items-center justify-center">
                          {item.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <i className="fa-regular fa-image text-gray-300"></i>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 truncate max-w-xs">
                            {item.title}
                          </p>
                          {item.subtitle && (
                            <p className="text-xs text-gray-500 truncate max-w-xs mt-0.5">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Type */}
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${typeStyle.classes}`}
                      >
                        <i className={`${typeStyle.icon} text-[11px]`}></i>
                        {typeStyle.label}
                      </span>
                    </td>

                    {/* Dynamic Category & Linked Program */}
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-semibold text-gray-800">
                        {categoryLabel}
                      </p>
                      {linkedProgram ? (
                        <p className="text-xs text-blue-700 font-medium mt-0.5">
                          {linkedProgram.title}
                        </p>
                      ) : item.mainCategory === 'welfare_of_needy' ? (
                        <p className="text-xs text-gray-400 mt-0.5">
                          Inline on Our Programs
                        </p>
                      ) : (
                        <p className="text-xs text-gray-400 mt-0.5 italic">
                          No program assigned
                        </p>
                      )}
                    </td>

                    {/* Media Count */}
                    <td className="px-5 py-3.5 text-xs text-gray-600 tabular-nums whitespace-nowrap">
                      {item.imageCount}{' '}
                      {item.imageCount === 1 ? 'Photo' : 'Photos'}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={item.publicHref}
                          target="_blank"
                          title="View on public site"
                          className="w-8 h-8 rounded-lg border border-gray-200 text-gray-500 hover:text-blue-600 hover:border-blue-300 flex items-center justify-center transition"
                        >
                          <i className="fa-solid fa-arrow-up-right-from-square text-xs"></i>
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          title={`Edit ${typeStyle.label.toLowerCase()}`}
                          className="w-8 h-8 rounded-lg border border-gray-200 text-gray-500 hover:text-blue-600 hover:border-blue-300 flex items-center justify-center transition cursor-pointer"
                        >
                          <i className="fa-solid fa-pen text-xs"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(item)}
                          title={`Delete ${typeStyle.label.toLowerCase()}`}
                          className="w-8 h-8 rounded-lg border border-gray-200 text-gray-500 hover:text-red-600 hover:border-red-300 flex items-center justify-center transition cursor-pointer"
                        >
                          <i className="fa-solid fa-trash text-xs"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Multi-Step Add / Edit Modal */}
      {wizardState.open && (
        <ProjectWizardModal
          key={wizardState.nonce}
          programs={programs}
          editingItem={wizardState.editingItem}
          onClose={closeWizard}
          onSaved={refresh}
        />
      )}

      {/* Delete Confirmation */}
      {pendingDelete && (
        <ConfirmDialog
          title={`Delete this ${pendingDelete.itemType}?`}
          itemName={pendingDelete.title}
          message="This will remove the record from the public site immediately. Uploaded photos remain in Cloudinary."
          isBusy={isDeleting}
          onConfirm={handleDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}
