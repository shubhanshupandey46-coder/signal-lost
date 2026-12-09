import './index.css';

import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MAX_CONTRADICTION_ATTEMPTS, calculateEvidenceScore } from '../shared/daily';
import type { DossierCategory, OptionId } from '../shared/types';
import { DossierCard } from './components/DossierCard';
import { ResultsView } from './components/ResultsView';
import { StatsView } from './components/StatsView';
import { TopNav } from './components/TopNav';
import { useSignalLost } from './hooks/useSignalLost';

type FilterTab = 'all' | DossierCategory;

const FILTER_TABS: readonly { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Files' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'witness', label: 'Witnesses' },
  { id: 'timeline', label: 'Timeline & Logs' },
];

export const App = () => {
  const {
    data,
    loading,
    busy,
    error,
    feedbackMessage,
    screen,
    setScreen,
    reload,
    inspectItem,
    submitContradiction,
    requestHint,
    submitFinalDeduction,
    clearFeedback,
  } = useSignalLost();

  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [selectedPair, setSelectedPair] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<OptionId | null>(null);
  const [confirmReady, setConfirmReady] = useState(false);

  if (loading) {
    return (
      <div className="intel-grid-bg flex min-h-screen items-center justify-center p-6 text-[#e6edf0]">
        <div className="rounded-lg border border-[#283338] bg-[#14191c] px-6 py-5 text-center">
          <p className="font-terminal animate-pulse text-sm tracking-widest text-emerald-400 uppercase">
            DECRYPTING DAILY TRANSMISSION...
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="intel-grid-bg flex min-h-screen items-center justify-center p-6 text-[#e6edf0]">
        <div className="max-w-md rounded-lg border border-red-500/50 bg-[#14191c] p-6 text-center">
          <p className="font-terminal text-xs tracking-widest text-red-400 uppercase">
            TRANSMISSION ERROR
          </p>
          <p className="mt-2 text-sm text-[#cbd5db]">
            {error ?? 'Failed to initialize SIGNAL LOST.'}
          </p>
          <button
            type="button"
            onClick={() => void reload()}
            className="font-terminal mt-4 cursor-pointer rounded border border-emerald-500/60 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 uppercase hover:bg-emerald-500/25"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const { dailyCase, progress, stats, difficultyConfig, resolution, nextResetMs } =
    data;

  const validIds = dailyCase.items.map((item) => item.id);
  const currentEvidencePoints = calculateEvidenceScore(
    progress.inspectedIds,
    validIds
  );

  const handleNavigate = (next: typeof screen) => {
    clearFeedback();
    setConfirmReady(false);
    setScreen(next);
  };

  const handleToggleInspect = (itemId: string) => {
    setExpandedItemId((prev) => (prev === itemId ? null : itemId));
    void inspectItem(itemId);
  };

  const handleTogglePairItem = (itemId: string) => {
    clearFeedback();
    setSelectedPair((prev) => {
      if (prev.includes(itemId)) {
        return prev.filter((id) => id !== itemId);
      }
      if (prev.length >= 2) {
        const second = prev[1];
        return second ? [second, itemId] : [itemId];
      }
      return [...prev, itemId];
    });
  };

  const handleCrossCheck = async () => {
    const first = selectedPair[0];
    const second = selectedPair[1];
    if (!first || !second) {
      return;
    }
    await submitContradiction([first, second]);
  };

  const handleConfirmSubmission = async () => {
    if (!selectedOption || busy) {
      return;
    }
    if (!confirmReady) {
      setConfirmReady(true);
      return;
    }
    await submitFinalDeduction(selectedOption);
  };

  const filteredItems =
    filterTab === 'all'
      ? dailyCase.items
      : dailyCase.items.filter((item) => item.category === filterTab);

  const hintsRemaining = Math.max(
    0,
    difficultyConfig.maxHints - progress.hintsUsed
  );

  return (
    <div className="intel-grid-bg min-h-screen text-[#e6edf0]">
      <TopNav
        screen={screen}
        onNavigate={handleNavigate}
        caseNumber={dailyCase.caseNumber}
        dateUtc={dailyCase.dateUtc}
        username={stats.username}
        difficultyLevel={stats.difficultyLevel}
        completed={progress.completed}
      />

      <main className="mx-auto max-w-4xl px-3 py-5 sm:px-5 sm:py-7">
        {feedbackMessage ? (
          <div
            className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
              feedbackMessage.tone === 'success'
                ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                : feedbackMessage.tone === 'warn'
                  ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                  : 'border-red-500/60 bg-red-500/15 text-red-200'
            }`}
          >
            {feedbackMessage.text}
          </div>
        ) : null}

        {screen === 'intro' ? (
          <section className="space-y-5">
            <div className="rounded-lg border border-[#283338] bg-[#14191c] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-terminal text-xs tracking-widest text-emerald-400 uppercase">
                  DAILY INTELLIGENCE DEDUCTION
                </span>
                <span className="font-terminal text-xs text-[#8b9aa1]">
                  {dailyCase.dateUtc} UTC
                </span>
              </div>

              <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                SIGNAL LOST
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#b2c0c6] sm:text-base">
                Every 24 hours at 00:00 UTC, all operatives receive the same
                intercepted incident file. Analyze physical evidence, question
                witness alibis, expose the hidden contradiction, and deduce the
                truth.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded border border-[#283338] bg-[#0d1012] p-3.5">
                  <p className="font-terminal text-[10px] tracking-wider text-[#8b9aa1] uppercase">
                    TODAY’S TRANSMISSION
                  </p>
                  <p className="mt-1 text-base font-semibold text-white">
                    {dailyCase.caseNumber}: {dailyCase.title}
                  </p>
                  <p className="font-terminal mt-1 text-xs text-amber-400">
                    Case Tier: {dailyCase.difficulty}
                  </p>
                </div>

                <div className="rounded border border-[#283338] bg-[#0d1012] p-3.5">
                  <p className="font-terminal text-[10px] tracking-wider text-[#8b9aa1] uppercase">
                    YOUR ADAPTIVE CLEARANCE
                  </p>
                  <p className="mt-1 text-base font-semibold text-emerald-300">
                    {difficultyConfig.level}
                  </p>
                  <p className="mt-1 text-xs text-[#8b9aa1]">
                    {difficultyConfig.description}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded border border-[#283338] bg-[#0d1012] p-4">
                <p className="font-terminal text-[10px] tracking-wider text-[#8b9aa1] uppercase">
                  VERIFIED SCORING PROTOCOL (MAX 100 PTS)
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                  <div className="rounded border border-[#232d32] bg-[#14191c] p-2.5">
                    <span className="font-terminal font-bold text-emerald-400">
                      +50 PTS
                    </span>
                    <p className="mt-0.5 text-[#b2c0c6]">Final Deduction</p>
                  </div>
                  <div className="rounded border border-[#232d32] bg-[#14191c] p-2.5">
                    <span className="font-terminal font-bold text-emerald-400">
                      +25 PTS
                    </span>
                    <p className="mt-0.5 text-[#b2c0c6]">Evidence Review</p>
                  </div>
                  <div className="rounded border border-[#232d32] bg-[#14191c] p-2.5">
                    <span className="font-terminal font-bold text-emerald-400">
                      +15 PTS
                    </span>
                    <p className="mt-0.5 text-[#b2c0c6]">Contradiction Found</p>
                  </div>
                  <div className="rounded border border-[#232d32] bg-[#14191c] p-2.5">
                    <span className="font-terminal font-bold text-emerald-400">
                      +10 PTS
                    </span>
                    <p className="mt-0.5 text-[#b2c0c6]">Hint-Free Bonus</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                {progress.completed ? (
                  <button
                    type="button"
                    onClick={() => handleNavigate('results')}
                    className="font-terminal cursor-pointer rounded border border-emerald-500/60 bg-emerald-500/20 px-5 py-2.5 text-xs font-semibold tracking-wider text-emerald-300 uppercase transition hover:bg-emerald-500/30"
                  >
                    Open Today’s Debrief →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleNavigate('briefing')}
                    className="font-terminal cursor-pointer rounded border border-emerald-500/60 bg-emerald-500/20 px-5 py-2.5 text-xs font-semibold tracking-wider text-emerald-300 uppercase transition hover:bg-emerald-500/30"
                  >
                    Begin Investigation →
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleNavigate('stats')}
                  className="font-terminal cursor-pointer rounded border border-[#324047] bg-[#0d1012] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#cbd5db] uppercase transition hover:border-[#4b5d66] hover:text-white"
                >
                  Operative Stats
                </button>
              </div>
            </div>
          </section>
        ) : null}

        {screen === 'briefing' ? (
          <section className="space-y-5">
            <div className="rounded-lg border border-[#283338] bg-[#14191c] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#283338] pb-3">
                <div>
                  <p className="font-terminal text-xs tracking-widest text-amber-400 uppercase">
                    INCIDENT BRIEFING // {dailyCase.caseNumber}
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-white">
                    {dailyCase.title}
                  </h2>
                </div>
                <span className="font-terminal rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300 uppercase">
                  {dailyCase.difficulty} Case
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded border border-[#283338] bg-[#0d1012] p-3">
                  <p className="font-terminal text-[10px] text-[#8b9aa1] uppercase">
                    LOCATION
                  </p>
                  <p className="mt-1 text-xs font-medium text-white sm:text-sm">
                    {dailyCase.location}
                  </p>
                </div>
                <div className="rounded border border-[#283338] bg-[#0d1012] p-3">
                  <p className="font-terminal text-[10px] text-[#8b9aa1] uppercase">
                    INCIDENT WINDOW
                  </p>
                  <p className="font-terminal mt-1 text-xs font-medium text-white sm:text-sm">
                    {dailyCase.timeWindow}
                  </p>
                </div>
                <div className="rounded border border-[#283338] bg-[#0d1012] p-3">
                  <p className="font-terminal text-[10px] text-[#8b9aa1] uppercase">
                    DOSSIER SIZE
                  </p>
                  <p className="font-terminal mt-1 text-xs font-medium text-emerald-300 sm:text-sm">
                    {dailyCase.items.length} Verified Records
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded border border-[#283338] bg-[#0d1012] p-4">
                <p className="font-terminal mb-2 text-[11px] tracking-wider text-emerald-400 uppercase">
                  DISPATCH SUMMARY
                </p>
                <p className="text-sm leading-relaxed text-[#dbe5e9] sm:text-base">
                  {dailyCase.briefing}
                </p>
              </div>

              <div className="mt-5 rounded border border-[#283338] bg-[#0d1012] p-4">
                <p className="font-terminal mb-2 text-[11px] tracking-wider text-[#8b9aa1] uppercase">
                  INVESTIGATION WORKFLOW
                </p>
                <ol className="space-y-1.5 text-xs text-[#b2c0c6] sm:text-sm">
                  <li>
                    <span className="font-terminal text-emerald-400">01.</span>{' '}
                    Inspect every Evidence Card, Witness Statement, and Timeline
                    Record in the Dossier.
                  </li>
                  <li>
                    <span className="font-terminal text-emerald-400">02.</span>{' '}
                    Cross-check two conflicting items to expose the false alibi
                    or tampered claim.
                  </li>
                  <li>
                    <span className="font-terminal text-emerald-400">03.</span>{' '}
                    Lock in your final logical deduction before 00:00 UTC.
                  </li>
                </ol>
              </div>

              <div className="mt-5 flex flex-wrap justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleNavigate('intro')}
                  className="font-terminal cursor-pointer rounded border border-[#324047] bg-[#0d1012] px-4 py-2 text-xs text-[#cbd5db] uppercase hover:text-white"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate('investigation')}
                  className="font-terminal cursor-pointer rounded border border-emerald-500/60 bg-emerald-500/20 px-5 py-2.5 text-xs font-semibold tracking-wider text-emerald-300 uppercase transition hover:bg-emerald-500/30"
                >
                  Open Evidence Dossier →
                </button>
              </div>
            </div>
          </section>
        ) : null}

        {screen === 'investigation' ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#283338] bg-[#14191c] p-4">
              <div>
                <p className="font-terminal text-xs tracking-wider text-emerald-400 uppercase">
                  EVIDENCE INVESTIGATION
                </p>
                <p className="mt-0.5 text-xs text-[#9fb0b7]">
                  Open each dossier record to analyze it. Analyzed:{' '}
                  <span className="font-terminal font-semibold text-white">
                    {progress.inspectedIds.length} / {dailyCase.items.length}
                  </span>{' '}
                  (worth{' '}
                  <span className="font-terminal text-emerald-300">
                    +{currentEvidencePoints}/25 pts
                  </span>
                  )
                </p>
              </div>

              {!progress.completed ? (
                <button
                  type="button"
                  onClick={() => handleNavigate('contradiction')}
                  className="font-terminal cursor-pointer rounded border border-emerald-500/60 bg-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-300 uppercase hover:bg-emerald-500/30"
                >
                  Cross-Check Contradiction →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNavigate('results')}
                  className="font-terminal cursor-pointer rounded border border-emerald-500/60 bg-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-300 uppercase hover:bg-emerald-500/30"
                >
                  ← Return to Debrief
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {FILTER_TABS.map((tab) => {
                const count =
                  tab.id === 'all'
                    ? dailyCase.items.length
                    : dailyCase.items.filter((i) => i.category === tab.id)
                        .length;
                const active = filterTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterTab(tab.id)}
                    className={`font-terminal cursor-pointer rounded border px-3 py-1.5 text-xs uppercase transition ${
                      active
                        ? 'border-emerald-400/70 bg-emerald-500/20 font-semibold text-emerald-300'
                        : 'border-[#283338] bg-[#14191c] text-[#8b9aa1] hover:text-white'
                    }`}
                  >
                    {tab.label} ({count})
                  </button>
                );
              })}
            </div>

            <div className="grid gap-3">
              {filteredItems.map((item) => (
                <DossierCard
                  key={item.id}
                  item={item}
                  inspected={progress.inspectedIds.includes(item.id)}
                  expanded={expandedItemId === item.id}
                  onInspect={handleToggleInspect}
                />
              ))}
            </div>

            {!progress.completed ? (
              <div className="rounded-lg border border-[#283338] bg-[#14191c] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-terminal text-xs font-semibold tracking-wider text-amber-400 uppercase">
                      TACTICAL FIELD HINTS ({hintsRemaining} REMAINING FOR{' '}
                      {progress.assignedDifficulty.toUpperCase()})
                    </p>
                    <p className="mt-0.5 text-xs text-[#8b9aa1]">
                      Requesting a hint forfeits the +10 Hint-Free Completion
                      bonus.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={busy || hintsRemaining === 0}
                    onClick={() => void requestHint()}
                    className="font-terminal cursor-pointer rounded border border-amber-500/50 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-300 uppercase transition hover:bg-amber-500/25 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {hintsRemaining === 0
                      ? difficultyConfig.maxHints === 0
                        ? 'Ghost Protocol: 0 Hints'
                        : 'No Hints Left'
                      : 'Decrypt Hint'}
                  </button>
                </div>

                {progress.revealedHints.length > 0 ? (
                  <div className="mt-3 space-y-2 border-t border-[#283338] pt-3">
                    {progress.revealedHints.map((hint, index) => (
                      <div
                        key={hint}
                        className="rounded border border-amber-500/30 bg-[#0d1012] px-3 py-2 text-xs text-amber-200 sm:text-sm"
                      >
                        <span className="font-terminal mr-2 font-bold text-amber-400">
                          HINT {index + 1}:
                        </span>
                        {hint}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>
        ) : null}

        {screen === 'contradiction' && !progress.completed ? (
          <section className="space-y-4">
            <div className="rounded-lg border border-[#283338] bg-[#14191c] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-terminal text-xs tracking-widest text-amber-400 uppercase">
                    CONTRADICTION CROSS-CHECK
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-white">
                    Select Two Conflicting Records
                  </h2>
                </div>
                <span className="font-terminal rounded border border-[#324047] bg-[#0d1012] px-3 py-1 text-xs text-[#cbd5db]">
                  Attempts: {progress.contradictionAttempts} /{' '}
                  {MAX_CONTRADICTION_ATTEMPTS}
                </span>
              </div>

              <p className="mt-2 text-sm text-[#9fb0b7]">
                One witness statement or claim directly conflicts with a
                verified log or physical record. Select the{' '}
                <strong className="text-white">2 dossier items</strong> that
                cannot both be true. (1st try: +15 pts, 2nd: +10 pts, 3rd: +5
                pts)
              </p>

              {progress.contradictionSolved && progress.solvedPair ? (
                <div className="mt-4 rounded border border-emerald-500/60 bg-emerald-500/15 p-4">
                  <p className="font-terminal text-xs font-bold text-emerald-300 uppercase">
                    ● CONTRADICTION VERIFIED: {progress.solvedPair[0]} ↔{' '}
                    {progress.solvedPair[1]} (+{progress.contradictionScore} PTS)
                  </p>
                  <p className="mt-1 text-sm text-emerald-100">
                    The conflicting records are confirmed. Proceed to final
                    deduction when ready.
                  </p>
                </div>
              ) : null}

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {dailyCase.items.map((item) => {
                  const isSelected = selectedPair.includes(item.id);
                  const isSolvedItem =
                    progress.solvedPair?.includes(item.id) ?? false;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={
                        progress.contradictionSolved ||
                        progress.contradictionAttempts >=
                          MAX_CONTRADICTION_ATTEMPTS
                      }
                      onClick={() => handleTogglePairItem(item.id)}
                      className={`cursor-pointer rounded-lg border p-3.5 text-left transition disabled:cursor-default ${
                        isSolvedItem
                          ? 'border-emerald-400 bg-emerald-500/15'
                          : isSelected
                            ? 'border-amber-400 bg-amber-500/15'
                            : 'border-[#283338] bg-[#0d1012] hover:border-[#3c4c53]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-terminal text-xs font-bold text-white">
                          {item.id} — {item.title}
                        </span>
                        <span className="font-terminal text-[10px] text-[#8b9aa1] uppercase">
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#b2c0c6]">
                        {item.detail}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#283338] pt-4">
                <div className="font-terminal text-xs text-[#8b9aa1]">
                  Selected:{' '}
                  <span className="text-white">
                    {selectedPair.length === 0
                      ? 'None'
                      : selectedPair.join(' ↔ ')}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {!progress.contradictionSolved &&
                  progress.contradictionAttempts <
                    MAX_CONTRADICTION_ATTEMPTS ? (
                    <button
                      type="button"
                      disabled={busy || selectedPair.length !== 2}
                      onClick={() => void handleCrossCheck()}
                      className="font-terminal cursor-pointer rounded border border-amber-500/60 bg-amber-500/20 px-4 py-2 text-xs font-semibold text-amber-300 uppercase transition hover:bg-amber-500/30 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {busy ? 'Checking...' : 'Cross-Check Pair'}
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => handleNavigate('submit')}
                    className="font-terminal cursor-pointer rounded border border-emerald-500/60 bg-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-300 uppercase hover:bg-emerald-500/30"
                  >
                    Proceed to Final Deduction →
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {screen === 'submit' && !progress.completed ? (
          <section className="space-y-4">
            <div className="rounded-lg border border-[#283338] bg-[#14191c] p-5 sm:p-6">
              <p className="font-terminal text-xs tracking-widest text-emerald-400 uppercase">
                FINAL DEDUCTION SUBMISSION
              </p>
              <h2 className="mt-1.5 text-xl font-bold text-white sm:text-2xl">
                {dailyCase.question}
              </h2>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded border border-[#283338] bg-[#0d1012] p-3 text-center">
                <div>
                  <p className="font-terminal text-[10px] text-[#8b9aa1] uppercase">
                    FILES ANALYZED
                  </p>
                  <p className="font-terminal mt-0.5 text-xs font-bold text-white sm:text-sm">
                    {progress.inspectedIds.length}/{dailyCase.items.length} (+
                    {currentEvidencePoints} pts)
                  </p>
                </div>
                <div>
                  <p className="font-terminal text-[10px] text-[#8b9aa1] uppercase">
                    CONTRADICTION
                  </p>
                  <p
                    className={`font-terminal mt-0.5 text-xs font-bold sm:text-sm ${
                      progress.contradictionSolved
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {progress.contradictionSolved
                      ? `EXPOSED (+${progress.contradictionScore})`
                      : 'UNVERIFIED'}
                  </p>
                </div>
                <div>
                  <p className="font-terminal text-[10px] text-[#8b9aa1] uppercase">
                    HINT-FREE
                  </p>
                  <p
                    className={`font-terminal mt-0.5 text-xs font-bold sm:text-sm ${
                      progress.hintsUsed === 0
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {progress.hintsUsed === 0 ? '+10 BONUS' : 'USED'}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                {dailyCase.options.map((option) => {
                  const chosen = selectedOption === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setSelectedOption(option.id);
                        setConfirmReady(false);
                      }}
                      className={`w-full cursor-pointer rounded-lg border p-4 text-left transition ${
                        chosen
                          ? 'border-emerald-400 bg-emerald-500/15'
                          : 'border-[#283338] bg-[#0d1012] hover:border-[#3c4c53]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`font-terminal mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border text-xs font-bold ${
                            chosen
                              ? 'border-emerald-400 bg-emerald-400 text-[#0d1012]'
                              : 'border-[#324047] bg-[#14191c] text-white'
                          }`}
                        >
                          {option.id}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-white sm:text-base">
                            {option.label}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#9fb0b7] sm:text-sm">
                            {option.description}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#283338] pt-4">
                <button
                  type="button"
                  onClick={() => handleNavigate('contradiction')}
                  className="font-terminal cursor-pointer rounded border border-[#324047] bg-[#0d1012] px-4 py-2 text-xs text-[#cbd5db] uppercase hover:text-white"
                >
                  ← Review Cross-Check
                </button>

                <button
                  type="button"
                  disabled={!selectedOption || busy}
                  onClick={() => void handleConfirmSubmission()}
                  className={`font-terminal cursor-pointer rounded border px-5 py-2.5 text-xs font-semibold tracking-wider uppercase transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    confirmReady
                      ? 'border-red-400 bg-red-500/25 text-red-200 hover:bg-red-500/35'
                      : 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                  }`}
                >
                  {busy
                    ? 'Transmitting...'
                    : confirmReady
                      ? `Confirm Lock-In [${selectedOption}]`
                      : 'Submit Final Deduction'}
                </button>
              </div>
            </div>
          </section>
        ) : null}

        {screen === 'results' && progress.completed && resolution ? (
          <ResultsView
            dailyCase={dailyCase}
            progress={progress}
            resolution={resolution}
            stats={stats}
            initialNextResetMs={nextResetMs}
            onViewStats={() => handleNavigate('stats')}
          />
        ) : null}

        {screen === 'stats' ? (
          <StatsView
            stats={stats}
            completedToday={progress.completed}
            onReturnToCase={() =>
              handleNavigate(progress.completed ? 'results' : 'briefing')
            }
          />
        ) : null}
      </main>
    </div>
  );
};

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
