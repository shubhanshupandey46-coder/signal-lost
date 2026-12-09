import { useEffect, useState } from 'react';
import { showToast } from '@devvit/web/client';
import type {
  CaseResolution,
  DailyProgress,
  PlayerStats,
  PublicDailyCase,
} from '../../shared/types';

type ResultsViewProps = {
  dailyCase: PublicDailyCase;
  progress: DailyProgress;
  resolution: CaseResolution;
  stats: PlayerStats;
  initialNextResetMs: number;
  onViewStats: () => void;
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

export const ResultsView = ({
  dailyCase,
  progress,
  resolution,
  stats,
  initialNextResetMs,
  onViewStats,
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

  const handleCopyDebrief = async () => {
    const shareLines = [
      `SIGNAL LOST — ${dailyCase.caseNumber} (${dailyCase.dateUtc} UTC)`,
      `Status: ${isCorrect ? 'SIGNAL RESTORED' : 'SIGNAL CORRUPTED'} | Score: ${breakdown.total}/100`,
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

  return (
    <div className="space-y-5">
      <div
        className={`rounded-lg border p-5 ${
          isCorrect
            ? 'border-emerald-500/60 bg-emerald-500/10'
            : 'border-red-500/60 bg-red-500/10'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p
              className={`font-terminal text-xs font-semibold tracking-widest uppercase ${
                isCorrect ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {isCorrect ? '● SIGNAL RESTORED' : '▲ SIGNAL CORRUPTED'}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white">
              {dailyCase.caseNumber}: {dailyCase.title}
            </h2>
          </div>

          <div className="rounded border border-[#283338] bg-[#0d1012] px-4 py-2 text-right">
            <p className="font-terminal text-[10px] tracking-wider text-[#8b9aa1] uppercase">
              TOTAL SCORE
            </p>
            <p className="font-terminal text-2xl font-bold text-white">
              {breakdown.total}
              <span className="text-sm text-[#8b9aa1]">/100</span>
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded border border-[#283338] bg-[#0d1012]/90 p-3">
            <p className="font-terminal text-[10px] text-[#8b9aa1] uppercase">
              Final Deduction
            </p>
            <p className="font-terminal mt-1 text-base font-bold text-white">
              +{breakdown.deduction}
              <span className="text-xs text-[#8b9aa1]"> / 50</span>
            </p>
          </div>
          <div className="rounded border border-[#283338] bg-[#0d1012]/90 p-3">
            <p className="font-terminal text-[10px] text-[#8b9aa1] uppercase">
              Evidence Review
            </p>
            <p className="font-terminal mt-1 text-base font-bold text-white">
              +{breakdown.evidence}
              <span className="text-xs text-[#8b9aa1]"> / 25</span>
            </p>
          </div>
          <div className="rounded border border-[#283338] bg-[#0d1012]/90 p-3">
            <p className="font-terminal text-[10px] text-[#8b9aa1] uppercase">
              Contradiction
            </p>
            <p className="font-terminal mt-1 text-base font-bold text-white">
              +{breakdown.contradiction}
              <span className="text-xs text-[#8b9aa1]"> / 15</span>
            </p>
          </div>
          <div className="rounded border border-[#283338] bg-[#0d1012]/90 p-3">
            <p className="font-terminal text-[10px] text-[#8b9aa1] uppercase">
              Hint-Free Bonus
            </p>
            <p className="font-terminal mt-1 text-base font-bold text-white">
              +{breakdown.hintFree}
              <span className="text-xs text-[#8b9aa1]"> / 10</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-[#283338] bg-[#14191c] p-4">
          <p className="font-terminal text-[11px] tracking-wider text-[#8b9aa1] uppercase">
            YOUR SUBMISSION
          </p>
          <p
            className={`mt-1.5 text-sm font-semibold ${
              isCorrect ? 'text-emerald-300' : 'text-red-300'
            }`}
          >
            {selectedOption
              ? `[${selectedOption.id}] ${selectedOption.label}`
              : 'No selection'}
          </p>
        </div>

        <div className="rounded-lg border border-emerald-500/40 bg-[#14191c] p-4">
          <p className="font-terminal text-[11px] tracking-wider text-emerald-400 uppercase">
            VERIFIED CONCLUSION
          </p>
          <p className="mt-1.5 text-sm font-semibold text-white">
            {correctOption
              ? `[${correctOption.id}] ${correctOption.label}`
              : resolution.correctOptionId}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-[#283338] bg-[#14191c] p-5 space-y-4">
        <div>
          <p className="font-terminal text-xs tracking-wider text-amber-400 uppercase">
            KEY CONTRADICTION: {resolution.contradictionPair[0]} ↔{' '}
            {resolution.contradictionPair[1]}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#d2dde2]">
            {resolution.contradictionExplanation}
          </p>
        </div>

        <div className="border-t border-[#283338] pt-4">
          <p className="font-terminal text-xs tracking-wider text-emerald-400 uppercase">
            FULL ANALYTICAL DEBRIEF
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#d2dde2]">
            {resolution.explanation}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#283338] bg-[#14191c] p-4">
        <div>
          <p className="font-terminal text-[11px] tracking-wider text-[#8b9aa1] uppercase">
            ADAPTIVE CLEARANCE STATUS
          </p>
          <p className="font-terminal mt-1 text-sm font-semibold text-white">
            {rankChanged
              ? `${resolution.previousDifficulty} → ${resolution.newDifficulty}`
              : `Maintained: ${resolution.newDifficulty}`}
          </p>
          <p className="mt-0.5 text-xs text-[#8b9aa1]">
            Applies to tomorrow’s daily transmission. Next case unlocks in{' '}
            <span className="font-terminal text-emerald-300">
              {formatCountdown(remainingMs)} UTC
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleCopyDebrief()}
            className="font-terminal cursor-pointer rounded border border-emerald-500/60 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 uppercase transition hover:bg-emerald-500/25"
          >
            Copy Debrief
          </button>
          <button
            type="button"
            onClick={onViewStats}
            className="font-terminal cursor-pointer rounded border border-[#324047] bg-[#0d1012] px-3.5 py-2 text-xs font-semibold text-white uppercase transition hover:border-[#4b5d66]"
          >
            Operative Stats →
          </button>
        </div>
      </div>
    </div>
  );
};
