import type {
  DifficultyConfig,
  DifficultyLevel,
  PlayerStats,
  ScoreBreakdown,
} from './types';

export const MAX_CONTRADICTION_ATTEMPTS = 3;
export const DEDUCTION_POINTS = 50;
export const MAX_EVIDENCE_POINTS = 25;
export const MAX_CONTRADICTION_POINTS = 15;
export const HINT_FREE_BONUS_POINTS = 10;

const DIFFICULTY_CONFIG_MAP: Record<DifficultyLevel, DifficultyConfig> = {
  Recruit: {
    level: 'Recruit',
    maxHints: 3,
    clearanceLabel: 'CLEARANCE TIER I — RECRUIT',
    description: 'Full tactical support enabled. Up to 3 optional field hints available.',
  },
  Operator: {
    level: 'Operator',
    maxHints: 2,
    clearanceLabel: 'CLEARANCE TIER II — OPERATOR',
    description: 'Standard field operations. Up to 2 optional hints available.',
  },
  Analyst: {
    level: 'Analyst',
    maxHints: 1,
    clearanceLabel: 'CLEARANCE TIER III — ANALYST',
    description: 'Independent verification required. Only 1 optional hint available.',
  },
  Specialist: {
    level: 'Specialist',
    maxHints: 1,
    clearanceLabel: 'CLEARANCE TIER IV — SPECIALIST',
    description: 'High-precision deduction expected. 1 emergency hint only.',
  },
  Ghost: {
    level: 'Ghost',
    maxHints: 0,
    clearanceLabel: 'CLEARANCE TIER V — GHOST',
    description: 'Black-box protocol. Zero hints permitted. Pure analytical deduction.',
  },
};

export const getDifficultyConfig = (level: DifficultyLevel): DifficultyConfig => {
  return DIFFICULTY_CONFIG_MAP[level];
};

/**
 * Formats a Date into a canonical UTC date string (YYYY-MM-DD).
 */
export const getUtcDateString = (date: Date = new Date()): string => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Parses a YYYY-MM-DD UTC date string into a UTC midnight Date.
 */
export const parseUtcDateString = (dateUtc: string): Date => {
  const parts = dateUtc.split('-');
  const year = Number(parts[0] ?? 1970);
  const month = Number(parts[1] ?? 1) - 1;
  const day = Number(parts[2] ?? 1);
  return new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
};

/**
 * Returns the previous UTC calendar date (YYYY-MM-DD).
 */
export const getPreviousUtcDateString = (dateUtc: string): string => {
  const current = parseUtcDateString(dateUtc);
  current.setUTCDate(current.getUTCDate() - 1);
  return getUtcDateString(current);
};

/**
 * Computes milliseconds remaining until the next 00:00:00 UTC rollover.
 */
export const getMsUntilNextUtcDay = (now: Date = new Date()): number => {
  const nextMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0,
    0
  );
  return Math.max(0, nextMidnight - now.getTime());
};

/**
 * Deterministically maps a UTC date string to a case index so all players
 * receive the exact same daily mystery and cases rotate cleanly across days.
 */
export const getDailyCaseIndex = (dateUtc: string, totalCases: number): number => {
  if (totalCases <= 0) {
    return 0;
  }
  const epochMs = Date.UTC(2026, 0, 1, 0, 0, 0, 0);
  const targetMs = parseUtcDateString(dateUtc).getTime();
  const dayOffset = Math.floor((targetMs - epochMs) / 86_400_000);
  const normalized = ((dayOffset % totalCases) + totalCases) % totalCases;
  return normalized;
};

/**
 * Calculates evidence analysis points (0..25) strictly from unique valid dossier IDs.
 */
export const calculateEvidenceScore = (
  inspectedIds: string[],
  validItemIds: string[]
): number => {
  if (validItemIds.length === 0) {
    return 0;
  }
  const validSet = new Set(validItemIds);
  const uniqueInspected = new Set(
    inspectedIds.filter((id) => validSet.has(id))
  );
  const ratio = Math.min(1, uniqueInspected.size / validItemIds.length);
  return Math.round(ratio * MAX_EVIDENCE_POINTS);
};

/**
 * Awards contradiction points based on attempt number (1st: 15, 2nd: 10, 3rd: 5).
 */
