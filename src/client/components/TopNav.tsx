import type { DifficultyLevel } from '../../shared/types';
import type { GameScreen } from '../hooks/useSignalLost';
import { SignalWaveform } from './SignalVisuals';

type TopNavProps = {
  screen: GameScreen;
  onNavigate: (next: GameScreen) => void;
  caseNumber: string;
  dateUtc: string;
  username: string;
  difficultyLevel: DifficultyLevel;
  completed: boolean;
};

type NavStep = {
  id: GameScreen;
  code: string;
  label: string;
  requiresCompletion?: boolean;
  hideAfterCompletion?: boolean;
};

const NAV_STEPS: readonly NavStep[] = [
  { id: 'intro', code: '01', label: 'Signal' },
  { id: 'briefing', code: '02', label: 'Briefing' },
  { id: 'investigation', code: '03', label: 'Dossier' },
  {
    id: 'contradiction',
    code: '04',
    label: 'Cross-Check',
    hideAfterCompletion: true,
  },
  { id: 'submit', code: '05', label: 'Verdict', hideAfterCompletion: true },
  { id: 'results', code: '06', label: 'Debrief', requiresCompletion: true },
  { id: 'stats', code: 'ID', label: 'Operative' },
];

export const TopNav = ({
  screen,
  onNavigate,
  caseNumber,
  dateUtc,
  username,
  difficultyLevel,
  completed,
}: TopNavProps) => {
  const visibleSteps = NAV_STEPS.filter((step) => {
    if (step.requiresCompletion && !completed) {
      return false;
    }
    if (step.hideAfterCompletion && completed) {
      return false;
    }
    return true;
  });

  return (
    <header className="sticky top-0 z-30 border-b border-[#242f34] bg-[#07090a]/95 backdrop-blur-md">
      <div className="mx-auto max-w-5xl px-3 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <SignalWaveform tone={completed ? 'signal' : 'amber'} bars={6} />
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-terminal text-xs font-bold tracking-[0.22em] text-emerald-400 uppercase sm:text-sm">
                SIGNAL LOST
              </span>
              <span className="font-terminal hidden text-[11px] text-[#7d8b85] sm:inline">
                {caseNumber} • {dateUtc} UTC
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-terminal rounded border border-[#242f34] bg-[#111619] px-2 py-0.5 text-[11px] text-[#b9c5bf]">
              u/{username}
            </span>
            <span className="font-terminal rounded border border-[#2f453b] bg-[#1c2b25]/60 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 uppercase">
              {difficultyLevel}
            </span>
          </div>
        </div>

        <nav
          aria-label="Investigation Stages"
          className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5"
        >
          {visibleSteps.map((step) => {
            const isActive = screen === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onNavigate(step.id)}
                className={`font-terminal flex shrink-0 cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] tracking-wider uppercase transition ${
                  isActive
                    ? 'border-emerald-400/70 bg-emerald-500/15 font-semibold text-emerald-200'
                    : 'border-[#242f34] bg-[#111619] text-[#7d8b85] hover:border-[#374a44] hover:text-[#ecefe9]'
                }`}
              >
                <span
                  className={`text-[9px] ${
                    isActive ? 'text-emerald-400' : 'text-[#5b6963]'
                  }`}
                >
                  {step.code}
                </span>
                <span>{step.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
