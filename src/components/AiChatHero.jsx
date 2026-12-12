import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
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
import NivarnaLogo from './NivarnaLogo';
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
        className:
          'border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] text-[var(--color-success)]',
      };
    case 'in_progress':
      return {
        label: 'In Progress',
        className:
          'border border-[var(--color-warning)]/30 bg-[var(--color-warning-bg)] text-[var(--color-warning)]',
      };
    case 'open':
      return {
        label: 'Open',
        className:
          'border border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] text-[var(--color-primary)]',
      };
    default:
      return null;
  }
}

function renderInlineFormatting(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[var(--color-text)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-0.5 font-mono text-xs text-[var(--color-primary)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedAiMessage({ text }) {
  const lines = String(text || '').split(/\r?\n/);
  const blocks = [];
  let listBuffer = null;

  const flushList = () => {
    if (listBuffer) {
      blocks.push(listBuffer);
      listBuffer = null;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    const headingMatch = line.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      flushList();
      blocks.push({ type: 'heading', content: headingMatch[1] });
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (!listBuffer || listBuffer.type !== 'ul') {
        flushList();
        listBuffer = { type: 'ul', items: [] };
      }
      listBuffer.items.push(bulletMatch[1]);
      continue;
    }

    const orderedMatch = line.match(/^(\d+)[.)]\s+(.+)$/);
    if (orderedMatch) {
      if (!listBuffer || listBuffer.type !== 'ol') {
        flushList();
        listBuffer = { type: 'ol', items: [] };
      }
      listBuffer.items.push({ num: orderedMatch[1], content: orderedMatch[2] });
      continue;
    }

    flushList();
    blocks.push({ type: 'p', content: line });
  }
  flushList();

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-[15px]">
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          return (
            <h4
              key={index}
              className="pt-1 font-display text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]"
            >
              {renderInlineFormatting(block.content)}
            </h4>
          );
        }
        if (block.type === 'ul') {
          return (
            <ul key={index} className="space-y-1.5 pl-1">
              {block.items.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)]" />
                  <span>{renderInlineFormatting(item)}</span>
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === 'ol') {
          return (
            <ol key={index} className="space-y-1.5 pl-1">
              {block.items.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] font-mono text-[11px] font-bold text-[var(--color-primary)]">
                    {item.num}
                  </span>
                  <span>{renderInlineFormatting(item.content)}</span>
                </li>
              ))}
            </ol>
          );
        }
        return (
          <p key={index} className="font-medium text-[var(--color-text)]">
            {renderInlineFormatting(block.content)}
          </p>
        );
      })}
    </div>
  );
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
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
          <NivarnaLogo size={16} />
          <span>College Helpdesk AI</span>
        </div>

        <h1
          className={`font-display font-extrabold tracking-tight text-[var(--color-text)] transition-all ${
            hasConversation ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-5xl'
          }`}
        >
          How can we{' '}
          <span className="text-[var(--color-primary)]">help you today?</span>
        </h1>

        {!hasConversation && (
          <p className="mx-auto mt-3 max-w-xl text-sm text-[var(--color-text-secondary)] sm:text-base">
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
                <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5">
                  <NivarnaLogo size={24} />
                </div>
              )}

              <div
                className={`max-w-[92%] sm:max-w-[85%] ${
                  msg.role === 'user'
                    ? 'rounded-2xl rounded-tr-sm border border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] px-4 py-3 text-[var(--color-text)]'
                    : 'nv-card w-full rounded-2xl rounded-tl-sm p-4 sm:p-5'
                }`}
              >
                {msg.role === 'user' ? (
                  <div>
                    <p className="text-sm leading-relaxed sm:text-base">{msg.text}</p>
                    {msg.image && (
                      <img
                        src={msg.image}
                        alt={msg.imageName || 'Attached item'}
                        className="mt-2.5 max-h-40 rounded-xl border border-[var(--color-border)] object-cover"
                      />
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Gemini Engine + Resolution + Keyword Extraction Chips */}
                    {msg.extracted && (
                      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 py-2">
                        <span className="mr-1 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--color-primary)]">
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
                        <span className="rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-primary)]">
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
                            className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-text-secondary)]"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    )}

                    <FormattedAiMessage text={msg.text} />

                    {/* Track 2: Isolated Grievance Routing Card */}
                    {msg.domain === 'track2' && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-error)]/30 bg-[var(--color-error-bg)] p-4">
                        <div className="space-y-1">
                          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-error)]">
                            <Lock className="h-3.5 w-3.5" />
                            Strictly Isolated Channel · Protected ID or True Anonymous
                          </p>
                          <p className="text-xs text-[var(--color-text-secondary)]">
                            EXIF/metadata stripped · 16-char receipt code · COI exclusion · UGC/POSH clocks
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigateSection('grievances')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-error)] px-3.5 py-2 text-xs font-semibold text-[var(--color-on-primary)] transition hover:opacity-90"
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
                            className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="flex items-start gap-3">
                                {ticket.beforePhotoUrl && (
                                  <img
                                    src={ticket.beforePhotoUrl}
                                    alt={ticket.title}
                                    className="h-14 w-16 shrink-0 rounded-xl border border-[var(--color-border)] object-cover"
                                  />
                                )}
                                <div>
                                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                                  <span className="rounded bg-[var(--color-primary-soft)] px-2 py-0.5 text-[var(--color-primary)]">
                                    {ticket.id}
                                  </span>
                                  <span className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 text-[var(--color-text-secondary)]">
                                    {ticket.path}
                                  </span>
                                  <span
                                    className={`rounded px-2 py-0.5 font-semibold ${
                                      ticket.stage === 'Closed'
                                        ? 'bg-[var(--color-success-bg)] text-[var(--color-success)]'
                                        : 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]'
                                    }`}
                                  >
                                    {ticket.stage === 'Closed' ? 'Resolved · Closed' : ticket.stage}
                                  </span>
                                  {ticket.approvalId && (
                                    <span className="rounded bg-[var(--color-success-bg)] px-2 py-0.5 text-[var(--color-success)]">
                                      Approval {ticket.approvalId}
                                    </span>
                                  )}
                                </div>
                                <h3 className="mt-1.5 font-display text-base font-bold text-[var(--color-text)]">
                                  {ticket.title}
                                </h3>
                                <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                                  {ticket.block} · {ticket.floor} · {ticket.room} · Stage: {ticket.stage}
                                </p>
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => onUpvoteOpsTicket?.(ticket.id)}
                                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-warning)]/35 bg-[var(--color-warning-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-warning)]"
                                >
                                  <ThumbsUp className="h-3.5 w-3.5" />
                                  Affected Too (+1 · {ticket.affectedCount})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onNavigateSection('ops')}
                                  className="inline-flex items-center gap-1 rounded-xl bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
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
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] p-4">
                        <div className="space-y-1 text-xs">
                          <p className="font-bold text-[var(--color-success)]">
                            Proposed Dept: {msg.triageProposal.primaryDept}
                            {msg.triageProposal.supportingDepts.length
                              ? ` + ${msg.triageProposal.supportingDepts.join(' + ')}`
                              : ''}{' '}
                            · {msg.triageProposal.urgency}
                          </p>
                          <p className="text-[var(--color-text-secondary)]">
                            Zero-QR Directory checks for room duplicates before creating a ticket.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigateSection('ops')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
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
                            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--color-success)]/30 bg-[var(--color-surface-elevated)] p-3.5 text-xs"
                          >
                            <div>
                              <span className="font-mono text-[11px] font-semibold text-[var(--color-success)]">
                                {c.id}
                              </span>
                              <p className="font-semibold text-[var(--color-text)]">{c.title}</p>
                              <p className="text-[var(--color-text-secondary)]">
                                Status: <strong className="text-[var(--color-success)]">{c.status}</strong>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onNavigateSection('matches')}
                              className="inline-flex items-center gap-1 rounded-xl bg-[var(--color-success-bg)] px-3 py-1.5 font-semibold text-[var(--color-success)]"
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
                            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--color-error)]/30 bg-[var(--color-surface-elevated)] p-3.5 text-xs"
                          >
                            <div>
                              <span className="font-mono text-[11px] font-semibold text-[var(--color-error)]">
                                {g.id} · Receipt {g.receiptCode}
                              </span>
                              <p className="font-semibold text-[var(--color-text)]">
                                {g.category} ({g.framework})
                              </p>
                              <p className="text-[var(--color-text-secondary)]">
                                Status: <strong className="text-[var(--color-error)]">{g.status}</strong> ·{' '}
                                {g.clockRemainingDays} days left
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onNavigateSection('grievances')}
                              className="inline-flex items-center gap-1 rounded-xl bg-[var(--color-error-bg)] px-3 py-1.5 font-semibold text-[var(--color-error)]"
                            >
                              Open Vault
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Lost & Found: Match Results Cards */}
                    {msg.matches && msg.matches.length > 0 && (
                      <div className="grid gap-3.5 sm:grid-cols-1">
                        {msg.matches.map(({ item, confidence, matchedKeywords, isOppositeReport }) => (
                          <div
                            key={item.id}
                            className="group relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-3.5 transition hover:border-[var(--color-primary)] sm:p-4"
                          >
                            <div className="flex flex-col gap-4 sm:flex-row">
                              <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] sm:h-32 sm:w-44">
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  className="h-full w-full object-contain p-1.5 transition duration-300 group-hover:scale-105"
                                />
                                <span
                                  className={`absolute left-2 top-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                    item.status === 'claimed'
                                      ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                                      : item.type === 'lost'
                                        ? 'bg-[var(--color-error-bg)] text-[var(--color-error)]'
                                        : 'bg-[var(--color-success-bg)] text-[var(--color-success)]'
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
                                      <span className="font-mono text-[11px] text-[var(--color-text-secondary)]">
                                        {item.id} · {item.category}
                                      </span>
                                      <h3 className="font-display text-base font-bold text-[var(--color-text)] sm:text-lg">
                                        {item.title}
                                      </h3>
                                    </div>
                                    <div className="flex items-center gap-1.5 rounded-full border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-success)]">
                                      <SearchCheck className="h-3.5 w-3.5" />
                                      {confidence}% Match
                                    </div>
                                  </div>

                                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-sm">
                                    {item.description}
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--color-text-secondary)]">
                                  <span className="inline-flex items-center gap-1 text-[var(--color-primary)]">
                                    <MapPin className="h-3.5 w-3.5" />
                                    {item.zone} ({item.spotDetail})
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3.5 w-3.5" />
                                    {item.reportedAt}
                                  </span>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-2.5">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {isOppositeReport && (
                                      <span className="inline-flex items-center gap-1 rounded-md bg-[var(--color-success-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-success)]">
                                        <CheckCircle2 className="h-3 w-3" />
                                        Lost ↔ Found Pair
                                      </span>
                                    )}
                                    {matchedKeywords.slice(0, 4).map((tag) => (
                                      <span
                                        key={tag}
                                        className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--color-text-secondary)]"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => onInspectItem(item)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-primary-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)] transition hover:bg-[var(--color-primary)] hover:text-[var(--color-on-primary)]"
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
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-3.5">
                        <span className="text-xs text-[var(--color-text-secondary)]">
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
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--color-on-primary)] transition hover:bg-[var(--color-primary-hover)]"
                          >
                            <PlusCircle className="h-3.5 w-3.5" />
                            Report Lost / Found
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigateSection('ops')}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]"
                          >
                            <Wrench className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                            Report Campus Fault
                          </button>
                        </div>
                      </div>
                    )}

                    {/* One-click App Feature Actions */}
                    {msg.suggestedActions?.length > 0 && (
                      <div className="flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-3">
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
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)] transition hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-soft)]"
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
                <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <User className="h-5 w-5" />
                </div>
              )}
            </div>
          ))}

          {isAnalyzing && (
            <div className="animate-fade-up flex items-start gap-3">
              <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--color-primary)]/35 bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <Bot className="h-5 w-5 animate-pulse" />
              </div>
              <div className="nv-card rounded-2xl rounded-tl-sm px-4 py-3.5">
                <div className="flex items-center gap-2.5 text-sm text-[var(--color-primary)]">
                  <span className="inline-flex h-2.5 w-2.5 animate-ping rounded-full bg-[var(--color-primary)]" />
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
        <div className="nv-card rounded-[24px] p-3 shadow-sm sm:p-4">
          {attachedPreview && (
            <div className="mb-3 flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 py-2">
              <div className="flex items-center gap-2.5">
                <img
                  src={attachedPreview.url}
                  alt="Preview"
                  className="h-10 w-10 rounded-lg object-cover"
                />
                <span className="text-xs font-medium text-[var(--color-text)]">
                  {attachedPreview.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAttachedPreview(null)}
                aria-label="Remove attached image"
                className="rounded-lg p-1 text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)]"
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
            className="w-full resize-none bg-transparent px-1 py-1 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-secondary)] focus:outline-none sm:text-base"
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-2.5">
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              >
                <ImagePlus className="h-4 w-4 text-[var(--color-primary)]" />
                <span>Attach Photo</span>
              </button>

              <span className="hidden font-mono text-[11px] text-[var(--color-text-secondary)] sm:inline">
                Enter to route · Shift+Enter for newline
              </span>
            </div>

            <button
              type="button"
              onClick={() => submitQuery()}
              disabled={!prompt.trim() || isAnalyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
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
              className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] transition hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)] disabled:opacity-50"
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
            className="nv-card rounded-2xl p-4 text-left transition hover:-translate-y-0.5 hover:border-[var(--color-primary)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--color-primary)]">
                Repairs &amp; Fixes
              </span>
              <Wrench className="h-4 w-4 text-[var(--color-primary)]" />
            </div>
            <p className="mt-1.5 font-display text-sm font-bold text-[var(--color-text)]">
              Report Campus Problems
            </p>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              Broken fans, leaks, approvals &amp; repair tracking.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('grievances')}
            className="nv-card rounded-2xl p-4 text-left transition hover:-translate-y-0.5 hover:border-[var(--color-error)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--color-error)]">
                Private Complaints
              </span>
              <Lock className="h-4 w-4 text-[var(--color-error)]" />
            </div>
            <p className="mt-1.5 font-display text-sm font-bold text-[var(--color-text)]">
              Safe &amp; Anonymous Help
            </p>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              Confidential reporting hidden from maintenance staff.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('matches')}
            className="nv-card rounded-2xl p-4 text-left transition hover:-translate-y-0.5 hover:border-[var(--color-success)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--color-success)]">
                Lost &amp; Found
              </span>
              <Search className="h-4 w-4 text-[var(--color-success)]" />
            </div>
            <p className="mt-1.5 font-display text-sm font-bold text-[var(--color-text)]">
              Find Missing Items
            </p>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              Search {items.length} lost &amp; found items across campus.
            </p>
          </button>
        </div>
      )}
    </section>
  );
}
