import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  Bot,
  User,
  ImagePlus,
  X,
  MapPin,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  Cpu,
  PlusCircle,
  SearchCheck,
  Wrench,
  Lock,
  ThumbsUp,
  Search,
} from 'lucide-react';
import { runAiCampusSearch } from '../services/geminiMatcher';
import { fetchLiveDatabaseSnapshotForAi } from '../services/firebaseStore';

const HELPDESK_QUICK_PROMPTS = [
  'Is my lost item or repair ticket resolved yet?',
  'I found a blue bottle in the Main Library',
  'Washroom toilet seat cracked in Block B Floor 2',
  'How do I file an anonymous complaint or check all features?',
];

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function getResolutionBadgeMeta(status) {
  switch (status) {
    case 'resolved':
      return {
        label: 'Resolved',
        className: 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40',
      };
    case 'in_progress':
      return {
        label: 'In Progress',
        className: 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40',
      };
    case 'open':
      return {
        label: 'Open',
        className: 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40',
      };
    default:
      return null;
  }
}

export default function AiChatHero({
  items,
  matchedCases = [],
  opsTickets = [],
  grievances = [],
  authUser = null,
  currentRole = null,
  prefillPrompt,
  onClearPrefill,
  onInspectItem,
  onOpenReportWithPrefill,
  onUpvoteOpsTicket,
  onNavigateSection,
}) {
  const [prompt, setPrompt] = useState('');
  const [attachedPreview, setAttachedPreview] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [pipelineStage, setPipelineStage] = useState('');
  const fileInputRef = useRef(null);
  const threadEndRef = useRef(null);

  useEffect(() => {
    if (prefillPrompt) {
      setPrompt(prefillPrompt);
      onClearPrefill?.();
    }
  }, [prefillPrompt, onClearPrefill]);

  useEffect(() => {
    if (messages.length > 0) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages, isAnalyzing]);

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAttachedPreview({ name: file.name, url, file, mimeType: file.type || 'image/jpeg' });
  };

  const submitQuery = async (textOverride) => {
    const queryText = (textOverride ?? prompt).trim();
    if (!queryText || isAnalyzing) return;

    const currentAttachment = !textOverride ? attachedPreview : null;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: queryText,
      image: currentAttachment?.url || null,
      imageName: currentAttachment?.name || null,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textOverride) {
      setPrompt('');
      setAttachedPreview(null);
    }

    setIsAnalyzing(true);
    setPipelineStage('Fetching live Firebase database & asking Gemini AI...');

    try {
      let imageBase64 = null;
      if (currentAttachment?.file) {
        try {
          imageBase64 = await fileToBase64(currentAttachment.file);
        } catch {
          imageBase64 = null;
        }
      }

      const liveSnapshot = await fetchLiveDatabaseSnapshotForAi(authUser, {
        items,
        matchedCases,
        opsTickets,
        grievances,
      });

      setPipelineStage('Comparing records & resolution status with Gemini Flash...');

      const result = await runAiCampusSearch(
        queryText,
        liveSnapshot.items,
        liveSnapshot.opsTickets,
        {
          matchedCases: liveSnapshot.matchedCases,
          grievances: liveSnapshot.grievances,
          currentUser: authUser,
          currentRole,
          imageBase64,
          imageMimeType: currentAttachment?.mimeType || 'image/jpeg',
          history: nextHistory,
        }
      );

      const botMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        domain: result.domain,
        usedGemini: result.usedGemini,
        resolutionStatus: result.resolutionStatus,
        text: result.aiReply,
        extracted: result.extracted,
        matches: result.matches,
        opsMatches: result.opsMatches || [],
        matchedCases: result.matchedCases || [],
        grievanceMatches: result.grievanceMatches || [],
        triageProposal: result.triageProposal,
        suggestedActions: result.suggestedActions || [],
        sourcePrompt: queryText,
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsAnalyzing(false);
      setPipelineStage('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitQuery();
    }
  };

  const hasConversation = messages.length > 0 || isAnalyzing;

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col px-4 pb-12 pt-6 sm:px-6 sm:pt-10">
      {/* Hero Intro */}
      <div
        className={`mx-auto w-full text-center transition-all duration-300 ${
          hasConversation ? 'mb-6 max-w-3xl' : 'mb-8 max-w-3xl pt-3 sm:pt-6'
        }`}
      >
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3.5 py-1 text-xs font-medium text-cyan-200 shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
          <span>College Helpdesk AI</span>
        </div>

        <h1
          className={`font-display font-extrabold tracking-tight text-white transition-all ${
            hasConversation ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-5xl'
          }`}
        >
          How can we{' '}
          <span className="bg-gradient-to-r from-cyan-300 via-indigo-300 to-emerald-300 bg-clip-text text-transparent">
            help you today?
          </span>
        </h1>

        {!hasConversation && (
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            Report a campus repair, file a private complaint, or find lost &amp; found items.
          </p>
        )}
      </div>

      {/* Chat Conversation Stream */}
      {hasConversation && (
        <div className="mb-6 flex flex-col gap-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`animate-fade-up flex gap-3 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 text-cyan-300">
                  <Bot className="h-5 w-5" />
                </div>
              )}

              <div
                className={`max-w-[92%] sm:max-w-[85%] ${
                  msg.role === 'user'
                    ? 'rounded-2xl rounded-tr-sm border border-indigo-400/30 bg-gradient-to-br from-indigo-500/25 to-cyan-500/15 px-4 py-3 text-slate-100 shadow-lg shadow-indigo-950/30'
                    : 'w-full rounded-2xl rounded-tl-sm border border-white/10 bg-white/[0.04] p-4 shadow-xl shadow-black/30 backdrop-blur-xl sm:p-5'
                }`}
              >
                {msg.role === 'user' ? (
                  <div>
                    <p className="text-sm leading-relaxed sm:text-base">{msg.text}</p>
                    {msg.image && (
                      <img
                        src={msg.image}
                        alt={msg.imageName || 'Attached item'}
                        className="mt-2.5 max-h-40 rounded-xl border border-white/15 object-cover"
                      />
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Gemini Engine + Resolution + Keyword Extraction Chips */}
                    {msg.extracted && (
                      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-[#070B16]/80 px-3 py-2">
                        <span className="mr-1 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-cyan-300">
                          <Cpu className="h-3.5 w-3.5" />
                          {msg.usedGemini ? 'Gemini + Live DB' : 'Smart Router'}
                        </span>
                        {getResolutionBadgeMeta(msg.resolutionStatus) && (
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                              getResolutionBadgeMeta(msg.resolutionStatus).className
                            }`}
                          >
                            {getResolutionBadgeMeta(msg.resolutionStatus).label}
                          </span>
                        )}
                        <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 font-mono text-[11px] font-medium text-indigo-200 ring-1 ring-indigo-400/30">
                          {msg.domain === 'track1'
                            ? 'Repairs'
                            : msg.domain === 'track2'
                              ? 'Private Complaint'
                              : msg.domain === 'help'
                                ? 'Help & Features'
                                : msg.extracted.intent}
                        </span>
                        {msg.extracted.keywords.slice(0, 4).map((kw) => (
                          <span
                            key={kw}
                            className="rounded-md bg-cyan-500/15 px-2 py-0.5 font-mono text-[11px] text-cyan-200 ring-1 ring-cyan-400/25"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-sm font-medium leading-relaxed text-slate-100 sm:text-base">
                      {msg.text}
                    </p>

                    {/* Track 2: Isolated Grievance Routing Card */}
                    {msg.domain === 'track2' && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4">
                        <div className="space-y-1">
                          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-200">
                            <Lock className="h-3.5 w-3.5" />
                            Strictly Isolated Channel · Protected ID or True Anonymous
                          </p>
                          <p className="text-xs text-slate-300">
                            EXIF/metadata stripped · 16-char receipt code · COI exclusion · UGC/POSH clocks
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigateSection('grievances')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-400"
                        >
                          Open Grievance Vault
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Track 1: Existing Ops Ticket Matches */}
                    {msg.opsMatches?.length > 0 && (
                      <div className="space-y-3">
                        {msg.opsMatches.map(({ ticket }) => (
                          <div
                            key={ticket.id}
                            className="rounded-2xl border border-cyan-400/30 bg-[#070B16]/85 p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                                  <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-indigo-200">
                                    {ticket.id}
                                  </span>
                                  <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-cyan-200">
                                    {ticket.path}
                                  </span>
                                  <span
                                    className={`rounded px-2 py-0.5 ${
                                      ticket.stage === 'Closed'
                                        ? 'bg-emerald-500/20 text-emerald-300'
                                        : 'bg-amber-500/20 text-amber-200'
                                    }`}
                                  >
                                    {ticket.stage === 'Closed' ? 'Resolved · Closed' : ticket.stage}
                                  </span>
                                  {ticket.approvalId && (
                                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-emerald-300">
                                      Approval {ticket.approvalId}
                                    </span>
                                  )}
                                </div>
                                <h3 className="mt-1.5 font-display text-base font-bold text-white">
                                  {ticket.title}
                                </h3>
                                <p className="mt-1 text-xs text-slate-300">
                                  {ticket.block} · {ticket.floor} · {ticket.room} · Stage: {ticket.stage}
                                </p>
                              </div>

                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => onUpvoteOpsTicket?.(ticket.id)}
                                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                                >
                                  <ThumbsUp className="h-3.5 w-3.5" />
                                  Affected Too (+1 · {ticket.affectedCount})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onNavigateSection('ops')}
                                  className="inline-flex items-center gap-1 rounded-xl bg-cyan-400 px-3 py-1.5 text-xs font-semibold text-slate-950"
                                >
                                  Open in Campus Ops
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Track 1: New Fault AI Triage Proposal */}
                    {msg.domain === 'track1' && msg.opsMatches.length === 0 && msg.triageProposal && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4">
                        <div className="space-y-1 text-xs">
                          <p className="font-bold text-emerald-200">
                            Proposed Dept: {msg.triageProposal.primaryDept}
                            {msg.triageProposal.supportingDepts.length
                              ? ` + ${msg.triageProposal.supportingDepts.join(' + ')}`
                              : ''}{' '}
                            · {msg.triageProposal.urgency}
                          </p>
                          <p className="text-slate-300">
                            Zero-QR Directory checks for room duplicates before creating a ticket.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigateSection('ops')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-3.5 py-2 text-xs font-semibold text-slate-950"
                        >
                          Report in Campus Ops
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Matched Cases / Grievances Status Cards */}
                    {msg.matchedCases?.length > 0 && (
                      <div className="space-y-2.5">
                        {msg.matchedCases.map((c) => (
                          <div
                            key={c.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-400/30 bg-[#070B16]/85 p-3.5 text-xs"
                          >
                            <div>
                              <span className="font-mono text-[11px] text-emerald-300">{c.id}</span>
                              <p className="font-semibold text-white">{c.title}</p>
                              <p className="text-slate-400">
                                Status:{' '}
                                <strong className="text-emerald-200">{c.status}</strong>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onNavigateSection('matches')}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-400/20 px-3 py-1.5 font-semibold text-emerald-200 hover:bg-emerald-400/30"
                            >
                              View Match
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {msg.grievanceMatches?.length > 0 && (
                      <div className="space-y-2.5">
                        {msg.grievanceMatches.map((g) => (
                          <div
                            key={g.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-400/30 bg-[#070B16]/85 p-3.5 text-xs"
                          >
                            <div>
                              <span className="font-mono text-[11px] text-rose-300">
                                {g.id} · Receipt {g.receiptCode}
                              </span>
                              <p className="font-semibold text-white">
                                {g.category} ({g.framework})
                              </p>
                              <p className="text-slate-400">
                                Status: <strong className="text-rose-200">{g.status}</strong> ·{' '}
                                {g.clockRemainingDays} days left
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onNavigateSection('grievances')}
                              className="inline-flex items-center gap-1 rounded-xl bg-rose-500/20 px-3 py-1.5 font-semibold text-rose-200 hover:bg-rose-500/30"
                            >
                              Open Vault
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Lost & Found: Match Results Cards (preserved!) */}
                    {msg.matches && msg.matches.length > 0 && (
                      <div className="grid gap-3.5 sm:grid-cols-1">
                        {msg.matches.map(({ item, confidence, matchedKeywords, isOppositeReport }) => (
                          <div
                            key={item.id}
                            className="group relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-slate-900/90 to-[#0B1224] p-3.5 transition hover:border-cyan-400/45 sm:p-4"
                          >
                            <div className="flex flex-col gap-4 sm:flex-row">
                              <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#070B16] sm:h-32 sm:w-44">
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  className="h-full w-full object-contain p-1.5 transition duration-300 group-hover:scale-105"
                                />
                                <span
                                  className={`absolute left-2 top-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow ${
                                    item.status === 'claimed'
                                      ? 'bg-cyan-400/95 text-slate-950'
                                      : item.type === 'lost'
                                        ? 'bg-rose-500/90 text-white'
                                        : 'bg-emerald-500/90 text-slate-950'
                                  }`}
                                >
                                  {item.status === 'claimed'
                                    ? 'Resolved · Claimed'
                                    : item.type === 'lost'
                                      ? 'Reported Lost'
                                      : 'Found Item'}
                                </span>
                              </div>

                              <div className="flex flex-1 flex-col justify-between gap-2">
                                <div>
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                      <span className="font-mono text-[11px] text-slate-400">
                                        {item.id} · {item.category}
                                      </span>
                                      <h3 className="font-display text-base font-bold text-white sm:text-lg">
                                        {item.title}
                                      </h3>
                                    </div>
                                    <div className="flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-300">
                                      <SearchCheck className="h-3.5 w-3.5" />
                                      {confidence}% Match
                                    </div>
                                  </div>

                                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                                    {item.description}
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
                                  <span className="inline-flex items-center gap-1 text-cyan-200">
                                    <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                                    {item.zone} ({item.spotDetail})
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                                    {item.reportedAt}
                                  </span>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {isOppositeReport && (
                                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                                        <CheckCircle2 className="h-3 w-3" />
                                        Lost ↔ Found Pair
                                      </span>
                                    )}
                                    {matchedKeywords.slice(0, 4).map((tag) => (
                                      <span
                                        key={tag}
                                        className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => onInspectItem(item)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-400/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 ring-1 ring-cyan-400/35 transition hover:bg-cyan-400 hover:text-slate-950"
                                  >
                                    <span>View Info &amp; Contact</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Lost & Found: No match fallback */}
                    {msg.domain === 'lost_found' && (!msg.matches || msg.matches.length === 0) && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-3.5">
                        <span className="text-xs text-slate-300">
                          Want to log this lost/found item or report a campus facility fault?
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onOpenReportWithPrefill({
                                type: msg.extracted?.intent === 'found' ? 'found' : 'lost',
                                zone: msg.extracted?.zone || 'Main Library',
                                color: msg.extracted?.colors?.[0] || '',
                                description: msg.sourcePrompt || '',
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:brightness-110"
                          >
                            <PlusCircle className="h-3.5 w-3.5" />
                            Report Lost / Found
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigateSection('ops')}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/40"
                          >
                            <Wrench className="h-3.5 w-3.5 text-cyan-300" />
                            Report Campus Fault
                          </button>
                        </div>
                      </div>
                    )}
                    {/* One-click App Feature Actions */}
                    {msg.suggestedActions?.length > 0 && (
                      <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
                        {msg.suggestedActions.map((act) => (
                          <button
                            key={`${act.label}-${act.section}`}
                            type="button"
                            onClick={() =>
                              act.prefillReport
                                ? onOpenReportWithPrefill({
                                    type: msg.extracted?.intent === 'found' ? 'found' : 'lost',
                                    zone: msg.extracted?.zone || 'Main Library',
                                    color: msg.extracted?.colors?.[0] || '',
                                    description: msg.sourcePrompt || '',
                                  })
                                : onNavigateSection(act.section)
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:border-cyan-400/45 hover:bg-cyan-500/10"
                          >
                            <span>{act.label}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-500/20 text-indigo-200">
                  <User className="h-5 w-5" />
                </div>
              )}
            </div>
          ))}

          {isAnalyzing && (
            <div className="animate-fade-up flex items-start gap-3">
              <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/20 text-cyan-300">
                <Bot className="h-5 w-5 animate-pulse" />
              </div>
              <div className="rounded-2xl rounded-tl-sm border border-cyan-400/25 bg-white/[0.04] px-4 py-3.5 backdrop-blur-xl">
                <div className="flex items-center gap-2.5 text-sm text-cyan-200">
                  <span className="inline-flex h-2.5 w-2.5 animate-ping rounded-full bg-cyan-400" />
                  <span className="font-medium">{pipelineStage}</span>
                </div>
              </div>
            </div>
          )}

          <div ref={threadEndRef} />
        </div>
      )}

      {/* Primary AI Prompting Bar */}
      <div className="relative mx-auto w-full max-w-3xl">
        <div className="animate-pulse-border pointer-events-none absolute -inset-[1px] rounded-[26px] bg-gradient-to-r from-cyan-400/40 via-indigo-500/40 to-emerald-400/40 blur-[2px]" />

        <div className="relative rounded-[24px] border border-white/15 bg-[#0A1020]/95 p-3 shadow-2xl shadow-cyan-950/40 backdrop-blur-2xl sm:p-4">
          {attachedPreview && (
            <div className="mb-3 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <div className="flex items-center gap-2.5">
                <img
                  src={attachedPreview.url}
                  alt="Preview"
                  className="h-10 w-10 rounded-lg object-cover"
                />
                <span className="text-xs font-medium text-slate-200">
                  {attachedPreview.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAttachedPreview(null)}
                aria-label="Remove attached image"
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <textarea
            rows={hasConversation ? 2 : 3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder='Ask about anything: "Washroom toilet seat cracked in Block B", "I found a blue bottle near Main Library", or "How to file an anonymous grievance?"...'
            className="w-full resize-none bg-transparent px-1 py-1 text-sm text-white placeholder:text-slate-400 focus:outline-none sm:text-base"
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImagePick}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-400/35 hover:text-cyan-200"
              >
                <ImagePlus className="h-4 w-4 text-cyan-300" />
                <span>Attach Photo</span>
              </button>

              <span className="hidden font-mono text-[11px] text-slate-500 sm:inline">
                Enter to route · Shift+Enter for newline
              </span>
            </div>

            <button
              type="button"
              onClick={() => submitQuery()}
              disabled={!prompt.trim() || isAnalyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>{isAnalyzing ? 'Routing...' : 'Ask Nivarna AI'}</span>
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Quick Try Prompt Chips covering all 3 pillars */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {HELPDESK_QUICK_PROMPTS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => submitQuery(chip)}
              disabled={isAnalyzing}
              className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs text-slate-300 transition hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-200 disabled:opacity-50"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* 3 College Helpdesk Pillar Cards */}
      {!hasConversation && (
        <div className="mx-auto mt-10 grid w-full max-w-4xl grid-cols-1 gap-3.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => onNavigateSection('ops')}
            className="rounded-2xl border border-cyan-400/25 bg-cyan-500/[0.06] p-4 text-left backdrop-blur-lg transition hover:-translate-y-0.5 hover:border-cyan-400/50"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-cyan-300">Repairs &amp; Fixes</span>
              <Wrench className="h-4 w-4 text-cyan-300" />
            </div>
            <p className="mt-1.5 font-display text-sm font-bold text-white">
              Report Campus Problems
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Broken fans, leaks, approvals &amp; repair tracking.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('grievances')}
            className="rounded-2xl border border-rose-400/25 bg-rose-500/[0.06] p-4 text-left backdrop-blur-lg transition hover:-translate-y-0.5 hover:border-rose-400/50"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-300">Private Complaints</span>
              <Lock className="h-4 w-4 text-rose-300" />
            </div>
            <p className="mt-1.5 font-display text-sm font-bold text-white">
              Safe &amp; Anonymous Help
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Confidential reporting hidden from maintenance staff.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('matches')}
            className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] p-4 text-left backdrop-blur-lg transition hover:-translate-y-0.5 hover:border-emerald-400/50"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-300">Lost &amp; Found</span>
              <Search className="h-4 w-4 text-emerald-300" />
            </div>
            <p className="mt-1.5 font-display text-sm font-bold text-white">
              Find Missing Items
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Search {items.length} lost &amp; found items across campus.
            </p>
          </button>
        </div>
      )}
    </section>
  );
}
