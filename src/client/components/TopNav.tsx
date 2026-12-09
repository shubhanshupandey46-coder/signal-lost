import type { DifficultyLevel } from '../../shared/types';
import type { GameScreen } from '../hooks/useSignalLost';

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
  label: string;
  requiresCompletion?: boolean;
  hideAfterCompletion?: boolean;
};

const NAV_STEPS: readonly NavStep[] = [
  { id: 'intro', label: 'Intro' },
  { id: 'briefing', label: 'Briefing' },
  { id: 'investigation', label: 'Dossier' },
  { id: 'contradiction', label: 'Cross-Check', hideAfterCompletion: true },
  { id: 'submit', label: 'Submit', hideAfterCompletion: true },
  { id: 'results', label: 'Debrief', requiresCompletion: true },
  { id: 'stats', label: 'Stats' },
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
    <header className="sticky top-0 z-20 border-b border-[#283338] bg-[#0d1012]/95 backdrop-blur">
      <div className="mx-auto max-w-4xl px-3 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                completed ? 'bg-emerald-400' : 'animate-pulse bg-amber-400'
              }`}
            />
            <span className="font-terminal text-xs font-bold tracking-widest text-emerald-400 uppercase sm:text-sm">
              SIGNAL LOST
            </span>
            <span className="font-terminal hidden text-xs text-[#8b9aa1] sm:inline">
              / {caseNumber} • {dateUtc} UTC
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-terminal rounded border border-[#283338] bg-[#14191c] px-2 py-0.5 text-[11px] text-[#9fb0b7]">
              u/{username}
            </span>
            <span className="font-terminal rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 uppercase">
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
                className={`font-terminal shrink-0 cursor-pointer rounded border px-2.5 py-1 text-[11px] tracking-wide uppercase transition ${
                  isActive
                    ? 'border-emerald-400/70 bg-emerald-500/20 font-semibold text-emerald-300'
                    : 'border-[#283338] bg-[#14191c] text-[#8b9aa1] hover:border-[#3c4c53] hover:text-white'
                }`}
              >
                {step.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
