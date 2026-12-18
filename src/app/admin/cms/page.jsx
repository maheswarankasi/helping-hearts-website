"use client";

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  deleteCmsProgramClient,
  loadAllCmsDocsClient,
  loadCmsProgramsClient,
  saveCmsDocClient,
  saveCmsProgramClient,
  seedDefaultCmsContent,
} from '@/lib/cmsClient';
import { CMS_DEFAULTS, CMS_DOC_IDS } from '@/lib/cmsDefaults';
import { sortPrograms } from '@/lib/programs';
import GlobalTab from '@/components/admin/cms/GlobalTab';
import HomePageTab from '@/components/admin/cms/HomePageTab';
import StoryTab from '@/components/admin/cms/StoryTab';
import ProgramsPageTab from '@/components/admin/cms/ProgramsPageTab';
import ImpactTab from '@/components/admin/cms/ImpactTab';
import EventsPageTab from '@/components/admin/cms/EventsPageTab';
import SheltersPageTab from '@/components/admin/cms/SheltersPageTab';
import DonatePageTab from '@/components/admin/cms/DonatePageTab';
import JoinUsPageTab from '@/components/admin/cms/JoinUsPageTab';
import ContactPageTab from '@/components/admin/cms/ContactPageTab';
import LegalPagesTab from '@/components/admin/cms/LegalPagesTab';

const TABS = [
  { id: 'global', label: 'Global', icon: 'fa-sliders' },
  { id: 'home', label: 'Home', icon: 'fa-house' },
  { id: 'story', label: 'Our Story', icon: 'fa-book-open' },
  { id: 'programs', label: 'Our Programs', icon: 'fa-layer-group' },
  { id: 'impact', label: 'Our Impact', icon: 'fa-chart-column' },
  { id: 'events', label: 'Events', icon: 'fa-calendar-days' },
  { id: 'shelters', label: 'Shelters', icon: 'fa-house-chimney-medical' },
  { id: 'donate', label: 'Donate', icon: 'fa-hand-holding-heart' },
  { id: 'join', label: 'Join Us', icon: 'fa-users' },
  { id: 'contact', label: 'Contact', icon: 'fa-envelope' },
  { id: 'legal', label: 'Legal', icon: 'fa-scale-balanced' },
];

