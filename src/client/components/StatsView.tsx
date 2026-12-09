import { getDifficultyConfig } from '../../shared/daily';
import { DIFFICULTY_LEVELS } from '../../shared/types';
import type { PlayerStats } from '../../shared/types';
import { ClassifiedStamp } from './SignalVisuals';

type StatsViewProps = {
  stats: PlayerStats;
  onReturnToCase: () => void;
  completedToday: boolean;
};

export const StatsView = ({
  stats,
  onReturnToCase,
  completedToday,
}: StatsViewProps) => {
  const activeConfig = getDifficultyConfig(stats.difficultyLevel);
  const currentTierIndex = DIFFICULTY_LEVELS.indexOf(stats.difficultyLevel);

  return (
    <section className="animate-reveal space-y-5">
      <div className="dossier-surface flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#2f453b] p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="font-terminal text-[11px] tracking-[0.2em] text-emerald-400 uppercase">
              OPERATIVE PERSONNEL DOSSIER
            </p>
            <ClassifiedStamp label={stats.difficultyLevel} tone="signal" />
          </div>
          <h2 className="font-editorial mt-2 text-2xl font-bold text-white sm:text-3xl">
            u/{stats.username}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#b9c5bf] sm:text-sm">
            {activeConfig.clearanceLabel} — {activeConfig.description}
          </p>
        </div>

        <button
          type="button"
          onClick={onReturnToCase}
          className="phosphor-glow font-terminal cursor-pointer rounded border border-emerald-400/70 bg-emerald-500/20 px-4 py-2.5 text-xs font-bold tracking-wider text-emerald-200 uppercase transition hover:bg-emerald-500/30"
        >
          {completedToday ? 'View Today’s Debrief' : 'Return to Case'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="dossier-surface rounded-lg border border-[#242f34] p-4">
          <p className="font-terminal text-[10px] tracking-[0.16em] text-[#7d8b85] uppercase">
            CURRENT STREAK
          </p>
          <p className="font-terminal mt-1.5 text-2xl font-bold text-emerald-400">
            {stats.currentStreak}
            <span className="ml-1.5 text-xs text-[#7d8b85]">DAYS</span>
          </p>
        </div>

        <div className="dossier-surface rounded-lg border border-[#242f34] p-4">
          <p className="font-terminal text-[10px] tracking-[0.16em] text-[#7d8b85] uppercase">
            LONGEST STREAK
          </p>
          <p className="font-terminal mt-1.5 text-2xl font-bold text-white">
            {stats.longestStreak}
            <span className="ml-1.5 text-xs text-[#7d8b85]">DAYS</span>
          </p>
        </div>

        <div className="dossier-surface rounded-lg border border-[#242f34] p-4">
          <p className="font-terminal text-[10px] tracking-[0.16em] text-[#7d8b85] uppercase">
            DEDUCTION ACCURACY
          </p>
          <p className="font-terminal mt-1.5 text-2xl font-bold text-white">
            {stats.accuracy}%
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#07090a]">
            <div
              style={{ width: `${stats.accuracy}%` }}
              className="h-full rounded-full bg-emerald-400"
            />
          </div>
        </div>

        <div className="dossier-surface rounded-lg border border-[#242f34] p-4">
          <p className="font-terminal text-[10px] tracking-[0.16em] text-[#7d8b85] uppercase">
            CASES SOLVED
          </p>
          <p className="font-terminal mt-1.5 text-2xl font-bold text-white">
            {stats.totalCasesSolved}
            <span className="ml-1 text-xs text-[#7d8b85]">
              / {stats.totalCasesAttempted}
            </span>
          </p>
        </div>

        <div className="dossier-surface rounded-lg border border-[#242f34] p-4">
          <p className="font-terminal text-[10px] tracking-[0.16em] text-[#7d8b85] uppercase">
            TOTAL POINTS
          </p>
          <p className="font-terminal mt-1.5 text-2xl font-bold text-amber-400">
            {stats.totalPoints}
          </p>
        </div>

        <div className="dossier-surface rounded-lg border border-[#242f34] p-4">
          <p className="font-terminal text-[10px] tracking-[0.16em] text-[#7d8b85] uppercase">
            HINTS DECRYPTED
          </p>
          <p className="font-terminal mt-1.5 text-2xl font-bold text-white">
            {stats.totalHintsUsed}
          </p>
        </div>
      </div>

      <div className="dossier-surface rounded-lg border border-[#242f34] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-terminal text-xs font-bold tracking-[0.18em] text-emerald-400 uppercase">
            ADAPTIVE DIFFICULTY LADDER
          </h3>
          <span className="font-terminal text-[11px] text-[#7d8b85]">
            Calibrates future daily transmissions
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {DIFFICULTY_LEVELS.map((tier, index) => {
            const active = tier === stats.difficultyLevel;
            const unlocked = index <= currentTierIndex;
            return (
              <div
                key={tier}
                className={`rounded border px-2.5 py-3 text-center transition ${
                  active
                    ? 'phosphor-glow border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : unlocked
                      ? 'border-[#2f453b] bg-[#111619] text-[#b9c5bf]'
                      : 'border-[#242f34] bg-[#07090a] text-[#5b6963]'
                }`}
              >
                <p className="font-terminal text-[10px]">TIER 0{index + 1}</p>
                <p className="font-terminal mt-0.5 text-xs font-bold uppercase">
                  {tier}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="dossier-surface rounded-lg border border-[#242f34] p-5">
        <h3 className="font-terminal text-xs font-bold tracking-[0.18em] text-[#7d8b85] uppercase">
          RECENT TRANSMISSION ARCHIVE
        </h3>

        {stats.recentHistory.length === 0 ? (
          <p className="mt-3 text-sm text-[#7d8b85]">
            No completed transmissions recorded yet. Complete today’s case to
            initialize your operational record.
          </p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {stats.recentHistory.map((entry) => (
              <div
                key={`${entry.dateUtc}-${entry.caseId}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#242f34] bg-[#07090a]/90 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">
                    {entry.caseTitle}
                  </p>
                  <p className="font-terminal mt-0.5 text-[11px] text-[#7d8b85]">
                    {entry.dateUtc} UTC • {entry.difficulty} • Hints:{' '}
                    {entry.hintsUsed} • Contradiction:{' '}
                    {entry.contradictionSolved ? 'Yes' : 'No'}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <ClassifiedStamp
                    label={entry.solved ? 'SOLVED' : 'MISSED'}
                    tone={entry.solved ? 'signal' : 'crimson'}
                  />
                  <span className="font-terminal text-sm font-bold text-white">
                    {entry.score}
                    <span className="text-[11px] text-[#7d8b85]">/100</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
