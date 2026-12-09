import { getDifficultyConfig } from '../../shared/daily';
import { DIFFICULTY_LEVELS } from '../../shared/types';
import type { PlayerStats } from '../../shared/types';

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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#283338] bg-[#14191c] p-5">
        <div>
          <p className="font-terminal text-xs tracking-widest text-emerald-400 uppercase">
            OPERATIVE DOSSIER
          </p>
          <h2 className="mt-1 text-2xl font-bold text-white">
            u/{stats.username}
          </h2>
          <p className="mt-1 text-xs text-[#9fb0b7]">
            {activeConfig.clearanceLabel} — {activeConfig.description}
          </p>
        </div>

        <button
          type="button"
          onClick={onReturnToCase}
          className="font-terminal cursor-pointer rounded border border-emerald-500/60 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 uppercase transition hover:bg-emerald-500/25"
        >
          {completedToday ? 'View Today’s Debrief' : 'Return to Active Case'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[#283338] bg-[#14191c] p-4">
          <p className="font-terminal text-[10px] tracking-wider text-[#8b9aa1] uppercase">
            CURRENT STREAK
          </p>
          <p className="font-terminal mt-1 text-2xl font-bold text-emerald-400">
            {stats.currentStreak}
            <span className="ml-1 text-xs text-[#8b9aa1]">DAYS</span>
          </p>
        </div>

        <div className="rounded-lg border border-[#283338] bg-[#14191c] p-4">
          <p className="font-terminal text-[10px] tracking-wider text-[#8b9aa1] uppercase">
            LONGEST STREAK
          </p>
          <p className="font-terminal mt-1 text-2xl font-bold text-white">
            {stats.longestStreak}
            <span className="ml-1 text-xs text-[#8b9aa1]">DAYS</span>
          </p>
        </div>

        <div className="rounded-lg border border-[#283338] bg-[#14191c] p-4">
          <p className="font-terminal text-[10px] tracking-wider text-[#8b9aa1] uppercase">
            ACCURACY
          </p>
          <p className="font-terminal mt-1 text-2xl font-bold text-white">
            {stats.accuracy}%
          </p>
        </div>

        <div className="rounded-lg border border-[#283338] bg-[#14191c] p-4">
          <p className="font-terminal text-[10px] tracking-wider text-[#8b9aa1] uppercase">
            CASES SOLVED
          </p>
          <p className="font-terminal mt-1 text-2xl font-bold text-white">
            {stats.totalCasesSolved}
            <span className="ml-1 text-xs text-[#8b9aa1]">
              / {stats.totalCasesAttempted}
            </span>
          </p>
        </div>

        <div className="rounded-lg border border-[#283338] bg-[#14191c] p-4">
          <p className="font-terminal text-[10px] tracking-wider text-[#8b9aa1] uppercase">
            TOTAL POINTS
          </p>
          <p className="font-terminal mt-1 text-2xl font-bold text-amber-400">
            {stats.totalPoints}
          </p>
        </div>

        <div className="rounded-lg border border-[#283338] bg-[#14191c] p-4">
          <p className="font-terminal text-[10px] tracking-wider text-[#8b9aa1] uppercase">
            HINTS USED
          </p>
          <p className="font-terminal mt-1 text-2xl font-bold text-white">
            {stats.totalHintsUsed}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-[#283338] bg-[#14191c] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-terminal text-xs font-semibold tracking-wider text-emerald-400 uppercase">
            ADAPTIVE DIFFICULTY LADDER
          </h3>
          <span className="font-terminal text-[11px] text-[#8b9aa1]">
            Updates automatically for future daily cases
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {DIFFICULTY_LEVELS.map((tier, index) => {
            const active = tier === stats.difficultyLevel;
            return (
              <div
                key={tier}
                className={`rounded border px-2 py-2.5 text-center ${
                  active
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                    : 'border-[#283338] bg-[#0d1012] text-[#8b9aa1]'
                }`}
              >
                <p className="font-terminal text-[10px]">TIER {index + 1}</p>
                <p className="font-terminal mt-0.5 text-[11px] font-bold uppercase sm:text-xs">
                  {tier}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg border border-[#283338] bg-[#14191c] p-5">
        <h3 className="font-terminal text-xs font-semibold tracking-wider text-[#8b9aa1] uppercase">
          RECENT TRANSMISSION LOG
        </h3>

        {stats.recentHistory.length === 0 ? (
          <p className="mt-3 text-sm text-[#8b9aa1]">
            No completed transmissions recorded yet. Solve today’s case to
            establish your operational record.
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {stats.recentHistory.map((entry) => (
              <div
                key={`${entry.dateUtc}-${entry.caseId}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#283338] bg-[#0d1012] px-3.5 py-2.5"
              >
                <div>
                  <p className="text-sm font-medium text-white">
                    {entry.caseTitle}
                  </p>
                  <p className="font-terminal text-[11px] text-[#8b9aa1]">
                    {entry.dateUtc} UTC • {entry.difficulty} • Hints:{' '}
                    {entry.hintsUsed}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`font-terminal rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      entry.solved
                        ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                        : 'border-red-500/50 bg-red-500/10 text-red-300'
                    }`}
                  >
                    {entry.solved ? 'SOLVED' : 'MISSED'}
                  </span>
                  <span className="font-terminal text-sm font-bold text-white">
                    {entry.score} pts
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
