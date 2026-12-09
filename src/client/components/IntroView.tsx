import type {
  DailyProgress,
  DifficultyConfig,
  PublicDailyCase,
} from '../../shared/types';
import {
  ClassifiedStamp,
  RadarReticle,
  SignalWaveform,
} from './SignalVisuals';

type IntroViewProps = {
  dailyCase: PublicDailyCase;
  difficultyConfig: DifficultyConfig;
  progress: DailyProgress;
  onStart: () => void;
  onViewDebrief: () => void;
  onViewStats: () => void;
};

export const IntroView = ({
  dailyCase,
  difficultyConfig,
  progress,
  onStart,
  onViewDebrief,
  onViewStats,
}: IntroViewProps) => {
  return (
    <section className="animate-reveal space-y-5">
      <div className="dossier-surface relative overflow-hidden rounded-lg border border-[#2f453b] p-5 sm:p-7">
        <div
          aria-hidden="true"
          className="animate-scan-sweep absolute top-0 left-0 h-[2px] w-1/2 bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent"
        />

        <div className="pointer-events-none absolute top-3 right-3 opacity-80">
          <RadarReticle />
        </div>

        <div className="relative z-10 max-w-2xl">
          <div className="flex flex-wrap items-center gap-3">
            <SignalWaveform tone="signal" bars={10} />
            <span className="font-terminal text-[11px] tracking-[0.2em] text-emerald-400 uppercase">
              CARRIER ACQUIRED // {dailyCase.dateUtc} UTC
            </span>
          </div>

          <h1 className="font-editorial mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            SIGNAL LOST
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#b9c5bf] sm:text-base">
            Every 24 hours at 00:00 UTC, an anomalous transmission is
            intercepted. Examine the physical records, interrogate witness
            statements, expose the hidden contradiction, and transmit the truth.
          </p>
        </div>

        <div className="relative z-10 mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded border border-[#242f34] bg-[#07090a]/90 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-terminal text-[10px] tracking-[0.18em] text-amber-400 uppercase">
                ACTIVE INTERCEPT • {dailyCase.caseNumber}
              </p>
              <ClassifiedStamp label={dailyCase.difficulty} tone="amber" />
            </div>
            <h2 className="font-editorial mt-2 text-xl font-bold text-white">
              {dailyCase.title}
            </h2>
            <p className="font-terminal mt-1.5 text-xs text-[#7d8b85]">
              {dailyCase.location}
            </p>
          </div>

          <div className="rounded border border-[#2f453b] bg-[#07090a]/90 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-terminal text-[10px] tracking-[0.18em] text-emerald-400 uppercase">
                OPERATIVE CLEARANCE
              </p>
              <span className="font-terminal text-[10px] text-[#7d8b85]">
                ADAPTIVE RANK
              </span>
            </div>
            <p className="font-terminal mt-2 text-lg font-bold tracking-wide text-emerald-300 uppercase">
              {difficultyConfig.level}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#b9c5bf]">
              {difficultyConfig.description}
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-5 rounded border border-[#242f34] bg-[#07090a]/75 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-terminal text-[10px] tracking-[0.18em] text-[#7d8b85] uppercase">
              MISSION EVALUATION MATRIX (100 PTS MAX)
            </p>
            <span className="font-terminal text-[10px] text-emerald-400">
              SERVER-VERIFIED
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded border border-[#242f34] bg-[#111619] p-2.5">
              <p className="font-terminal text-sm font-bold text-emerald-400">
                +50
              </p>
              <p className="mt-0.5 text-xs text-[#b9c5bf]">Final Deduction</p>
            </div>
            <div className="rounded border border-[#242f34] bg-[#111619] p-2.5">
              <p className="font-terminal text-sm font-bold text-emerald-400">
                +25
              </p>
              <p className="mt-0.5 text-xs text-[#b9c5bf]">Evidence Review</p>
            </div>
            <div className="rounded border border-[#242f34] bg-[#111619] p-2.5">
              <p className="font-terminal text-sm font-bold text-amber-400">
                +15
              </p>
              <p className="mt-0.5 text-xs text-[#b9c5bf]">Contradiction</p>
            </div>
            <div className="rounded border border-[#242f34] bg-[#111619] p-2.5">
              <p className="font-terminal text-sm font-bold text-emerald-300">
                +10
              </p>
              <p className="mt-0.5 text-xs text-[#b9c5bf]">Hint-Free Bonus</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-6 flex flex-wrap items-center gap-3">
          {progress.completed ? (
            <button
              type="button"
              onClick={onViewDebrief}
              className="phosphor-glow font-terminal cursor-pointer rounded border border-emerald-400/70 bg-emerald-500/20 px-5 py-3 text-xs font-bold tracking-[0.16em] text-emerald-200 uppercase transition hover:bg-emerald-500/30 active:scale-[0.99]"
            >
              View Today’s Debrief →
            </button>
          ) : (
            <button
              type="button"
              onClick={onStart}
              className="phosphor-glow font-terminal cursor-pointer rounded border border-emerald-400/70 bg-emerald-500/20 px-5 py-3 text-xs font-bold tracking-[0.16em] text-emerald-200 uppercase transition hover:bg-emerald-500/30 active:scale-[0.99]"
            >
              {progress.inspectedIds.length > 0
                ? 'Resume Investigation →'
                : 'Decrypt Case Briefing →'}
            </button>
          )}

          <button
            type="button"
            onClick={onViewStats}
            className="font-terminal cursor-pointer rounded border border-[#2f453b] bg-[#111619] px-4 py-3 text-xs font-semibold tracking-[0.14em] text-[#b9c5bf] uppercase transition hover:border-[#4b6b5d] hover:text-white"
          >
            Operative Record
          </button>
        </div>
      </div>
    </section>
  );
};
