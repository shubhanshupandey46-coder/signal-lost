import { MAX_CONTRADICTION_ATTEMPTS } from '../../shared/daily';
import type { DailyProgress, PublicDailyCase } from '../../shared/types';
import { CategoryIcon, ClassifiedStamp } from './SignalVisuals';

type ContradictionViewProps = {
  dailyCase: PublicDailyCase;
  progress: DailyProgress;
  selectedPair: string[];
  flaggedIds: string[];
  busy: boolean;
  onTogglePairItem: (itemId: string) => void;
  onCrossCheck: () => Promise<void>;
  onBackToDossier: () => void;
  onProceedToSubmit: () => void;
};

export const ContradictionView = ({
  dailyCase,
  progress,
  selectedPair,
  flaggedIds,
  busy,
  onTogglePairItem,
  onCrossCheck,
  onBackToDossier,
  onProceedToSubmit,
}: ContradictionViewProps) => {
  const lockedIds = progress.solvedPair ?? selectedPair;
  const slotA = dailyCase.items.find((item) => item.id === lockedIds[0]);
  const slotB = dailyCase.items.find((item) => item.id === lockedIds[1]);
  const attemptsExhausted =
    progress.contradictionAttempts >= MAX_CONTRADICTION_ATTEMPTS;

  return (
    <section className="animate-reveal space-y-5">
      <div className="dossier-surface rounded-lg border border-amber-500/40 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#242f34] pb-4">
          <div>
            <p className="font-terminal text-[11px] tracking-[0.2em] text-amber-400 uppercase">
              FORENSIC CROSS-CHECK // {dailyCase.caseNumber}
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-bold text-white">
              Expose the Contradiction
            </h2>
            <p className="mt-1.5 text-sm text-[#b9c5bf]">
              Select <strong className="text-white">two records</strong> whose
              facts cannot both be true. (1st try: +15 pts, 2nd: +10 pts, 3rd:
              +5 pts)
            </p>
          </div>

          <div className="rounded border border-[#242f34] bg-[#07090a] px-3.5 py-2 text-right">
            <p className="font-terminal text-[10px] tracking-wider text-[#7d8b85] uppercase">
              VERIFICATION CHECKS
            </p>
            <div className="mt-1.5 flex items-center justify-end gap-1.5">
              {[1, 2, 3].map((pip) => {
                const used = pip <= progress.contradictionAttempts;
                return (
                  <span
                    key={pip}
                    className={`h-2.5 w-6 rounded-sm ${
                      progress.contradictionSolved &&
                      pip === progress.contradictionAttempts
                        ? 'bg-emerald-400'
                        : used
                          ? 'bg-red-500/80'
                          : 'bg-amber-400/70'
                    }`}
                  />
                );
              })}
              <span className="font-terminal ml-1 text-xs font-bold text-white">
                {progress.contradictionAttempts}/{MAX_CONTRADICTION_ATTEMPTS}
              </span>
            </div>
          </div>
        </div>

        {progress.contradictionSolved && progress.solvedPair ? (
          <div className="phosphor-glow mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-400/60 bg-emerald-500/10 p-4">
            <div>
              <p className="font-terminal text-xs font-bold tracking-wider text-emerald-300 uppercase">
                ● INCONSISTENCY LOCKED: {progress.solvedPair[0]} ↔{' '}
                {progress.solvedPair[1]}
              </p>
              <p className="mt-1 text-xs text-emerald-100 sm:text-sm">
                Verified conflict recorded (+{progress.contradictionScore} pts).
                Proceed to transmit your final deduction.
              </p>
            </div>
            <ClassifiedStamp label="VERIFIED" tone="signal" />
          </div>
        ) : null}

        <div className="mt-4 grid gap-3 rounded-lg border border-[#242f34] bg-[#07090a]/85 p-3.5 md:grid-cols-11 md:items-stretch">
          <div className="rounded border border-[#242f34] bg-[#111619] p-3 md:col-span-5">
            <p className="font-terminal text-[10px] tracking-wider text-amber-400 uppercase">
              RECORD SLOT A
            </p>
            {slotA ? (
              <div className="mt-1.5">
                <p className="font-terminal text-xs font-bold text-white">
                  {slotA.id} — {slotA.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#b9c5bf]">
                  {slotA.detail}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#7d8b85]">
                Select first record below to load into comparison deck.
              </p>
            )}
          </div>

          <div className="flex items-center justify-center md:col-span-1">
            <span className="font-terminal rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-300">
              VS
            </span>
          </div>

          <div className="rounded border border-[#242f34] bg-[#111619] p-3 md:col-span-5">
            <p className="font-terminal text-[10px] tracking-wider text-amber-400 uppercase">
              RECORD SLOT B
            </p>
            {slotB ? (
              <div className="mt-1.5">
                <p className="font-terminal text-xs font-bold text-white">
                  {slotB.id} — {slotB.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#b9c5bf]">
                  {slotB.detail}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#7d8b85]">
                Select second record below to cross-check facts.
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {dailyCase.items.map((item) => {
            const isSelected = selectedPair.includes(item.id);
            const isSolvedItem =
              progress.solvedPair?.includes(item.id) ?? false;
            const isFlagged = flaggedIds.includes(item.id);

            return (
              <button
                key={item.id}
                type="button"
                disabled={progress.contradictionSolved || attemptsExhausted}
                onClick={() => onTogglePairItem(item.id)}
                className={`cursor-pointer rounded-lg border p-3.5 text-left transition disabled:cursor-default ${
                  isSolvedItem
                    ? 'phosphor-glow border-emerald-400 bg-emerald-500/15'
                    : isSelected
                      ? 'amber-glow border-amber-400 bg-amber-500/15'
                      : 'border-[#242f34] bg-[#07090a] hover:border-[#374a44]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CategoryIcon category={item.category} />
                    <span className="font-terminal text-xs font-bold text-white">
                      {item.id} — {item.title}
                    </span>
                  </div>
                  {isFlagged ? (
                    <span className="font-terminal rounded border border-amber-400/60 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-300 uppercase">
                      PINNED
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#b9c5bf]">
                  {item.summary}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#242f34] pt-4">
          <button
            type="button"
            onClick={onBackToDossier}
            className="font-terminal cursor-pointer rounded border border-[#242f34] bg-[#07090a] px-4 py-2.5 text-xs text-[#b9c5bf] uppercase hover:border-[#374a44] hover:text-white"
          >
            ← Dossier Workbench
          </button>

          <div className="flex flex-wrap gap-2.5">
            {!progress.contradictionSolved && !attemptsExhausted ? (
              <button
                type="button"
                disabled={busy || selectedPair.length !== 2}
                onClick={() => void onCrossCheck()}
                className="amber-glow font-terminal cursor-pointer rounded border border-amber-400/70 bg-amber-500/20 px-4 py-2.5 text-xs font-bold tracking-wider text-amber-200 uppercase transition hover:bg-amber-500/30 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy ? 'Cross-Checking...' : 'Verify Contradiction'}
              </button>
            ) : null}

            <button
              type="button"
              onClick={onProceedToSubmit}
              className="phosphor-glow font-terminal cursor-pointer rounded border border-emerald-400/70 bg-emerald-500/20 px-5 py-2.5 text-xs font-bold tracking-wider text-emerald-200 uppercase transition hover:bg-emerald-500/30"
            >
              Proceed to Verdict →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
