import type { DossierCategory } from '../../shared/types';

type WaveformProps = {
  tone?: 'signal' | 'amber' | 'crimson';
  bars?: number;
};

const BAR_HEIGHTS: readonly number[] = [
  38, 72, 54, 92, 46, 84, 62, 96, 44, 78, 52, 88, 40, 68,
];

export const SignalWaveform = ({
  tone = 'signal',
  bars = 10,
}: WaveformProps) => {
  const colorClass =
    tone === 'crimson'
      ? 'bg-red-400'
      : tone === 'amber'
        ? 'bg-amber-400'
        : 'bg-emerald-400';

  const slice = BAR_HEIGHTS.slice(0, bars);

  return (
    <div
      aria-hidden="true"
      className="flex h-5 items-end gap-[3px]"
    >
      {slice.map((height, idx) => (
        <span
          key={`${idx}-${height}`}
          style={{
            height: `${height}%`,
            animationDelay: `${idx * 110}ms`,
          }}
          className={`wave-bar w-[3px] rounded-full ${colorClass}`}
        />
      ))}
    </div>
  );
};

export const RadarReticle = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 120 120"
    className="h-24 w-24 text-emerald-400/20 sm:h-28 sm:w-28"
    fill="none"
  >
    <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="1" />
    <circle
      cx="60"
      cy="60"
      r="36"
      stroke="currentColor"
      strokeWidth="1"
      strokeDasharray="4 4"
    />
    <circle cx="60" cy="60" r="18" stroke="currentColor" strokeWidth="1" />
    <line x1="60" y1="2" x2="60" y2="118" stroke="currentColor" strokeWidth="1" />
    <line x1="2" y1="60" x2="118" y2="60" stroke="currentColor" strokeWidth="1" />
    <circle cx="60" cy="60" r="3" fill="currentColor" />
  </svg>
);

type StampProps = {
  label: string;
  tone?: 'signal' | 'amber' | 'crimson';
};

export const ClassifiedStamp = ({ label, tone = 'amber' }: StampProps) => {
  const toneClass =
    tone === 'signal'
      ? 'border-emerald-400/70 bg-emerald-500/10 text-emerald-300'
      : tone === 'crimson'
        ? 'border-red-400/70 bg-red-500/10 text-red-300'
        : 'border-amber-400/70 bg-amber-500/10 text-amber-300';

  return (
    <span
      className={`animate-stamp font-terminal inline-block rounded border-2 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.2em] uppercase ${toneClass}`}
    >
      {label}
    </span>
  );
};

export const CategoryIcon = ({ category }: { category: DossierCategory }) => {
  if (category === 'evidence') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="h-4 w-4 text-emerald-400"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <rect x="4" y="4" width="12" height="12" rx="2" />
        <path d="M8 8h4v4H8z" />
        <path d="M7 2v2M13 2v2M7 16v2M13 16v2M2 7h2M2 13h2M16 7h2M16 13h2" />
      </svg>
    );
  }

  if (category === 'witness') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="h-4 w-4 text-amber-400"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <circle cx="10" cy="6.5" r="3" />
        <path d="M4.5 16.5c.8-3 2.9-4.5 5.5-4.5s4.7 1.5 5.5 4.5" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="h-4 w-4 text-sky-400"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 5.5v4.8l3.2 1.8" />
    </svg>
  );
};
