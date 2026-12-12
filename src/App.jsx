import React, { useState, useEffect, useMemo } from 'react';
import Navbar from './components/Navbar';
import AuthPage from './components/AuthPage';
import AiChatHero from './components/AiChatHero';
import MatchedCasesView from './components/MatchedCasesView';
import BrowseItemsView from './components/BrowseItemsView';
import CampusZonesView from './components/CampusZonesView';
import CampusOpsWorkspace from './components/CampusOpsWorkspace';
import GrievancePortalView from './components/GrievancePortalView';
import ReportModal from './components/ReportModal';
import ItemDetailModal from './components/ItemDetailModal';
import { USER_ROLES } from './data/campusOpsData';
import { subscribeToAuth, logoutUser } from './services/firebaseAuth';
import {
  loadDemoState,
  saveDemoState,
  resetDemoData,
  loadCampusItems,
  saveCampusItems,
  loadMatchedCases,
  saveMatchedCases,
  loadCampusOpsState,
  saveCampusOpsState,
  loadIsolatedGrievances,
  saveIsolatedGrievances,
  createEmptyOpsState,
  createCampusItem,
  updateCampusItemStatus,
  persistItemToFirestore,
  persistItemStatusToFirestore,
  persistMatchedCaseStatusToFirestore,
  persistOpsTicketToFirestore,
  incrementOpsTicketInFirestore,
  updateOpsTicketInFirestore,
  persistGrievanceToFirestore,
  updateGrievanceLogsInFirestore,
  subscribeFirestoreCollections,
} from './services/firebaseStore';

