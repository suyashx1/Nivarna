import React, { useState, useMemo } from 'react';
import Navbar from './components/Navbar';
import AiChatHero from './components/AiChatHero';
import MatchedCasesView from './components/MatchedCasesView';
import BrowseItemsView from './components/BrowseItemsView';
import CampusZonesView from './components/CampusZonesView';
import ReportModal from './components/ReportModal';
import ItemDetailModal from './components/ItemDetailModal';
import {
  loadCampusItems,
  saveCampusItems,
  loadMatchedCases,
  saveMatchedCases,
  createCampusItem,
  updateCampusItemStatus,
  resetDemoData,
} from './services/firebaseStore';

export default function App() {
  const [activeSection, setActiveSection] = useState('ai');
  const [items, setItems] = useState(() => loadCampusItems());
  const [matchedCases, setMatchedCases] = useState(() => loadMatchedCases());
  const [inspectedItem, setInspectedItem] = useState(null);
  const [reportState, setReportState] = useState({ open: false, prefill: null });
  const [prefillPrompt, setPrefillPrompt] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const counts = useMemo(
    () => ({
      matches: matchedCases.length,
      openItems: items.filter((i) => i.status === 'open').length,
    }),
    [matchedCases, items]
  );

  const handleOpenReport = (prefill = null) => {
    setReportState({ open: true, prefill });
  };

  const handleCreateItem = (payload) => {
    const newItem = createCampusItem(payload);
    const nextItems = [newItem, ...items];
    setItems(nextItems);
    saveCampusItems(nextItems);
    showToast(`Saved ${newItem.id}: "${newItem.title}"`);
  };

  const handleMarkClaimed = (itemId) => {
    const next = updateCampusItemStatus(itemId, 'claimed', items);
    setItems(next);
    setInspectedItem((prev) => (prev && prev.id === itemId ? { ...prev, status: 'claimed' } : prev));
    showToast(`Marked ${itemId} as Claimed / Reunited`);
  };

  const handleVerifyCase = (caseId) => {
    const targetCase = matchedCases.find((c) => c.id === caseId);
    const nextCases = matchedCases.map((c) =>
      c.id === caseId ? { ...c, status: 'Verified & Reunited' } : c
    );
    setMatchedCases(nextCases);
    saveMatchedCases(nextCases);
    if (targetCase?.lostItemId) {
      const nextItems = updateCampusItemStatus(targetCase.lostItemId, 'claimed', items);
      setItems(nextItems);
    }
    showToast(`${caseId} verified & marked reunited!`);
  };

  const handleAskAiForZone = (zoneName) => {
    setPrefillPrompt(`I found or lost an item near ${zoneName}`);
    setActiveSection('ai');
  };

  const handleResetDemo = () => {
    const fresh = resetDemoData();
    setItems(fresh.items);
    setMatchedCases(fresh.cases);
    showToast('Demo campus records restored');
  };

  return (
    <div className="relative min-h-screen bg-[#060913] text-slate-100">
      {/* Ambient Aurora Backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-float-slow absolute -left-32 -top-32 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />
        <div className="animate-float-slow absolute -right-24 top-1/4 h-[420px] w-[420px] rounded-full bg-indigo-600/15 blur-[140px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-emerald-500/10 blur-[130px]" />
      </div>

      <Navbar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onOpenReport={handleOpenReport}
        onResetDemo={handleResetDemo}
        counts={counts}
      />

      <main className="relative z-10">
        {activeSection === 'ai' && (
          <AiChatHero
            items={items}
            prefillPrompt={prefillPrompt}
            onClearPrefill={() => setPrefillPrompt('')}
            onInspectItem={setInspectedItem}
            onOpenReportWithPrefill={handleOpenReport}
            onOpenMatches={() => setActiveSection('matches')}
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
      </main>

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
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl border border-cyan-400/35 bg-[#0A1328]/95 px-4 py-3 text-xs font-medium text-cyan-200 shadow-xl backdrop-blur-md">
          {toast}
        </div>
      )}
    </div>
  );
}
