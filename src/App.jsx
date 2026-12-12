import React, { useState, useEffect, useMemo } from 'react';
import Navbar from './components/Navbar';
import AiChatHero from './components/AiChatHero';
import MatchedCasesView from './components/MatchedCasesView';
import BrowseItemsView from './components/BrowseItemsView';
import CampusZonesView from './components/CampusZonesView';
import CampusOpsWorkspace from './components/CampusOpsWorkspace';
import GrievancePortalView from './components/GrievancePortalView';
import ReportModal from './components/ReportModal';
import ItemDetailModal from './components/ItemDetailModal';
import { USER_ROLES } from './data/campusOpsData';
import {
  loadCampusItems,
  saveCampusItems,
  loadMatchedCases,
  saveMatchedCases,
  loadCampusOpsState,
  saveCampusOpsState,
  loadIsolatedGrievances,
  saveIsolatedGrievances,
  createCampusItem,
  updateCampusItemStatus,
  resetDemoData,
} from './services/firebaseStore';

export default function App() {
  const [activeSection, setActiveSection] = useState('ai');
  const [roleId, setRoleId] = useState('student_faculty');

  // Existing Nivarna Lost & Found state (preserved intact)
  const [items, setItems] = useState(() => loadCampusItems());
  const [matchedCases, setMatchedCases] = useState(() => loadMatchedCases());
  const [inspectedItem, setInspectedItem] = useState(null);
  const [reportState, setReportState] = useState({ open: false, prefill: null });
  const [prefillPrompt, setPrefillPrompt] = useState('');

  // Track 1: Campus Operations & Maintenance state
  const [opsState, setOpsState] = useState(() => loadCampusOpsState());

  // Track 2: Strictly Isolated Grievances state
  const [grievances, setGrievances] = useState(() => loadIsolatedGrievances());

  const [toast, setToast] = useState('');

  useEffect(() => {
    saveCampusItems(items);
  }, [items]);

  useEffect(() => {
    saveMatchedCases(matchedCases);
  }, [matchedCases]);

  useEffect(() => {
    saveCampusOpsState(opsState);
  }, [opsState]);

  useEffect(() => {
    saveIsolatedGrievances(grievances);
  }, [grievances]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((current) => (current === msg ? '' : current));
    }, 3400);
  };

  const currentRole = useMemo(
    () => USER_ROLES.find((r) => r.id === roleId) || USER_ROLES[0],
    [roleId]
  );

  const counts = useMemo(
    () => ({
      matches: matchedCases.length,
      openItems: items.filter((i) => i.status === 'open').length,
      opsOpen: opsState.tickets.filter((t) => t.stage !== 'Closed').length,
    }),
    [items, matchedCases, opsState.tickets]
  );

  const handleCreateItem = (payload) => {
    const newItem = createCampusItem(payload);
    setItems((prev) => [newItem, ...prev]);
    showToast(`Published ${newItem.id} (${newItem.type.toUpperCase()}) — ready for AI matching!`);
  };

  const handleMarkClaimed = (itemId) => {
    setItems((prev) => updateCampusItemStatus(itemId, 'claimed', prev));
    setInspectedItem((prev) => (prev && prev.id === itemId ? { ...prev, status: 'claimed' } : prev));
    showToast(`Item ${itemId} marked as claimed / reunited.`);
  };

  const handleVerifyCase = (caseId) => {
    setMatchedCases((prev) =>
      prev.map((c) => (c.id === caseId ? { ...c, status: 'Verified & Reunited' } : c))
    );
    showToast(`${caseId} verified as reunited!`);
  };

  const handleAskAiForZone = (zoneName) => {
    setPrefillPrompt(`Show any lost or found items near ${zoneName}`);
    setActiveSection('ai');
  };

  const handleOpenReport = (prefill = null) => {
    setReportState({ open: true, prefill });
  };

  const handleResetDemo = () => {
    const fresh = resetDemoData();
    setItems(fresh.items);
    setMatchedCases(fresh.cases);
    setOpsState(fresh.ops);
    setGrievances(fresh.grievances);
    showToast('All demo tracks restored to defaults.');
  };

  const handleUpvoteOpsTicket = (ticketId) => {
    setOpsState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId ? { ...t, affectedCount: t.affectedCount + 1 } : t
      ),
    }));
    showToast(`+1 added to ${ticketId} — priority escalated!`);
  };

  const updateOpsField = (field) => (updater) => {
    setOpsState((prev) => ({
      ...prev,
      [field]: typeof updater === 'function' ? updater(prev[field]) : updater,
    }));
  };

  return (
    <div className="relative min-h-screen bg-[#060913] text-slate-100">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-float-slow absolute -left-24 -top-24 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />
        <div className="animate-float-slow absolute -right-24 top-1/3 h-[28rem] w-[28rem] rounded-full bg-indigo-600/15 blur-[140px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-emerald-500/10 blur-[130px]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />
      </div>

      {/* Top Navigation & Burger Menu */}
      <Navbar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onOpenReport={() => handleOpenReport(null)}
        onResetDemo={handleResetDemo}
        currentRole={currentRole}
        onChangeRole={(nextRoleId) => {
          setRoleId(nextRoleId);
          const next = USER_ROLES.find((r) => r.id === nextRoleId);
          if (next) showToast(`Switched active role to: ${next.label}`);
        }}
        counts={counts}
      />

      <main className="relative z-10 min-h-[calc(100vh-130px)]">
        {activeSection === 'ai' && (
          <AiChatHero
            items={items}
            opsTickets={opsState.tickets}
            prefillPrompt={prefillPrompt}
            onClearPrefill={() => setPrefillPrompt('')}
            onInspectItem={setInspectedItem}
            onOpenReportWithPrefill={handleOpenReport}
            onUpvoteOpsTicket={handleUpvoteOpsTicket}
            onNavigateSection={setActiveSection}
          />
        )}

        {activeSection === 'matches' && (
          <MatchedCasesView
            matchedCases={matchedCases}
            items={items}
            onInspectItem={setInspectedItem}
            onVerifyCase={handleVerifyCase}
          />
        )}

        {activeSection === 'browse' && (
          <BrowseItemsView items={items} onInspectItem={setInspectedItem} />
        )}

        {activeSection === 'zones' && (
          <CampusZonesView items={items} onAskAiForZone={handleAskAiForZone} />
        )}

        {activeSection === 'ops' && (
          <CampusOpsWorkspace
            currentRole={currentRole}
            tickets={opsState.tickets}
            setTickets={updateOpsField('tickets')}
            schedules={opsState.schedules}
            setSchedules={updateOpsField('schedules')}
            inventory={opsState.inventory}
            setInventory={updateOpsField('inventory')}
            assetHistory={opsState.assets}
            setAssetHistory={updateOpsField('assets')}
            onNotify={showToast}
          />
        )}

        {activeSection === 'grievances' && (
          <GrievancePortalView
            currentRole={currentRole}
            grievances={grievances}
            setGrievances={setGrievances}
            onNotify={showToast}
          />
        )}
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-[#050811]/80 py-5 text-center text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <span>
            <strong className="text-slate-300">Nivarna</strong> · AI Campus Lost &amp; Found + Operations &amp; Grievance Platform
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            Frontend-only · Figma Design System + Code Connect Ready
          </span>
        </div>
      </footer>

      <ReportModal
        isOpen={reportState.open}
        initialPrefill={reportState.prefill}
        onClose={() => setReportState({ open: false, prefill: null })}
        onSubmit={handleCreateItem}
      />

      <ItemDetailModal
        item={inspectedItem}
        onClose={() => setInspectedItem(null)}
        onMarkClaimed={handleMarkClaimed}
      />

      {toast && (
        <div className="animate-fade-up fixed bottom-5 right-5 z-50 rounded-2xl border border-cyan-400/40 bg-[#0B1224]/95 px-4 py-3 text-xs font-semibold text-cyan-200 shadow-2xl backdrop-blur-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