export default function App() {
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authPage, setAuthPage] = useState({ open: false, mode: 'signin' });
  const [demoRoleId, setDemoRoleId] = useState('student_faculty');

  const [activeSection, setActiveSection] = useState('ai');
  const [items, setItems] = useState(() => loadDemoState().items);
  const [matchedCases, setMatchedCases] = useState(() => loadDemoState().matchedCases);
  const [opsState, setOpsState] = useState(() => loadDemoState().opsState);
  const [grievances, setGrievances] = useState(() => loadDemoState().grievances);

  const [inspectedItem, setInspectedItem] = useState(null);
  const [reportState, setReportState] = useState({ open: false, prefill: null });
  const [prefillPrompt, setPrefillPrompt] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((current) => (current === msg ? '' : current));
    }, 3400);
  };

  useEffect(() => {
    const unsub = subscribeToAuth((user) => {
      setAuthUser(user);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  const authUid = authUser?.uid || '';
  const isVerified = Boolean(authUser?.emailVerified);
  const isSignedIn = Boolean(authUid && isVerified);
  const roleId = isSignedIn ? authUser?.role || 'student_faculty' : demoRoleId;

  const currentRole = useMemo(
    () => USER_ROLES.find((r) => r.id === roleId) || USER_ROLES[0],
    [roleId]
  );

  // Load demo showcase when signed out; isolate and subscribe per UID when signed in
  useEffect(() => {
    if (!isSignedIn) {
      const demo = loadDemoState();
      setItems(demo.items);
      setMatchedCases(demo.matchedCases);
      setOpsState(demo.opsState);
      setGrievances(demo.grievances);
      setInspectedItem(null);
      setReportState({ open: false, prefill: null });
      return undefined;
    }

    setItems(loadCampusItems(authUid));
    setMatchedCases(loadMatchedCases(authUid));
    setOpsState(loadCampusOpsState(authUid));
    setGrievances(loadIsolatedGrievances(authUid));

    const targetRole = USER_ROLES.find((r) => r.id === roleId);
    if (targetRole?.defaultSection) {
      setActiveSection(targetRole.defaultSection);
    }

    return subscribeFirestoreCollections(
      { uid: authUid, role: roleId, emailVerified: isVerified },
      {
        onItems: (nextItems) => setItems(nextItems),
        onMatchedCases: (nextCases) => setMatchedCases(nextCases),
        onOpsTickets: (nextTickets) =>
          setOpsState((prev) => ({ ...prev, tickets: nextTickets })),
        onGrievances: (nextGrievances) => setGrievances(nextGrievances),
      }
    );
  }, [authUid, isSignedIn, isVerified, roleId]);

  useEffect(() => {
    if (!isSignedIn) {
      saveDemoState({ items, matchedCases, opsState, grievances });
      return;
    }
    saveCampusItems(items, authUid);
  }, [items, matchedCases, opsState, grievances, authUid, isSignedIn]);

  useEffect(() => {
    if (!isSignedIn) return;
    saveMatchedCases(matchedCases, authUid);
  }, [matchedCases, authUid, isSignedIn]);

  useEffect(() => {
    if (!isSignedIn) return;
    saveCampusOpsState(opsState, authUid);
  }, [opsState, authUid, isSignedIn]);

  useEffect(() => {
    if (!isSignedIn) return;
    saveIsolatedGrievances(grievances, authUid);
  }, [grievances, authUid, isSignedIn]);

  const counts = useMemo(
    () => ({
      matches: matchedCases.length,
      openItems: items.filter((i) => i.status === 'open').length,
      opsOpen: opsState.tickets.filter((t) => t.stage !== 'Closed').length,
    }),
    [items, matchedCases, opsState.tickets]
  );

  const openSignInPage = () => setAuthPage({ open: true, mode: 'signin' });
  const openSignUpPage = () => setAuthPage({ open: true, mode: 'signup' });

  // Show the full-screen modern login/signup UI when explicitly opened OR awaiting email verification
  if (authPage.open || (authUser && !isVerified)) {
    return (
      <AuthPage
        initialMode={authPage.mode}
        pendingUser={authUser}
        onClose={
          authUser && !isVerified
            ? undefined
            : () => setAuthPage((prev) => ({ ...prev, open: false }))
        }
        onVerifiedUser={(verifiedUser) => {
          setAuthUser(verifiedUser);
          setAuthPage({ open: false, mode: 'signin' });
          showToast(`Welcome, ${verifiedUser.displayName || verifiedUser.email}`);
        }}
      />
    );
  }

  const handleSignOut = async () => {
    await logoutUser();
    setAuthUser(null);
    setActiveSection('ai');
    showToast('Signed out securely.');
  };

  const handleChangeDemoRole = (nextRoleId) => {
    if (isSignedIn) return;
    setDemoRoleId(nextRoleId);
    const nextRole = USER_ROLES.find((r) => r.id === nextRoleId);
    if (nextRole) {
      if (nextRole.defaultSection) {
        setActiveSection(nextRole.defaultSection);
      }
      showToast(`Demo view switched to ${nextRole.label}`);
    }
  };

  const handleResetDemo = () => {
    if (isSignedIn) return;
    const fresh = resetDemoData();
    setItems(fresh.items);
    setMatchedCases(fresh.matchedCases);
    setOpsState(fresh.opsState);
    setGrievances(fresh.grievances);
    showToast('Reset demo items, repairs & complaints to defaults.');
  };

  const handleCreateItem = (payload) => {
    const newItem = createCampusItem(payload, isSignedIn ? authUid : 'demo-guest');
    setItems((prev) => [newItem, ...prev]);
    if (isSignedIn) {
      persistItemToFirestore(newItem, authUid).catch(() => {});
    }
    showToast(`Saved ${newItem.id} (${newItem.type.toUpperCase()})`);
  };

  const handleMarkClaimed = (itemId) => {
    setItems((prev) => updateCampusItemStatus(itemId, 'claimed', prev, isSignedIn ? authUid : ''));
    setInspectedItem((prev) => (prev && prev.id === itemId ? { ...prev, status: 'claimed' } : prev));
    if (isSignedIn) {
      persistItemStatusToFirestore(itemId, 'claimed').catch(() => {});
    }
    showToast(`Item ${itemId} marked as claimed.`);
  };

  const handleVerifyCase = (caseId) => {
    setMatchedCases((prev) =>
      prev.map((c) => (c.id === caseId ? { ...c, status: 'Verified & Reunited' } : c))
    );
    if (isSignedIn) {
      persistMatchedCaseStatusToFirestore(caseId, 'Verified & Reunited').catch(() => {});
    }
    showToast(`${caseId} marked reunited.`);
  };

  const handleAskAiForZone = (zoneName) => {
    setPrefillPrompt(`Show any lost or found items near ${zoneName}`);
    setActiveSection('ai');
  };

  const handleOpenReport = (prefill = null) => {
    setReportState({ open: true, prefill });
  };

  const handleUpvoteOpsTicket = (ticketId) => {
    setOpsState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId ? { ...t, affectedCount: t.affectedCount + 1 } : t
      ),
    }));
    if (isSignedIn) {
      incrementOpsTicketInFirestore(ticketId).catch(() => {});
    }
    showToast(`+1 added to ${ticketId}`);
  };

  const handleSyncOpsTicket = (ticket, isNew) => {
    if (!isSignedIn) return;
    if (isNew) {
      persistOpsTicketToFirestore(ticket, authUid).catch(() => {});
    } else {
      updateOpsTicketInFirestore(ticket).catch(() => {});
    }
  };

  const handleSyncGrievance = (grievance, isNew) => {
    if (!isSignedIn) return;
    if (isNew) {
      persistGrievanceToFirestore(grievance, authUid).catch(() => {});
    } else {
      updateGrievanceLogsInFirestore(grievance).catch(() => {});
    }
  };

  const updateOpsField = (field) => (updater) => {
    setOpsState((prev) => ({
      ...prev,
      [field]: typeof updater === 'function' ? updater(prev[field]) : updater,
    }));
  };

  const isStaff = ['technician', 'dept_head', 'principal_dg'].includes(roleId);

  return (
    <div className="relative min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <Navbar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onOpenReport={() => handleOpenReport(null)}
        currentRole={currentRole}
        onChangeDemoRole={handleChangeDemoRole}
        onResetDemo={handleResetDemo}
        authUser={isSignedIn ? authUser : null}
        onOpenSignIn={openSignInPage}
        onOpenSignUp={openSignUpPage}
        onSignOut={handleSignOut}
        counts={counts}
      />

      <main className="relative z-10 min-h-[calc(100vh-130px)]">
          <>
            {activeSection === 'ai' && (
              <AiChatHero
                items={items}
                matchedCases={matchedCases}
                opsTickets={opsState.tickets}
                grievances={grievances}
                authUser={isSignedIn ? authUser : null}
                currentRole={currentRole}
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
                authUser={authUser}
                tickets={opsState.tickets}
                setTickets={updateOpsField('tickets')}
                schedules={opsState.schedules}
                setSchedules={updateOpsField('schedules')}
                inventory={opsState.inventory}
                setInventory={updateOpsField('inventory')}
                assetHistory={opsState.assets}
                setAssetHistory={updateOpsField('assets')}
                onSyncOpsTicket={handleSyncOpsTicket}
                onUpvoteOpsTicket={handleUpvoteOpsTicket}
                onNotify={showToast}
              />
            )}

            {activeSection === 'grievances' && (
              <GrievancePortalView
                currentRole={currentRole}
                grievances={grievances}
                setGrievances={setGrievances}
                onSyncGrievance={handleSyncGrievance}
                onNotify={showToast}
              />
            )}
          </>
      </main>

      <footer className="relative z-10 border-t border-[var(--color-border)] bg-[var(--color-sidebar)] py-4 text-center text-xs text-[var(--color-text-secondary)]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <span>
            <strong className="text-[var(--color-text)]">Nivarna</strong> · Smart Campus Maintenance &amp; Resolution
          </span>
          <span className="text-[11px] text-[var(--color-text-secondary)]">
            Repairs · Private Complaints · Lost &amp; Found
            {authLoading ? ' · Checking session...' : ''}
          </span>
        </div>
      </footer>

      <ReportModal
        isOpen={reportState.open}
        initialPrefill={reportState.prefill}
        authUser={authUser}
        onClose={() => setReportState({ open: false, prefill: null })}
        onSubmit={handleCreateItem}
      />

      <ItemDetailModal
        item={inspectedItem}
        canManage={Boolean(
          inspectedItem &&
            (!isSignedIn || inspectedItem.reporterUid === authUid || isStaff)
        )}
        onClose={() => setInspectedItem(null)}
        onMarkClaimed={handleMarkClaimed}
      />

      {toast && (
        <div className="animate-fade-up fixed bottom-5 right-5 z-50 rounded-2xl border border-[var(--color-primary)]/40 bg-[var(--color-surface)] px-4 py-3 text-xs font-semibold text-[var(--color-primary)] shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