export const calculateContradictionScore = (
  solved: boolean,
  attempts: number
): number => {
  if (!solved) {
    return 0;
  }
  if (attempts <= 1) {
    return MAX_CONTRADICTION_POINTS;
  }
  if (attempts === 2) {
    return 10;
  }
  if (attempts === 3) {
    return 5;
  }
  return 0;
};

/**
 * Computes the complete verified score breakdown for a completed daily case.
 */
export const calculateScoreBreakdown = (params: {
  isCorrect: boolean;
  inspectedIds: string[];
  validItemIds: string[];
  contradictionSolved: boolean;
  contradictionAttempts: number;
  hintsUsed: number;
}): ScoreBreakdown => {
  const deduction = params.isCorrect ? DEDUCTION_POINTS : 0;
  const evidence = calculateEvidenceScore(
    params.inspectedIds,
    params.validItemIds
  );
  const contradiction = calculateContradictionScore(
    params.contradictionSolved,
    params.contradictionAttempts
  );
  const hintFree =
    params.isCorrect && params.hintsUsed === 0 ? HINT_FREE_BONUS_POINTS : 0;

  return {
    deduction,
    evidence,
    contradiction,
    hintFree,
    total: deduction + evidence + contradiction + hintFree,
  };
};

/**
 * Updates current and longest streak using strict UTC calendar day continuity.
 */
export const updateStreak = (
  stats: Pick<PlayerStats, 'currentStreak' | 'longestStreak' | 'lastSolvedDate'>,
  dateUtc: string,
  isCorrect: boolean
): {
  currentStreak: number;
  longestStreak: number;
  lastSolvedDate: string | null;
} => {
  if (!isCorrect) {
    return {
      currentStreak: 0,
      longestStreak: stats.longestStreak,
      lastSolvedDate: stats.lastSolvedDate,
    };
  }

  if (stats.lastSolvedDate === dateUtc) {
    return {
      currentStreak: stats.currentStreak,
      longestStreak: stats.longestStreak,
      lastSolvedDate: stats.lastSolvedDate,
    };
  }

  const yesterdayUtc = getPreviousUtcDateString(dateUtc);
  const nextStreak =
    stats.lastSolvedDate === yesterdayUtc ? stats.currentStreak + 1 : 1;

  return {
    currentStreak: nextStreak,
    longestStreak: Math.max(stats.longestStreak, nextStreak),
    lastSolvedDate: dateUtc,
  };
};

/**
 * Evaluates player performance history to assign adaptive difficulty for future daily cases.
 */
export const calculateAdaptiveDifficulty = (
  stats: Pick<
    PlayerStats,
    'totalCasesSolved' | 'accuracy' | 'currentStreak' | 'recentHistory'
  >
): DifficultyLevel => {
  const recent = stats.recentHistory.slice(0, 5);
  const recentSolved = recent.filter((entry) => entry.solved);
  const recentHintFreeSolves = recentSolved.filter(
    (entry) => entry.hintsUsed === 0
  ).length;
  const recentCleanContradictions = recent.filter(
    (entry) => entry.contradictionSolved && entry.contradictionAttempts <= 1
  ).length;

  if (
    stats.totalCasesSolved >= 5 &&
    stats.currentStreak >= 4 &&
    stats.accuracy >= 85 &&
    recentHintFreeSolves >= 3 &&
    recentCleanContradictions >= 2
  ) {
    return 'Ghost';
  }

  if (
    stats.totalCasesSolved >= 4 &&
    stats.currentStreak >= 3 &&
    stats.accuracy >= 75
  ) {
    return 'Specialist';
  }

  if (
    stats.totalCasesSolved >= 2 &&
    stats.accuracy >= 65 &&
    (stats.currentStreak >= 2 || recentHintFreeSolves >= 1)
  ) {
    return 'Analyst';
  }

  if (stats.totalCasesSolved >= 1 && stats.accuracy >= 50) {
    return 'Operator';
  }

  return 'Recruit';
};

export const createInitialPlayerStats = (username: string): PlayerStats => ({
  username,
  currentStreak: 0,
  longestStreak: 0,
  totalCasesAttempted: 0,
  totalCasesSolved: 0,
  correctAnswers: 0,
  accuracy: 0,
  totalPoints: 0,
  totalHintsUsed: 0,
  totalAttempts: 0,
  difficultyLevel: 'Recruit',
  lastSolvedDate: null,
  lastCompletedDate: null,
  recentHistory: [],
});
