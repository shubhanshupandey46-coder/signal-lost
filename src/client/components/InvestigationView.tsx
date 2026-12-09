import { useState } from 'react';
import { calculateEvidenceScore } from '../../shared/daily';
import type {
  DailyProgress,
  DifficultyConfig,
  DossierCategory,
  DossierItem,
  PublicDailyCase,
} from '../../shared/types';
import { DossierCard } from './DossierCard';
import { CategoryIcon, ClassifiedStamp } from './SignalVisuals';

type FilterTab = 'all' | DossierCategory;

const FILTER_TABS: readonly { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Records' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'witness', label: 'Witnesses' },
  { id: 'timeline', label: 'Logs' },
];

type InvestigationViewProps = {
  dailyCase: PublicDailyCase;
  progress: DailyProgress;
  difficultyConfig: DifficultyConfig;
  busy: boolean;
  flaggedIds: string[];
  onToggleFlag: (itemId: string) => void;
  onInspect: (itemId: string) => void;
  onRequestHint: () => Promise<void>;
  onProceedToCrossCheck: () => void;
  onReturnToDebrief: () => void;
};

export const InvestigationView = ({
  dailyCase,
  progress,
  difficultyConfig,
  busy,
  flaggedIds,
  onToggleFlag,
  onInspect,
  onRequestHint,
  onProceedToCrossCheck,
  onReturnToDebrief,
}: InvestigationViewProps) => {
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [selectedItemId, setSelectedItemId] = useState<string>(
    dailyCase.items[0]?.id ?? ''
  );
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>(null);

  const validIds = dailyCase.items.map((item) => item.id);
  const evidenceScore = calculateEvidenceScore(progress.inspectedIds, validIds);
  const progressPercent = Math.round(
    (progress.inspectedIds.length / Math.max(1, dailyCase.items.length)) * 100
  );

  const filteredItems =
    filterTab === 'all'
      ? dailyCase.items
      : dailyCase.items.filter((item) => item.category === filterTab);

  const activeItem: DossierItem | undefined =
    dailyCase.items.find((item) => item.id === selectedItemId) ??
    filteredItems[0] ??
    dailyCase.items[0];

  const activeIndex = activeItem
    ? dailyCase.items.findIndex((item) => item.id === activeItem.id)
    : -1;

  const hintsRemaining = Math.max(
    0,
    difficultyConfig.maxHints - progress.hintsUsed
  );

  const handleSelectItem = (itemId: string) => {
    setSelectedItemId(itemId);
    setMobileExpandedId((prev) => (prev === itemId ? null : itemId));
    onInspect(itemId);
  };

  const handleStepRecord = (direction: -1 | 1) => {
    if (dailyCase.items.length === 0) {
      return;
    }
    const baseIndex = activeIndex >= 0 ? activeIndex : 0;
    const nextIndex =
      (baseIndex + direction + dailyCase.items.length) %
      dailyCase.items.length;
    const target = dailyCase.items[nextIndex];
    if (target) {
      setSelectedItemId(target.id);
      setMobileExpandedId(target.id);
      onInspect(target.id);
    }
  };

  return (
    <section className="animate-reveal space-y-4">
      <div className="dossier-surface rounded-lg border border-[#2f453b] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-terminal text-[11px] tracking-[0.2em] text-emerald-400 uppercase">
              INTELLIGENCE WORKBENCH // {dailyCase.caseNumber}
            </p>
            <h2 className="font-editorial mt-0.5 text-xl font-bold text-white sm:text-2xl">
              Dossier Investigation
            </h2>
          </div>

          {!progress.completed ? (
            <button
              type="button"
              onClick={onProceedToCrossCheck}
              className="phosphor-glow font-terminal cursor-pointer rounded border border-emerald-400/70 bg-emerald-500/20 px-4 py-2.5 text-xs font-bold tracking-wider text-emerald-200 uppercase transition hover:bg-emerald-500/30"
            >
              Contradiction Lab →
            </button>
          ) : (
            <button
              type="button"
              onClick={onReturnToDebrief}
              className="font-terminal cursor-pointer rounded border border-emerald-400/70 bg-emerald-500/20 px-4 py-2.5 text-xs font-bold tracking-wider text-emerald-200 uppercase transition hover:bg-emerald-500/30"
            >
              ← Return to Debrief
            </button>
          )}
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-terminal text-[#b9c5bf]">
              FILES ANALYZED:{' '}
              <strong className="text-white">
                {progress.inspectedIds.length} / {dailyCase.items.length}
              </strong>
              {flaggedIds.length > 0 ? (
                <span className="ml-2 text-amber-300">
                  • {flaggedIds.length} PINNED
                </span>
              ) : null}
            </span>
            <span className="font-terminal font-semibold text-emerald-300">
              +{evidenceScore} / 25 PTS
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#07090a]">
            <div
              style={{ width: `${progressPercent}%` }}
              className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-300"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const count =
            tab.id === 'all'
              ? dailyCase.items.length
              : dailyCase.items.filter((i) => i.category === tab.id).length;
          const active = filterTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`font-terminal cursor-pointer rounded border px-3 py-1.5 text-xs tracking-wider uppercase transition ${
                active
                  ? 'border-emerald-400/70 bg-emerald-500/20 font-semibold text-emerald-200'
                  : 'border-[#242f34] bg-[#111619] text-[#7d8b85] hover:border-[#35464d] hover:text-white'
              }`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
        <div className="space-y-2.5 lg:col-span-5">
          {filteredItems.map((item) => (
            <DossierCard
              key={item.id}
              item={item}
              inspected={progress.inspectedIds.includes(item.id)}
              selected={activeItem?.id === item.id}
              expandedMobile={mobileExpandedId === item.id}
              flagged={flaggedIds.includes(item.id)}
              onSelect={handleSelectItem}
              onToggleFlag={onToggleFlag}
            />
          ))}
        </div>

        <aside className="dossier-surface sticky top-28 hidden rounded-lg border border-[#2f453b] p-5 lg:col-span-7 lg:block">
          {activeItem ? (
            <div key={activeItem.id} className="animate-reveal space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242f34] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <CategoryIcon category={activeItem.category} />
                  <span className="font-terminal rounded border border-[#2f453b] bg-[#07090a] px-2.5 py-0.5 text-xs font-bold text-white">
                    {activeItem.id}
                  </span>
                  <ClassifiedStamp
                    label={
                      progress.inspectedIds.includes(activeItem.id)
                        ? 'ANALYZED'
                        : 'UNREAD'
                    }
                    tone={
                      progress.inspectedIds.includes(activeItem.id)
                        ? 'signal'
                        : 'amber'
                    }
                  />
                </div>

                <button
                  type="button"
                  onClick={() => onToggleFlag(activeItem.id)}
                  className={`font-terminal cursor-pointer rounded border px-2.5 py-1 text-[11px] uppercase transition ${
                    flaggedIds.includes(activeItem.id)
                      ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                      : 'border-[#242f34] bg-[#07090a] text-[#7d8b85] hover:text-white'
                  }`}
                >
                  {flaggedIds.includes(activeItem.id)
                    ? '★ Clue Pinned'
                    : '☆ Pin Key Clue'}
                </button>
              </div>

              <div>
                <h3 className="font-editorial text-2xl font-bold text-white">
                  {activeItem.title}
                </h3>
                <div className="font-terminal mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#7d8b85]">
                  <span>SOURCE: {activeItem.source}</span>
                  <span>TIME: {activeItem.timestamp}</span>
                </div>
              </div>

              <div className="rounded border border-[#242f34] bg-[#07090a]/75 p-3.5">
                <p className="font-terminal mb-1 text-[10px] tracking-[0.18em] text-amber-400 uppercase">
                  ANALYST SUMMARY
                </p>
                <p className="text-sm leading-relaxed text-[#b9c5bf]">
                  {activeItem.summary}
                </p>
              </div>

              <div className="rounded border-l-2 border-emerald-400/70 bg-[#07090a]/95 p-4">
                <p className="font-terminal mb-1.5 text-[10px] tracking-[0.2em] text-emerald-400 uppercase">
                  VERBATIM INTERCEPT TRANSCRIPT
                </p>
                <p className="font-terminal text-sm leading-relaxed text-[#ecefe9]">
                  {activeItem.detail}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[#242f34] pt-3">
                <button
                  type="button"
                  onClick={() => handleStepRecord(-1)}
                  className="font-terminal cursor-pointer rounded border border-[#242f34] bg-[#07090a] px-3 py-1.5 text-xs text-[#b9c5bf] uppercase hover:border-[#374a44] hover:text-white"
                >
                  ← Prev Record
                </button>
                <span className="font-terminal text-[11px] text-[#7d8b85]">
                  RECORD {activeIndex + 1} OF {dailyCase.items.length}
                </span>
                <button
                  type="button"
                  onClick={() => handleStepRecord(1)}
                  className="font-terminal cursor-pointer rounded border border-[#242f34] bg-[#07090a] px-3 py-1.5 text-xs text-[#b9c5bf] uppercase hover:border-[#374a44] hover:text-white"
                >
                  Next Record →
                </button>
              </div>
            </div>
          ) : null}
        </aside>
      </div>

      {!progress.completed || progress.revealedHints.length > 0 ? (
        <div className="dossier-surface rounded-lg border border-amber-500/35 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-terminal text-xs font-bold tracking-[0.16em] text-amber-400 uppercase">
                TACTICAL FIELD HINTS ({hintsRemaining} AVAILABLE •{' '}
                {progress.assignedDifficulty.toUpperCase()})
              </p>
              <p className="mt-0.5 text-xs text-[#7d8b85]">
                Decrypting a field hint forfeits the +10 Hint-Free Completion
                bonus.
              </p>
            </div>

            {!progress.completed ? (
              <button
                type="button"
                disabled={busy || hintsRemaining === 0}
                onClick={() => void onRequestHint()}
                className="font-terminal cursor-pointer rounded border border-amber-400/60 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold tracking-wider text-amber-200 uppercase transition hover:bg-amber-500/25 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {hintsRemaining === 0
                  ? difficultyConfig.maxHints === 0
                    ? 'Ghost Mode: 0 Hints'
                    : 'No Hints Remaining'
                  : 'Decrypt Field Hint'}
              </button>
            ) : null}
          </div>

          {progress.revealedHints.length > 0 ? (
            <div className="mt-3 space-y-2 border-t border-[#242f34] pt-3">
              {progress.revealedHints.map((hint, index) => (
                <div
                  key={hint}
                  className="animate-reveal rounded border border-amber-500/30 bg-[#07090a] px-3.5 py-2.5 text-xs leading-relaxed text-amber-100 sm:text-sm"
                >
                  <span className="font-terminal mr-2 font-bold text-amber-400">
                    DECRYPTED HINT 0{index + 1}:
                  </span>
                  {hint}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
};
