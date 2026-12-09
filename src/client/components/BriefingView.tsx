import type { DailyProgress, PublicDailyCase } from '../../shared/types';
import { ClassifiedStamp } from './SignalVisuals';

type BriefingViewProps = {
  dailyCase: PublicDailyCase;
  progress: DailyProgress;
  onBack: () => void;
  onEnterInvestigation: () => void;
};

export const BriefingView = ({
  dailyCase,
  progress,
  onBack,
  onEnterInvestigation,
}: BriefingViewProps) => {
  return (
    <section className="animate-reveal space-y-5">
      <div className="dossier-surface relative overflow-hidden rounded-lg border border-[#2f453b] p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#242f34] pb-4">
          <div>
            <p className="font-terminal text-[11px] tracking-[0.2em] text-amber-400 uppercase">
              CLASSIFIED BRIEFING // {dailyCase.caseNumber}
            </p>
            <h2 className="font-editorial mt-1.5 text-2xl font-bold text-white sm:text-3xl">
              {dailyCase.title}
            </h2>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <ClassifiedStamp label="EYES ONLY" tone="crimson" />
            <span className="font-terminal text-[11px] text-[#7d8b85]">
              TIER: {dailyCase.difficulty.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded border border-[#242f34] bg-[#07090a]/90 p-3.5">
            <p className="font-terminal text-[10px] tracking-[0.16em] text-[#7d8b85] uppercase">
              INCIDENT SECTOR
            </p>
            <p className="mt-1 text-sm font-medium text-white">
              {dailyCase.location}
            </p>
          </div>
          <div className="rounded border border-[#242f34] bg-[#07090a]/90 p-3.5">
            <p className="font-terminal text-[10px] tracking-[0.16em] text-[#7d8b85] uppercase">
              TIME WINDOW
            </p>
            <p className="font-terminal mt-1 text-sm font-medium text-amber-300">
              {dailyCase.timeWindow}
            </p>
          </div>
          <div className="rounded border border-[#242f34] bg-[#07090a]/90 p-3.5">
            <p className="font-terminal text-[10px] tracking-[0.16em] text-[#7d8b85] uppercase">
              DOSSIER PROGRESS
            </p>
            <p className="font-terminal mt-1 text-sm font-medium text-emerald-300">
              {progress.inspectedIds.length} / {dailyCase.items.length} Files
              Inspected
            </p>
          </div>
        </div>

        <div className="mt-5 rounded border-l-2 border-emerald-400/70 bg-[#07090a]/85 p-4 sm:p-5">
          <p className="font-terminal mb-2 text-[10px] tracking-[0.2em] text-emerald-400 uppercase">
            INTERCEPTED INCIDENT DISPATCH
          </p>
          <p className="text-sm leading-relaxed text-[#ecefe9] sm:text-base">
            {dailyCase.briefing}
          </p>
        </div>

        <div className="mt-5 rounded border border-[#242f34] bg-[#07090a]/70 p-4">
          <p className="font-terminal mb-3 text-[10px] tracking-[0.18em] text-[#7d8b85] uppercase">
            INVESTIGATION PROTOCOL
          </p>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <div className="rounded border border-[#242f34] bg-[#111619] p-3">
              <span className="font-terminal text-[11px] font-bold text-emerald-400">
                PHASE 01
              </span>
              <p className="mt-1 text-xs leading-relaxed text-[#b9c5bf]">
                Examine all Evidence, Witness Statements, and Timeline Logs.
              </p>
            </div>
            <div className="rounded border border-[#242f34] bg-[#111619] p-3">
              <span className="font-terminal text-[11px] font-bold text-amber-400">
                PHASE 02
              </span>
              <p className="mt-1 text-xs leading-relaxed text-[#b9c5bf]">
                Pair two conflicting records to expose the core contradiction.
              </p>
            </div>
            <div className="rounded border border-[#242f34] bg-[#111619] p-3">
              <span className="font-terminal text-[11px] font-bold text-emerald-300">
                PHASE 03
              </span>
              <p className="mt-1 text-xs leading-relaxed text-[#b9c5bf]">
                Submit your verified deduction before the 00:00 UTC reset.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="font-terminal cursor-pointer rounded border border-[#242f34] bg-[#07090a] px-4 py-2.5 text-xs tracking-wider text-[#b9c5bf] uppercase transition hover:border-[#374a44] hover:text-white"
          >
            ← Signal Intro
          </button>

          <button
            type="button"
            onClick={onEnterInvestigation}
            className="phosphor-glow font-terminal cursor-pointer rounded border border-emerald-400/70 bg-emerald-500/20 px-5 py-3 text-xs font-bold tracking-[0.16em] text-emerald-200 uppercase transition hover:bg-emerald-500/30 active:scale-[0.99]"
          >
            Open Evidence Workbench →
          </button>
        </div>
      </div>
    </section>
  );
};
