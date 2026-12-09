import './index.css';

import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { OptionId } from '../shared/types';
import { BriefingView } from './components/BriefingView';
import { ContradictionView } from './components/ContradictionView';
import { IntroView } from './components/IntroView';
import { InvestigationView } from './components/InvestigationView';
import { ResultsView } from './components/ResultsView';
import { SignalWaveform } from './components/SignalVisuals';
import { StatsView } from './components/StatsView';
import { SubmitView } from './components/SubmitView';
import { TopNav } from './components/TopNav';
import { useSignalLost } from './hooks/useSignalLost';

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

  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [selectedPair, setSelectedPair] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<OptionId | null>(null);
  const [confirmReady, setConfirmReady] = useState(false);

  if (loading) {
    return (
      <div className="intel-grid-bg relative flex min-h-screen items-center justify-center p-6 text-[#ecefe9]">
        <div className="scanline-overlay absolute inset-0" />
        <div className="dossier-surface relative z-10 flex flex-col items-center gap-3 rounded-lg border border-[#2f453b] px-7 py-6 text-center">
          <SignalWaveform tone="signal" bars={12} />
          <p className="font-terminal text-xs font-bold tracking-[0.22em] text-emerald-400 uppercase">
            ACQUIRING ENCRYPTED CARRIER...
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="intel-grid-bg relative flex min-h-screen items-center justify-center p-6 text-[#ecefe9]">
        <div className="scanline-overlay absolute inset-0" />
        <div className="dossier-surface relative z-10 max-w-md rounded-lg border border-red-500/50 p-6 text-center">
          <p className="font-terminal text-xs font-bold tracking-[0.2em] text-red-400 uppercase">
            SIGNAL LINK INTERRUPTED
          </p>
          <p className="mt-2 text-sm text-[#b9c5bf]">
            {error ?? 'Failed to initialize SIGNAL LOST.'}
          </p>
          <button
            type="button"
            onClick={() => void reload()}
            className="phosphor-glow font-terminal mt-4 cursor-pointer rounded border border-emerald-400/70 bg-emerald-500/20 px-4 py-2.5 text-xs font-bold tracking-wider text-emerald-200 uppercase hover:bg-emerald-500/30"
          >
            Re-establish Connection
          </button>
        </div>
      </div>
    );
  }

  const { dailyCase, progress, stats, difficultyConfig, resolution, nextResetMs } =
    data;

  const handleNavigate = (next: typeof screen) => {
    clearFeedback();
    setConfirmReady(false);
    setScreen(next);
  };

  const handleToggleFlag = (itemId: string) => {
    setFlaggedIds((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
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

  return (
    <div className="intel-grid-bg relative min-h-screen text-[#ecefe9]">
      <TopNav
        screen={screen}
        onNavigate={handleNavigate}
        caseNumber={dailyCase.caseNumber}
        dateUtc={dailyCase.dateUtc}
        username={stats.username}
        difficultyLevel={stats.difficultyLevel}
        completed={progress.completed}
      />

      <main className="mx-auto max-w-5xl px-3 py-5 sm:px-5 sm:py-7">
        {feedbackMessage ? (
          <div
            role="status"
            className={`animate-reveal mb-4 rounded-lg border px-4 py-3 text-sm ${
              feedbackMessage.tone === 'success'
                ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100'
                : feedbackMessage.tone === 'warn'
                  ? 'border-amber-400/60 bg-amber-500/15 text-amber-100'
                  : 'border-red-400/60 bg-red-500/15 text-red-100'
            }`}
          >
            {feedbackMessage.text}
          </div>
        ) : null}

        {screen === 'intro' ? (
          <IntroView
            dailyCase={dailyCase}
            difficultyConfig={difficultyConfig}
            progress={progress}
            onStart={() => handleNavigate('briefing')}
            onViewDebrief={() => handleNavigate('results')}
            onViewStats={() => handleNavigate('stats')}
          />
        ) : null}

        {screen === 'briefing' ? (
          <BriefingView
            dailyCase={dailyCase}
            progress={progress}
            onBack={() => handleNavigate('intro')}
            onEnterInvestigation={() => handleNavigate('investigation')}
          />
        ) : null}

        {screen === 'investigation' ? (
          <InvestigationView
            dailyCase={dailyCase}
            progress={progress}
            difficultyConfig={difficultyConfig}
            busy={busy}
            flaggedIds={flaggedIds}
            onToggleFlag={handleToggleFlag}
            onInspect={(itemId) => void inspectItem(itemId)}
            onRequestHint={requestHint}
            onProceedToCrossCheck={() => handleNavigate('contradiction')}
            onReturnToDebrief={() => handleNavigate('results')}
          />
        ) : null}

        {screen === 'contradiction' && !progress.completed ? (
          <ContradictionView
            dailyCase={dailyCase}
            progress={progress}
            selectedPair={selectedPair}
            flaggedIds={flaggedIds}
            busy={busy}
            onTogglePairItem={handleTogglePairItem}
            onCrossCheck={handleCrossCheck}
            onBackToDossier={() => handleNavigate('investigation')}
            onProceedToSubmit={() => handleNavigate('submit')}
          />
        ) : null}

        {screen === 'submit' && !progress.completed ? (
          <SubmitView
            dailyCase={dailyCase}
            progress={progress}
            selectedOption={selectedOption}
            confirmReady={confirmReady}
            busy={busy}
            onSelectOption={(optionId) => {
              setSelectedOption(optionId);
              setConfirmReady(false);
            }}
            onCancelConfirm={() => setConfirmReady(false)}
            onConfirmSubmit={handleConfirmSubmission}
            onBackToCrossCheck={() => handleNavigate('contradiction')}
          />
        ) : null}

        {screen === 'results' && progress.completed && resolution ? (
          <ResultsView
            dailyCase={dailyCase}
            progress={progress}
            resolution={resolution}
            stats={stats}
            initialNextResetMs={nextResetMs}
            onViewStats={() => handleNavigate('stats')}
            onReviewDossier={() => handleNavigate('investigation')}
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
