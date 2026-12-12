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
  Database,
  PlusCircle,
  SearchCheck,
  RotateCcw,
} from 'lucide-react';
import { QUICK_PROMPTS } from '../data/mockCampusData';
import { runAiCampusSearch } from '../services/geminiMatcher';

export default function AiChatHero({
  items,
  prefillPrompt,
  onClearPrefill,
  onInspectItem,
  onOpenReportWithPrefill,
  onOpenMatches,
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
    setAttachedPreview({ name: file.name, url });
  };

  const submitQuery = async (textOverride) => {
    const queryText = (textOverride ?? prompt).trim();
    if (!queryText || isAnalyzing) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: queryText,
      image: attachedPreview?.url || null,
      imageName: attachedPreview?.name || null,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) {
      setPrompt('');
      setAttachedPreview(null);
    }

    setIsAnalyzing(true);
    setPipelineStage('Gemini API extracting keywords...');

    const stageTimer = setTimeout(() => {
      setPipelineStage('Comparing keywords against campus Firebase records...');
    }, 320);

    try {
      const result = await runAiCampusSearch(queryText, items);
      clearTimeout(stageTimer);

      const botMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: result.aiReply,
        extracted: result.extracted,
        matches: result.matches,
        sourcePrompt: queryText,
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      clearTimeout(stageTimer);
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
      {/* Hero Intro (expands when fresh, compacts smoothly once chatting) */}
      <div
        className={`mx-auto w-full text-center transition-all duration-300 ${
          hasConversation ? 'mb-6 max-w-3xl' : 'mb-8 max-w-3xl pt-4 sm:pt-8'
        }`}
      >
        <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3.5 py-1 text-xs font-medium text-cyan-200 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            <span>Nivarna AI Finder · Keyword Match Engine</span>
          </div>
          {hasConversation && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setPrompt('');
                setAttachedPreview(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-200"
            >
              <RotateCcw className="h-3 w-3" />
              <span>New Chat</span>
            </button>
          )}
        </div>

        <h1
          className={`font-display font-extrabold tracking-tight text-white transition-all ${
            hasConversation ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-5xl'
          }`}
        >
          Found or lost something on campus?{' '}
          <span className="bg-gradient-to-r from-cyan-300 via-indigo-300 to-emerald-300 bg-clip-text text-transparent">
            Just ask Nivarna.
          </span>
        </h1>

        {!hasConversation && (
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Describe what you found or lost in plain English—for example,{' '}
            <span className="font-medium text-cyan-200">
              “I found a blue bottle near the Main Library”
            </span>
            . Gemini extracts keywords and checks our Firebase campus log for instant matches.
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
                    {/* Simulated Gemini Keyword Extraction Bar */}
                    {msg.extracted && (
                      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-[#070B16]/80 px-3 py-2">
                        <span className="mr-1 inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                          <Cpu className="h-3.5 w-3.5" />
                          Gemini Keywords:
                        </span>
                        <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 font-mono text-[11px] font-medium text-indigo-200 ring-1 ring-indigo-400/30">
                          intent:{msg.extracted.intent}
                        </span>
                        {msg.extracted.keywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded-md bg-cyan-500/15 px-2 py-0.5 font-mono text-[11px] text-cyan-200 ring-1 ring-cyan-400/25"
                          >
                            #{kw}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-sm font-medium leading-relaxed text-slate-100 sm:text-base">
                      {msg.text}
                    </p>

                    {/* Match Results Cards */}
                    {msg.matches && msg.matches.length > 0 ? (
                      <div className="grid gap-3.5 sm:grid-cols-1">
                        {msg.matches.map(({ item, confidence, matchedKeywords, isOppositeReport }) => (
                          <div
                            key={item.id}
                            className="group relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-slate-900/90 to-[#0B1224] p-3.5 transition hover:border-cyan-400/45 sm:p-4"
                          >
                            <div className="flex flex-col gap-4 sm:flex-row">
                              {/* Item Image */}
                              <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#070B16] sm:h-32 sm:w-44">
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                />
                                <span
                                  className={`absolute left-2 top-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow ${
                                    item.type === 'lost'
                                      ? 'bg-rose-500/90 text-white'
                                      : 'bg-emerald-500/90 text-slate-950'
                                  }`}
                                >
                                  {item.type === 'lost' ? 'Reported Lost' : 'Found Item'}
                                </span>
                              </div>

                              {/* Item Details */}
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
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-3.5">
                        <span className="text-xs text-slate-300">
                          Want to log this item so our AI notifies matching students?
                        </span>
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
                          Publish Item Report
                        </button>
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

          {/* Live AI Thinking Indicator */}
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
                <div className="mt-2 flex items-center gap-4 font-mono text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                    Gemini Keyword Sort
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Database className="h-3.5 w-3.5 text-amber-400" />
                    Firebase Compare (Mock)
                  </span>
                </div>
              </div>
            </div>
          )}

          <div ref={threadEndRef} />
        </div>
      )}

      {/* Primary ChatGPT/Gemini Style Prompt Bar */}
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
            placeholder='Try: "I found a blue bottle near the Main Library" or "Lost black AirPods in Engineering Block"...'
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
                Enter to search · Shift+Enter for newline
              </span>
            </div>

            <button
              type="button"
              onClick={() => submitQuery()}
              disabled={!prompt.trim() || isAnalyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>{isAnalyzing ? 'Matching...' : 'Ask Nivarna AI'}</span>
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Quick Try Prompt Chips */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {QUICK_PROMPTS.map((chip) => (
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

      {/* Bottom Summary Strip (visible on clean home view) */}
      {!hasConversation && (
        <div className="mx-auto mt-10 grid w-full max-w-4xl grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">1. Gemini Keyword Sort</span>
              <Cpu className="h-4 w-4 text-cyan-300" />
            </div>
            <p className="mt-1.5 text-sm font-semibold text-white">
              Extracts item, color, zone &amp; intent
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Turns natural campus messages into structured search tokens.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">2. Firebase Index Check</span>
              <Database className="h-4 w-4 text-amber-300" />
            </div>
            <p className="mt-1.5 text-sm font-semibold text-white">
              Compares against {items.length} campus logs
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Ranks lost-vs-found pairs by location &amp; descriptor overlap.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenMatches}
            className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.07] p-4 text-left transition hover:border-emerald-400/50 hover:bg-emerald-500/[0.12]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-300">3. Matched Cases Ready</span>
              <ArrowUpRight className="h-4 w-4 text-emerald-300" />
            </div>
            <p className="mt-1.5 text-sm font-semibold text-white">
              Instant photo &amp; handover details
            </p>
            <p className="mt-1 text-xs text-emerald-200/80">
              View live Lost ↔ Found paired cases →
            </p>
          </button>
        </div>
      )}
    </section>
  );
}
