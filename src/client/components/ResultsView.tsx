import { useEffect, useState } from 'react';
import { showToast } from '@devvit/web/client';
import type {
  CaseResolution,
  DailyProgress,
  PlayerStats,
  PublicDailyCase,
} from '../../shared/types';
import { ClassifiedStamp, SignalWaveform } from './SignalVisuals';

type ResultsViewProps = {
  dailyCase: PublicDailyCase;
  progress: DailyProgress;
  resolution: CaseResolution;
  stats: PlayerStats;
  initialNextResetMs: number;
  onViewStats: () => void;
  onReviewDossier: () => void;
};

const formatCountdown = (ms: number): string => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(
    2,
    '0'
  );
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
};

const formatClosedUtc = (iso: string | null): string | null => {
  if (!iso) {
    return null;
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm} UTC`;
};

export const ResultsView = ({
  dailyCase,
  progress,
  resolution,
  stats,
  initialNextResetMs,
  onViewStats,
  onReviewDossier,
}: ResultsViewProps) => {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const interval = setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 1000);
    return () => clearInterval(interval);
  }, [initialNextResetMs]);

  const remainingMs = Math.max(0, initialNextResetMs - elapsedMs);

  const breakdown = progress.scoreBreakdown ?? {
    deduction: 0,
    evidence: 0,
    contradiction: 0,
    hintFree: 0,
    total: 0,
  };

  const isCorrect = progress.isCorrect === true;
  const selectedOption = dailyCase.options.find(
    (opt) => opt.id === progress.selectedOptionId
  );
  const correctOption = dailyCase.options.find(
    (opt) => opt.id === resolution.correctOptionId
  );

  const rankChanged =
    resolution.previousDifficulty !== resolution.newDifficulty;
  const closedTimeLabel = formatClosedUtc(progress.completedAt);

  const handleCopyDebrief = async () => {
    const shareLines = [
      `SIGNAL LOST — ${dailyCase.caseNumber} (${dailyCase.dateUtc} UTC)`,
      `Outcome: ${isCorrect ? 'SIGNAL RESTORED' : 'SIGNAL CORRUPTED'} | Score: ${breakdown.total}/100`,
      `Contradiction: ${progress.contradictionSolved ? 'Exposed' : 'Missed'} | Hints: ${progress.hintsUsed}`,
      `Streak: ${stats.currentStreak}d | Clearance: ${stats.difficultyLevel}`,
    ];
    try {
      await navigator.clipboard.writeText(shareLines.join('\n'));
      showToast('Case debrief copied to clipboard');
    } catch {
      showToast('Could not access clipboard in this browser');
    }
  };

  const scoreItems: readonly { label: string; earned: number; max: number }[] =
    [
      { label: 'Final Deduction', earned: breakdown.deduction, max: 50 },
      { label: 'Evidence Review', earned: breakdown.evidence, max: 25 },
      { label: 'Contradiction', earned: breakdown.contradiction, max: 15 },
      { label: 'Hint-Free Bonus', earned: breakdown.hintFree, max: 10 },
    ];

  return (
    <section className="animate-reveal space-y-5">
      <div
        className={`dossier-surface rounded-lg border p-5 sm:p-6 ${
          isCorrect
            ? 'phosphor-glow border-emerald-400/60'
            : 'border-red-500/55'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#242f34] pb-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <SignalWaveform
                tone={isCorrect ? 'signal' : 'crimson'}
                bars={9}
              />
              <ClassifiedStamp
                label={isCorrect ? 'SIGNAL RESTORED' : 'SIGNAL CORRUPTED'}
                tone={isCorrect ? 'signal' : 'crimson'}
              />
            </div>

            <h2 className="font-editorial text-2xl font-bold text-white sm:text-3xl">
              {dailyCase.caseNumber}: {dailyCase.title}
            </h2>
            <p className="font-terminal text-[11px] text-[#7d8b85]">
              {dailyCase.dateUtc} UTC
              {closedTimeLabel ? ` • CLOSED AT ${closedTimeLabel}` : ''} •
              STREAK: {stats.currentStreak} DAY
              {stats.currentStreak === 1 ? '' : 'S'}
            </p>
          </div>

          <div className="rounded-lg border border-[#242f34] bg-[#07090a] px-4 py-3 text-right">
            <p className="font-terminal text-[10px] tracking-[0.18em] text-[#7d8b85] uppercase">
              CASE SCORE
            </p>
            <p
              className={`font-terminal mt-0.5 text-3xl font-bold ${
                isCorrect ? 'text-emerald-300' : 'text-red-300'
              }`}
            >
              {breakdown.total}
              <span className="text-sm text-[#7d8b85]">/100</span>
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {scoreItems.map((metric) => {
            const pct = Math.round((metric.earned / metric.max) * 100);
            return (
              <div
                key={metric.label}
                className="rounded border border-[#242f34] bg-[#07090a]/90 p-3"
              >
                <p className="font-terminal text-[10px] tracking-wider text-[#7d8b85] uppercase">
                  {metric.label}
                </p>
                <p className="font-terminal mt-1 text-base font-bold text-white">
                  +{metric.earned}
                  <span className="text-xs text-[#7d8b85]">
                    {' '}
                    / {metric.max}
                  </span>
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#171d21]">
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-full rounded-full ${
                      metric.earned > 0 ? 'bg-emerald-400' : 'bg-[#2a353b]'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div
          className={`dossier-surface rounded-lg border p-4 ${
            isCorrect ? 'border-emerald-500/40' : 'border-red-500/45'
          }`}
        >
          <p className="font-terminal text-[10px] tracking-[0.18em] text-[#7d8b85] uppercase">
            YOUR FILED VERDICT
          </p>
          <p
            className={`mt-1.5 text-sm font-semibold sm:text-base ${
              isCorrect ? 'text-emerald-300' : 'text-red-300'
            }`}
          >
            {selectedOption
              ? `[${selectedOption.id}] ${selectedOption.label}`
              : 'No selection'}
          </p>
        </div>

        <div className="dossier-surface rounded-lg border border-emerald-500/45 p-4">
          <p className="font-terminal text-[10px] tracking-[0.18em] text-emerald-400 uppercase">
            VERIFIED CONCLUSION
          </p>
          <p className="mt-1.5 text-sm font-semibold text-white sm:text-base">
            {correctOption
              ? `[${correctOption.id}] ${correctOption.label}`
              : resolution.correctOptionId}
          </p>
        </div>
      </div>

      <div className="dossier-surface space-y-4 rounded-lg border border-[#242f34] p-5 sm:p-6">
        <div className="rounded border-l-2 border-amber-400 bg-[#07090a]/85 p-4">
          <p className="font-terminal text-[11px] font-bold tracking-[0.18em] text-amber-400 uppercase">
            EXPOSED CONTRADICTION // {resolution.contradictionPair[0]} ↔{' '}
            {resolution.contradictionPair[1]}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#ecefe9]">
            {resolution.contradictionExplanation}
          </p>
        </div>

        <div className="rounded border-l-2 border-emerald-400 bg-[#07090a]/85 p-4">
          <p className="font-terminal text-[11px] font-bold tracking-[0.18em] text-emerald-400 uppercase">
            DECLASSIFIED ANALYTICAL DEBRIEF
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#ecefe9]">
            {resolution.explanation}
          </p>
        </div>
      </div>

      <div className="dossier-surface flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#2f453b] p-4 sm:p-5">
        <div>
          <p className="font-terminal text-[10px] tracking-[0.18em] text-[#7d8b85] uppercase">
            ADAPTIVE CLEARANCE EVALUATION
          </p>
          <p className="font-terminal mt-1 text-sm font-bold text-white">
            {rankChanged
              ? `${resolution.previousDifficulty} → ${resolution.newDifficulty}`
              : `Rank Maintained: ${resolution.newDifficulty}`}
          </p>
          <p className="mt-1 text-xs text-[#b9c5bf]">
            Next daily transmission unlocks in{' '}
            <span className="font-terminal font-semibold text-emerald-300">
              {formatCountdown(remainingMs)} UTC
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleCopyDebrief()}
            className="phosphor-glow font-terminal cursor-pointer rounded border border-emerald-400/70 bg-emerald-500/20 px-4 py-2.5 text-xs font-bold tracking-wider text-emerald-200 uppercase transition hover:bg-emerald-500/30"
          >
            Copy Debrief
          </button>
          <button
            type="button"
            onClick={onReviewDossier}
            className="font-terminal cursor-pointer rounded border border-[#242f34] bg-[#07090a] px-3.5 py-2.5 text-xs font-semibold text-[#b9c5bf] uppercase hover:border-[#374a44] hover:text-white"
          >
            Review Files
          </button>
          <button
            type="button"
            onClick={onViewStats}
            className="font-terminal cursor-pointer rounded border border-[#2f453b] bg-[#111619] px-3.5 py-2.5 text-xs font-semibold text-white uppercase hover:border-[#4b6b5d]"
          >
            Operative Record →
          </button>
        </div>
      </div>
    </section>
  );
};
