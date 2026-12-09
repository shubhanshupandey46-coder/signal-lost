import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { context, requestExpandedMode } from '@devvit/web/client';
import type { SplashStatusResponse } from '../shared/api';
import { ClassifiedStamp, SignalWaveform } from './components/SignalVisuals';

export const Splash = () => {
  const [status, setStatus] = useState<SplashStatusResponse | null>(null);

  useEffect(() => {
    let active = true;
    const loadStatus = async () => {
      try {
        const res = await fetch('/api/splash');
        if (!res.ok) {
          return;
        }
        const data: SplashStatusResponse = await res.json();
        if (active) {
          setStatus(data);
        }
      } catch {
        // Keep splash resilient if offline or before server responds
      }
    };
    void loadStatus();
    return () => {
      active = false;
    };
  }, []);

  const username = status?.username ?? context.username ?? 'operative';
  const caseLabel = status
    ? `${status.caseNumber} // ${status.dateUtc} UTC`
    : 'DAILY INTELLIGENCE INTERCEPT';
  const caseTitle = status?.caseTitle ?? 'Intercepted Dossier Ready';

  return (
    <div className="intel-grid-bg relative flex min-h-screen w-full items-center justify-center overflow-y-auto p-3 text-[#ecefe9] sm:p-4">
      <div className="scanline-overlay absolute inset-0" />

      <div className="dossier-surface animate-reveal relative z-10 w-full max-w-md overflow-hidden rounded-lg border border-[#2f453b] p-5">
        <div
          aria-hidden="true"
          className="animate-scan-sweep absolute top-0 left-0 h-[2px] w-1/2 bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent"
        />

        <div className="mb-4 flex items-center justify-between border-b border-[#242f34] pb-3">
          <div className="flex items-center gap-3">
            <SignalWaveform
              tone={status?.completed ? 'signal' : 'amber'}
              bars={7}
            />
            <div>
              <span className="font-terminal block text-xs font-bold tracking-[0.22em] text-emerald-400 uppercase">
                SIGNAL LOST
              </span>
              <span className="font-terminal block text-[10px] tracking-wider text-[#7d8b85]">
                {status?.completed ? 'CHANNEL VERIFIED' : 'CARRIER ACTIVE'}
              </span>
            </div>
          </div>

          <ClassifiedStamp
            label={status ? status.difficultyLevel : 'CLASSIFIED'}
            tone={status?.completed ? 'signal' : 'amber'}
          />
        </div>

        <div className="space-y-2 border-l-2 border-emerald-500/50 pl-3.5">
          <p className="font-terminal text-[11px] tracking-[0.16em] text-amber-400 uppercase">
            {caseLabel}
          </p>
          <h1 className="font-editorial text-2xl leading-tight font-bold tracking-tight text-white">
            {caseTitle}
          </h1>
          <p className="text-xs leading-relaxed text-[#b9c5bf] sm:text-sm">
            Operative{' '}
            <span className="font-terminal text-emerald-300">
              u/{username}
            </span>
            : examine the intercepted files, expose the contradiction, and file
            your deduction before 00:00 UTC.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 rounded border border-[#242f34] bg-[#07090a]/90 p-3">
          <div>
            <p className="font-terminal text-[10px] tracking-wider text-[#7d8b85] uppercase">
              TRANSMISSION
            </p>
            <p
              className={`font-terminal mt-0.5 text-xs font-semibold ${
                status?.completed ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {status?.completed ? '● CASE CLOSED' : '◐ AWAITING VERDICT'}
            </p>
          </div>
          <div>
            <p className="font-terminal text-[10px] tracking-wider text-[#7d8b85] uppercase">
              ACTIVE STREAK
            </p>
            <p className="font-terminal mt-0.5 text-xs font-semibold text-white">
              {status
                ? `${status.currentStreak} DAY${status.currentStreak === 1 ? '' : 'S'}`
                : 'SYNCING...'}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="phosphor-glow font-terminal mt-5 flex w-full cursor-pointer items-center justify-between rounded border border-emerald-400/70 bg-emerald-500/15 px-4 py-3 text-xs font-bold tracking-[0.16em] text-emerald-200 uppercase transition hover:border-emerald-300 hover:bg-emerald-500/25 active:scale-[0.99] sm:text-sm"
          onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
        >
          <span>
            {status?.completed ? 'Open Case Debrief' : 'Intercept Case File'}
          </span>
          <span aria-hidden="true" className="text-base leading-none">
            →
          </span>
        </button>
      </div>
    </div>
  );
};

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <Splash />
    </StrictMode>
  );
}
