import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { context, requestExpandedMode } from '@devvit/web/client';
import type { SplashStatusResponse } from '../shared/api';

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
    ? `${status.caseNumber} • ${status.dateUtc} UTC`
    : 'DAILY INTELLIGENCE TRANSMISSION';
  const caseTitle = status?.caseTitle ?? 'Intercepted Dossier Ready';

  return (
    <div className="intel-grid-bg relative flex min-h-screen w-full items-center justify-center overflow-y-auto p-3 text-[#e6edf0] sm:p-4">
      <div className="scanline-overlay absolute inset-0" />

      <div className="relative z-10 w-full max-w-md rounded-lg border border-[#283338] bg-[#14191c]/95 p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-[#283338] pb-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
            <span className="font-terminal text-xs tracking-widest text-emerald-400 uppercase">
              SIGNAL LOST
            </span>
          </div>
          <span className="font-terminal rounded border border-[#283338] bg-[#0d1012] px-2 py-0.5 text-[11px] text-[#8b9aa1]">
            {status ? status.difficultyLevel.toUpperCase() : 'DAILY CASE'}
          </span>
        </div>

        <div className="space-y-2">
          <p className="font-terminal text-[11px] tracking-wider text-amber-400 uppercase">
            {caseLabel}
          </p>
          <h1 className="text-xl font-bold tracking-tight text-white">
            {caseTitle}
          </h1>
          <p className="text-sm leading-relaxed text-[#9fb0b7]">
            Operative{' '}
            <span className="font-terminal text-emerald-300">
              u/{username}
            </span>
            : inspect the records, expose the contradiction, and deduce the
            truth before the daily signal resets.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded border border-[#283338] bg-[#0d1012] p-3">
          <div>
            <p className="font-terminal text-[10px] tracking-wider text-[#8b9aa1] uppercase">
              DAILY STATUS
            </p>
            <p
              className={`font-terminal mt-0.5 text-xs font-semibold ${
                status?.completed ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {status?.completed ? 'TRANSMISSION CLOSED' : 'PENDING ANALYSIS'}
            </p>
          </div>
          <div>
            <p className="font-terminal text-[10px] tracking-wider text-[#8b9aa1] uppercase">
              ACTIVE STREAK
            </p>
            <p className="font-terminal mt-0.5 text-xs font-semibold text-white">
              {status ? `${status.currentStreak} DAY${status.currentStreak === 1 ? '' : 'S'}` : '—'}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="font-terminal mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded border border-emerald-500/60 bg-emerald-500/15 px-4 py-3 text-sm font-semibold tracking-wider text-emerald-300 uppercase transition hover:bg-emerald-500/25 active:scale-[0.99]"
          onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
        >
          <span>{status?.completed ? 'View Case Debrief' : 'Open Case File'}</span>
          <span aria-hidden="true">→</span>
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
