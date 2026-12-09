import type { DossierCategory, DossierItem } from '../../shared/types';

type DossierCardProps = {
  item: DossierItem;
  inspected: boolean;
  expanded: boolean;
  onInspect: (itemId: string) => void;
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
  expanded,
  onInspect,
}: DossierCardProps) => {
  const meta = CATEGORY_META[item.category];

  return (
    <div
      className={`rounded-lg border transition ${
        expanded
          ? 'border-emerald-500/60 bg-[#182024]'
          : inspected
            ? 'border-[#334147] bg-[#14191c]'
            : 'border-amber-500/35 bg-[#14191c]'
      }`}
    >
      <button
        type="button"
        onClick={() => onInspect(item.id)}
        className="w-full cursor-pointer p-4 text-left"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-terminal rounded border border-[#324047] bg-[#0d1012] px-2 py-0.5 text-xs font-bold text-white">
              {item.id}
            </span>
            <span
              className={`font-terminal rounded border px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${meta.badgeClass}`}
            >
              {meta.label}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-terminal text-[11px] text-[#8b9aa1]">
              {item.timestamp}
            </span>
            <span
              className={`font-terminal text-[10px] font-semibold uppercase ${
                inspected ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {inspected ? '● ANALYZED' : '○ UNREAD'}
            </span>
          </div>
        </div>

        <h3 className="mt-2.5 text-base font-semibold text-white">
          {item.title}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-[#b2c0c6]">
          {item.summary}
        </p>

        <div className="mt-2.5 flex items-center justify-between text-xs text-[#8b9aa1]">
          <span className="font-terminal">SOURCE: {item.source}</span>
          <span className="font-terminal text-emerald-300">
            {expanded ? 'HIDE DETAILS ▲' : 'OPEN RECORD ▼'}
          </span>
        </div>
      </button>

      {expanded ? (
        <div className="border-t border-[#283338] bg-[#0d1012]/80 px-4 py-3">
          <p className="font-terminal mb-1 text-[10px] tracking-widest text-emerald-400 uppercase">
            FULL VERIFIED RECORD
          </p>
          <p className="font-terminal text-xs leading-relaxed text-[#dbe5e9] sm:text-sm">
            {item.detail}
          </p>
        </div>
      ) : null}
    </div>
  );
};
