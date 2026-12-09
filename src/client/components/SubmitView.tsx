import { calculateEvidenceScore } from '../../shared/daily';
import type {
  DailyProgress,
  OptionId,
  PublicDailyCase,
} from '../../shared/types';
import { ClassifiedStamp } from './SignalVisuals';

type SubmitViewProps = {
  dailyCase: PublicDailyCase;
  progress: DailyProgress;
  selectedOption: OptionId | null;
  confirmReady: boolean;
  busy: boolean;
  onSelectOption: (optionId: OptionId) => void;
  onCancelConfirm: () => void;
  onConfirmSubmit: () => Promise<void>;
  onBackToCrossCheck: () => void;
};

export const SubmitView = ({
  dailyCase,
  progress,
  selectedOption,
  confirmReady,
  busy,
  onSelectOption,
  onCancelConfirm,
  onConfirmSubmit,
  onBackToCrossCheck,
}: SubmitViewProps) => {
  const validIds = dailyCase.items.map((item) => item.id);
  const evidenceScore = calculateEvidenceScore(progress.inspectedIds, validIds);

  return (
    <section className="animate-reveal space-y-5">
      <div className="dossier-surface rounded-lg border border-[#2f453b] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#242f34] pb-4">
          <div>
            <p className="font-terminal text-[11px] tracking-[0.2em] text-emerald-400 uppercase">
              FINAL DEDUCTION TERMINAL // {dailyCase.caseNumber}
            </p>
            <h2 className="font-editorial mt-1.5 text-2xl font-bold text-white sm:text-3xl">
              {dailyCase.question}
            </h2>
          </div>

          <ClassifiedStamp
            label={confirmReady ? 'TRANSMIT ARMED' : 'FINAL VERDICT'}
            tone={confirmReady ? 'crimson' : 'signal'}
          />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5 rounded border border-[#242f34] bg-[#07090a]/90 p-3 text-center">
          <div>
            <p className="font-terminal text-[10px] tracking-wider text-[#7d8b85] uppercase">
              EVIDENCE
            </p>
            <p className="font-terminal mt-0.5 text-xs font-bold text-white sm:text-sm">
              {progress.inspectedIds.length}/{dailyCase.items.length} (+
              {evidenceScore})
            </p>
          </div>
          <div>
            <p className="font-terminal text-[10px] tracking-wider text-[#7d8b85] uppercase">
              CONTRADICTION
            </p>
            <p
              className={`font-terminal mt-0.5 text-xs font-bold sm:text-sm ${
                progress.contradictionSolved
                  ? 'text-emerald-400'
                  : 'text-amber-300'
              }`}
            >
              {progress.contradictionSolved
                ? `EXPOSED (+${progress.contradictionScore})`
                : 'UNVERIFIED'}
            </p>
          </div>
          <div>
            <p className="font-terminal text-[10px] tracking-wider text-[#7d8b85] uppercase">
              HINT-FREE
            </p>
            <p
              className={`font-terminal mt-0.5 text-xs font-bold sm:text-sm ${
                progress.hintsUsed === 0 ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {progress.hintsUsed === 0 ? '+10 READY' : 'FORFEITED'}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {dailyCase.options.map((option) => {
            const chosen = selectedOption === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelectOption(option.id)}
                className={`w-full cursor-pointer rounded-lg border p-4 text-left transition ${
                  chosen
                    ? 'phosphor-glow border-emerald-400 bg-emerald-500/15'
                    : 'border-[#242f34] bg-[#07090a] hover:border-[#374a44]'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`font-terminal mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded border text-xs font-bold ${
                      chosen
                        ? 'border-emerald-300 bg-emerald-400 text-[#07090a]'
                        : 'border-[#2f453b] bg-[#111619] text-white'
                    }`}
                  >
                    {option.id}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white sm:text-base">
                      {option.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#b9c5bf] sm:text-sm">
                      {option.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {confirmReady && selectedOption ? (
          <div className="animate-reveal mt-4 rounded border border-red-500/50 bg-red-500/10 p-3.5">
            <p className="font-terminal text-xs font-bold tracking-wider text-red-300 uppercase">
              ▲ FINAL CONFIRMATION REQUIRED — OPTION [{selectedOption}]
            </p>
            <p className="mt-1 text-xs text-[#ecefe9]">
              Daily transmissions can only be submitted once per UTC day. Verify
              your selection before locking in your verdict.
            </p>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#242f34] pt-4">
          <button
            type="button"
            onClick={onBackToCrossCheck}
            className="font-terminal cursor-pointer rounded border border-[#242f34] bg-[#07090a] px-4 py-2.5 text-xs text-[#b9c5bf] uppercase hover:border-[#374a44] hover:text-white"
          >
            ← Contradiction Lab
          </button>

          <div className="flex flex-wrap gap-2.5">
            {confirmReady ? (
              <button
                type="button"
                disabled={busy}
                onClick={onCancelConfirm}
                className="font-terminal cursor-pointer rounded border border-[#242f34] bg-[#07090a] px-4 py-2.5 text-xs text-[#b9c5bf] uppercase hover:text-white"
              >
                Cancel
              </button>
            ) : null}

            <button
              type="button"
              disabled={!selectedOption || busy}
              onClick={() => void onConfirmSubmit()}
              className={`font-terminal cursor-pointer rounded border px-5 py-2.5 text-xs font-bold tracking-[0.14em] uppercase transition disabled:cursor-not-allowed disabled:opacity-40 ${
                confirmReady
                  ? 'border-red-400 bg-red-500/25 text-red-100 hover:bg-red-500/35'
                  : 'phosphor-glow border-emerald-400/70 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
              }`}
            >
              {busy
                ? 'Transmitting...'
                : confirmReady
                  ? `Lock In Verdict [${selectedOption}]`
                  : 'Prepare Submission →'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