export default function AdminCmsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('global');
  const [loading, setLoading] = useState(true);
  const [savingTab, setSavingTab] = useState(null);
  const [seeding, setSeeding] = useState(false);

  const [docs, setDocs] = useState(CMS_DEFAULTS);
  const [existingDocs, setExistingDocs] = useState({});
  const [programs, setPrograms] = useState([]);
  const [programsSeeded, setProgramsSeeded] = useState(false);
  const [dirtyTabs, setDirtyTabs] = useState({});
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cmsRes, progRes] = await Promise.all([
        loadAllCmsDocsClient(),
        loadCmsProgramsClient(),
      ]);
      setDocs(cmsRes.data);
      setExistingDocs(cmsRes.existingDocs);
      setPrograms(progRes.programs);
      setProgramsSeeded(progRes.isSeeded);
    } catch (err) {
      showToast('error', err?.message || 'Failed to load CMS content.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    Promise.all([loadAllCmsDocsClient(), loadCmsProgramsClient()])
      .then(([cmsRes, progRes]) => {
        if (!active) return;
        setDocs(cmsRes.data);
        setExistingDocs(cmsRes.existingDocs);
        setPrograms(progRes.programs);
        setProgramsSeeded(progRes.isSeeded);
      })
      .catch((err) => {
        if (!active) return;
        showToast('error', err?.message || 'Failed to load CMS content.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const unseededDocsCount = CMS_DOC_IDS.filter((id) => !existingDocs[id]).length;
  const needsSeeding = unseededDocsCount > 0 || !programsSeeded;

  const updateDocState = (docId, nextVal, tabId) => {
    setDocs((prev) => ({ ...prev, [docId]: nextVal }));
    setDirtyTabs((prev) => ({ ...prev, [tabId]: true }));
  };

  const handleSaveSingleDoc = async (docId, label) => {
    setSavingTab(docId);
    try {
      await saveCmsDocClient(docId, docs[docId]);
      setExistingDocs((prev) => ({ ...prev, [docId]: true }));
      setDirtyTabs((prev) => ({ ...prev, [docId]: false }));
      router.refresh();
      showToast('success', `${label} saved & published live!`);
    } catch (err) {
      showToast('error', err?.message || `Could not save ${label}.`);
    } finally {
      setSavingTab(null);
    }
  };

  const handleSaveDonatePage = async () => {
    setSavingTab('donate');
    try {
      await Promise.all([
        saveCmsDocClient('donate', docs.donate),
        saveCmsDocClient('global', docs.global),
      ]);
      setExistingDocs((prev) => ({ ...prev, donate: true, global: true }));
      setDirtyTabs((prev) => ({ ...prev, donate: false }));
      router.refresh();
      showToast('success', 'Donate Page & Fund Allocation Cards saved & published live!');
    } catch (err) {
      showToast('error', err?.message || 'Could not save Donate Page settings.');
    } finally {
      setSavingTab(null);
    }
  };

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      const { seededDocsCount, seededProgramsCount } =
        await seedDefaultCmsContent({ overwrite: false });
      await fetchAll();
      setDirtyTabs({});
      router.refresh();
      showToast(
        'success',
        `Initialized ${seededDocsCount} page document(s) and ${seededProgramsCount} program(s) in Firestore.`
      );
    } catch (err) {
      showToast('error', err?.message || 'Failed to seed default content.');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveProgram = async (program) => {
    const saved = await saveCmsProgramClient(program);
    setPrograms((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      const next = exists
        ? prev.map((p) => (p.id === saved.id ? saved : p))
        : [...prev, saved];
      return sortPrograms(next);
    });
    setProgramsSeeded(true);
    router.refresh();
    showToast('success', `"${saved.title}" saved & published live!`);
  };

  const handleDeleteProgram = async (programId) => {
    try {
      await deleteCmsProgramClient(programId);
      setPrograms((prev) => prev.filter((p) => p.id !== programId));
      setProgramsSeeded(true);
      router.refresh();
      showToast('success', 'Program deleted from website.');
    } catch (err) {
      showToast('error', err?.message || 'Could not delete program.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Page-Wise Website Content Manager (CMS)
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Select any public page below to edit text, upload Cloudinary photos, manage programme cards, or add and delete custom sections.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={seeding || loading}
            onClick={handleSeedDefaults}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-blue-300 transition disabled:opacity-50"
          >
            {seeding ? (
              <>
                <i className="fa-solid fa-spinner fa-spin text-blue-600"></i>
                Initializing…
              </>
            ) : (
              <>
                <i className="fa-solid fa-wand-magic-sparkles text-blue-600"></i>
                Initialize / Seed Default Content
              </>
            )}
          </button>
        </div>
      </div>

      {/* Unseeded Default Content Notice */}
      {!loading && needsSeeding && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 text-amber-900">
            <i className="fa-solid fa-circle-info mt-0.5 text-amber-600"></i>
            <div className="text-sm">
              <p className="font-semibold">
                Pre-filled with safe default content
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                {unseededDocsCount > 0
                  ? `${unseededDocsCount} page document(s) `
                  : ''}
                {!programsSeeded ? 'and the default Programs list ' : ''}
                have not been written to Firestore yet. You can edit and save any page individually, or click &ldquo;Initialize / Seed Default Content&rdquo; to populate Firestore in one click.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Page-Wise Navigation Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 p-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const isDirty = Boolean(dirtyTabs[tab.id]);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <i className={`fa-solid ${tab.icon}`}></i>
                <span>{tab.label}</span>
                {isDirty && (
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isActive ? 'bg-amber-300' : 'bg-amber-500'
                    }`}
                    title="Unsaved changes"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Page Editor */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-slate-200 p-6 animate-pulse space-y-4"
            >
              <div className="h-5 w-48 bg-slate-200 rounded"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="h-10 bg-slate-100 rounded"></div>
                <div className="h-10 bg-slate-100 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div>
          {activeTab === 'global' && (
            <GlobalTab
              data={docs.global}
              onChange={(val) => updateDocState('global', val, 'global')}
              onSave={() => handleSaveSingleDoc('global', 'Global Settings')}
              saving={savingTab === 'global'}
            />
          )}

          {activeTab === 'home' && (
            <HomePageTab
              data={docs.home}
              onChange={(val) => updateDocState('home', val, 'home')}
              onSave={() => handleSaveSingleDoc('home', 'Home Page')}
              saving={savingTab === 'home'}
            />
          )}

          {activeTab === 'story' && (
            <StoryTab
              data={docs.story}
              onChange={(val) => updateDocState('story', val, 'story')}
              onSave={() => handleSaveSingleDoc('story', 'Our Story Page')}
              saving={savingTab === 'story'}
            />
          )}

          {activeTab === 'programs' && (
            <ProgramsPageTab
              data={docs.programs}
              onChange={(val) => updateDocState('programs', val, 'programs')}
              onSave={() => handleSaveSingleDoc('programs', 'Our Programs Page')}
              saving={savingTab === 'programs'}
              programs={programs}
              isSeeded={programsSeeded}
              onSaveProgram={handleSaveProgram}
              onDeleteProgram={handleDeleteProgram}
              onSeedDefaults={handleSeedDefaults}
              seeding={seeding}
            />
          )}

          {activeTab === 'impact' && (
            <ImpactTab
              data={docs.impact}
              onChange={(val) => updateDocState('impact', val, 'impact')}
              onSave={() => handleSaveSingleDoc('impact', 'Our Impact Metrics')}
              saving={savingTab === 'impact'}
            />
          )}

          {activeTab === 'events' && (
            <EventsPageTab
              data={docs.events}
              onChange={(val) => updateDocState('events', val, 'events')}
              onSave={() => handleSaveSingleDoc('events', 'Events Page')}
              saving={savingTab === 'events'}
            />
          )}

          {activeTab === 'shelters' && (
            <SheltersPageTab
              data={docs.shelters}
              onChange={(val) => updateDocState('shelters', val, 'shelters')}
              onSave={() => handleSaveSingleDoc('shelters', 'Shelters Page')}
              saving={savingTab === 'shelters'}
            />
          )}

          {activeTab === 'donate' && (
            <DonatePageTab
              data={docs.donate}
              globalData={docs.global}
              onChange={(val) => updateDocState('donate', val, 'donate')}
              onChangeGlobal={(val) => updateDocState('global', val, 'donate')}
              onSave={handleSaveDonatePage}
              saving={savingTab === 'donate'}
            />
          )}

          {activeTab === 'join' && (
            <JoinUsPageTab
              data={docs.join}
              onChange={(val) => updateDocState('join', val, 'join')}
              onSave={() => handleSaveSingleDoc('join', 'Join Us Page')}
              saving={savingTab === 'join'}
            />
          )}

          {activeTab === 'contact' && (
            <ContactPageTab
              data={docs.contact}
              onChange={(val) => updateDocState('contact', val, 'contact')}
              onSave={() => handleSaveSingleDoc('contact', 'Contact Page')}
              saving={savingTab === 'contact'}
            />
          )}

          {activeTab === 'legal' && (
            <LegalPagesTab
              data={docs.legal}
              onChange={(val) => updateDocState('legal', val, 'legal')}
              onSave={() => handleSaveSingleDoc('legal', 'Legal Pages')}
              saving={savingTab === 'legal'}
            />
          )}
        </div>
      )}

      {/* Floating Toast Alert */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-50 max-w-md rounded-xl border px-4 py-3 shadow-lg flex items-center gap-3 text-sm font-medium ${
            toast.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          <i
            className={`fa-solid ${
              toast.type === 'error'
                ? 'fa-circle-exclamation text-red-600'
                : 'fa-circle-check text-emerald-600'
            }`}
          ></i>
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2 opacity-60 hover:opacity-100"
            aria-label="Dismiss"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
      )}
    </div>
  );
}
