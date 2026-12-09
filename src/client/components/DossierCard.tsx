import type { DossierCategory, DossierItem } from '../../shared/types';
import { CategoryIcon } from './SignalVisuals';

type DossierCardProps = {
  item: DossierItem;
  inspected: boolean;
  selected: boolean;
  expandedMobile: boolean;
  flagged: boolean;
  onSelect: (itemId: string) => void;
  onToggleFlag: (itemId: string) => void;
};

const CATEGORY_META: Record<
  DossierCategory,
  { label: string; badgeClass: string }
> = {
  evidence: {
    label: 'EVIDENCE',
    badgeClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  },
  witness: {
    label: 'WITNESS',
    badgeClass: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  },
  timeline: {
    label: 'RECORD / LOG',
    badgeClass: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
  },
};

export const DossierCard = ({
  item,
  inspected,
  selected,
  expandedMobile,
  flagged,
  onSelect,
  onToggleFlag,
}: DossierCardProps) => {
  const meta = CATEGORY_META[item.category];

  return (
    <div
      className={`rounded-lg border transition ${
        selected
          ? 'phosphor-glow border-emerald-400/75 bg-[#151e21]'
          : inspected
            ? 'border-[#242f34] bg-[#111619] hover:border-[#35464d]'
            : 'border-amber-500/40 bg-[#111619] hover:border-amber-400/70'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(item.id)}
        className="w-full cursor-pointer p-3.5 text-left sm:p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CategoryIcon category={item.category} />
            <span className="font-terminal rounded border border-[#2f453b] bg-[#07090a] px-2 py-0.5 text-xs font-bold text-white">
              {item.id}
            </span>
            <span
              className={`font-terminal rounded border px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${meta.badgeClass}`}
            >
              {meta.label}
            </span>
            {flagged ? (
              <span className="font-terminal rounded border border-amber-400/60 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-300 uppercase">
                PINNED
              </span>
            ) : null}
          </div>

          <span
            className={`font-terminal text-[10px] font-semibold uppercase ${
              inspected ? 'text-emerald-400' : 'text-amber-300'
            }`}
          >
            {inspected ? '● ANALYZED' : '○ UNREAD'}
          </span>
        </div>

        <h3 className="mt-2 text-sm font-semibold text-white sm:text-base">
          {item.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#b9c5bf] sm:text-sm">
          {item.summary}
        </p>

        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#7d8b85]">
          <span className="font-terminal truncate">{item.timestamp}</span>
          <span className="font-terminal shrink-0 text-emerald-300 lg:hidden">
            {expandedMobile ? 'CLOSE ▲' : 'DECRYPT ▼'}
          </span>
          <span className="font-terminal hidden shrink-0 text-emerald-300 lg:inline">
            {selected ? 'INSPECTING →' : 'OPEN FILE →'}
          </span>
        </div>
      </button>

      {expandedMobile ? (
        <div className="animate-reveal border-t border-[#242f34] bg-[#07090a]/90 p-4 lg:hidden">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="font-terminal text-[10px] tracking-[0.18em] text-emerald-400 uppercase">
              VERBATIM RECORD • {item.source}
            </p>
            <button
              type="button"
              onClick={() => onToggleFlag(item.id)}
              className={`font-terminal cursor-pointer rounded border px-2 py-0.5 text-[10px] uppercase ${
                flagged
                  ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                  : 'border-[#242f34] bg-[#111619] text-[#7d8b85] hover:text-white'
              }`}
            >
              {flagged ? '★ Pinned' : '☆ Pin Clue'}
            </button>
          </div>
          <p className="font-terminal text-xs leading-relaxed text-[#ecefe9]">
            {item.detail}
          </p>
        </div>
      ) : null}
    </div>
  );
};
