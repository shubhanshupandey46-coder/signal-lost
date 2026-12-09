import {
  MAX_CONTRADICTION_ATTEMPTS,
  calculateAdaptiveDifficulty,
  calculateContradictionScore,
  calculateScoreBreakdown,
  createInitialPlayerStats,
  getDifficultyConfig,
  getMsUntilNextUtcDay,
  updateStreak,
} from '../../shared/daily.ts';
import type {
  ContradictionResponse,
  DailyInitResponse,
  HintResponse,
  InspectResponse,
  SplashStatusResponse,
  SubmitAnswerResponse,
} from '../../shared/api';
import type {
  CaseHistoryEntry,
  CaseResolution,
  DailyProgress,
  OptionId,
  PlayerStats,
} from '../../shared/types';
import {
  getCaseById,
  getDailyCaseForDate,
  toPublicDailyCase,
} from '../data/cases.ts';
import type { AuthorCase } from '../data/cases.ts';

export type KeyValueStore = {
  get: (key: string) => Promise<string | undefined>;
  set: (key: string, value: string) => Promise<unknown>;
};

type StoredDailyAssignment = {
  dateUtc: string;
  caseId: string;
  assignedAt: string;
};

const DAILY_KEY_PREFIX = 'signal-lost:daily:';
const STATS_KEY_PREFIX = 'signal-lost:stats:';
const PROGRESS_KEY_PREFIX = 'signal-lost:progress:';
const MAX_HISTORY_ENTRIES = 20;

const dailyKey = (dateUtc: string): string => `${DAILY_KEY_PREFIX}${dateUtc}`;
const statsKey = (userKey: string): string => `${STATS_KEY_PREFIX}${userKey}`;
const progressKey = (userKey: string, dateUtc: string): string =>
  `${PROGRESS_KEY_PREFIX}${userKey}:${dateUtc}`;

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null;
};

const isStoredDailyAssignment = (
  value: unknown
): value is StoredDailyAssignment => {
  return (
    isRecord(value) &&
    typeof value.dateUtc === 'string' &&
    typeof value.caseId === 'string' &&
    typeof value.assignedAt === 'string'
  );
};

const isPlayerStats = (value: unknown): value is PlayerStats => {
  return (
    isRecord(value) &&
    typeof value.username === 'string' &&
    typeof value.currentStreak === 'number' &&
    typeof value.longestStreak === 'number' &&
    typeof value.totalCasesAttempted === 'number' &&
    typeof value.totalCasesSolved === 'number' &&
    typeof value.difficultyLevel === 'string' &&
    Array.isArray(value.recentHistory)
  );
};

const isDailyProgress = (value: unknown): value is DailyProgress => {
  return (
    isRecord(value) &&
    typeof value.dateUtc === 'string' &&
    typeof value.caseId === 'string' &&
    Array.isArray(value.inspectedIds) &&
    typeof value.contradictionAttempts === 'number' &&
    typeof value.contradictionSolved === 'boolean' &&
    typeof value.hintsUsed === 'number' &&
    typeof value.completed === 'boolean'
  );
};

const parseWithGuard = <T>(
  raw: string | undefined,
  guard: (value: unknown) => value is T
): T | null => {
  if (!raw) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return guard(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export class GameServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const getOrAssignDailyCase = async (
  store: KeyValueStore,
  dateUtc: string
): Promise<AuthorCase> => {
  const key = dailyKey(dateUtc);
  const existing = parseWithGuard(await store.get(key), isStoredDailyAssignment);
  if (existing) {
    const matched = getCaseById(existing.caseId);
    if (matched) {
      return matched;
    }
  }

  const assignedCase = getDailyCaseForDate(dateUtc);
  const record: StoredDailyAssignment = {
    dateUtc,
    caseId: assignedCase.caseId,
    assignedAt: new Date().toISOString(),
  };
  await store.set(key, JSON.stringify(record));
  return assignedCase;
};

const getOrCreatePlayerStats = async (
  store: KeyValueStore,
  userKey: string,
  username: string
): Promise<PlayerStats> => {
  const existing = parseWithGuard(
    await store.get(statsKey(userKey)),
    isPlayerStats
  );
  if (existing) {
    if (existing.username !== username && username !== 'operative') {
      const updated: PlayerStats = { ...existing, username };
      await store.set(statsKey(userKey), JSON.stringify(updated));
      return updated;
    }
    return existing;
  }

  const initial = createInitialPlayerStats(username);
  await store.set(statsKey(userKey), JSON.stringify(initial));
  return initial;
};

const createInitialProgress = (
  dateUtc: string,
  authorCase: AuthorCase,
  stats: PlayerStats
): DailyProgress => ({
  dateUtc,
  caseId: authorCase.caseId,
  inspectedIds: [],
  contradictionAttempts: 0,
  contradictionSolved: false,
  contradictionScore: 0,
  solvedPair: null,
  hintsUsed: 0,
  revealedHints: [],
  completed: false,
  selectedOptionId: null,
  isCorrect: null,
  scoreBreakdown: null,
  assignedDifficulty: stats.difficultyLevel,
  completedAt: null,
});

const getOrCreateProgress = async (
  store: KeyValueStore,
  userKey: string,
  dateUtc: string,
  authorCase: AuthorCase,
  stats: PlayerStats
): Promise<DailyProgress> => {
  const key = progressKey(userKey, dateUtc);
  const existing = parseWithGuard(await store.get(key), isDailyProgress);
  if (existing && existing.caseId === authorCase.caseId) {
    return existing;
  }

  const created = createInitialProgress(dateUtc, authorCase, stats);
  await store.set(key, JSON.stringify(created));
  return created;
};

const buildResolution = (
  authorCase: AuthorCase,
  previousDifficulty: PlayerStats['difficultyLevel'],
  newDifficulty: PlayerStats['difficultyLevel']
): CaseResolution => ({
  correctOptionId: authorCase.correctOptionId,
  contradictionPair: authorCase.contradictionPair,
  contradictionExplanation: authorCase.contradictionExplanation,
  explanation: authorCase.explanation,
  previousDifficulty,
  newDifficulty,
});

export const getSplashStatus = async (
  store: KeyValueStore,
  userKey: string,
  username: string,
  dateUtc: string
): Promise<SplashStatusResponse> => {
  const [authorCase, stats] = await Promise.all([
    getOrAssignDailyCase(store, dateUtc),
    getOrCreatePlayerStats(store, userKey, username),
  ]);

  const existingProgress = parseWithGuard(
    await store.get(progressKey(userKey, dateUtc)),
    isDailyProgress
  );

  return {
    dateUtc,
    caseNumber: authorCase.caseNumber,
    caseTitle: authorCase.title,
    caseDifficulty: authorCase.difficulty,
    completed: existingProgress?.completed ?? false,
    currentStreak: stats.currentStreak,
    difficultyLevel: stats.difficultyLevel,
    username: stats.username,
  };
};

export const initDailySession = async (
  store: KeyValueStore,
  userKey: string,
  username: string,
  dateUtc: string,
  now: Date = new Date()
): Promise<DailyInitResponse> => {
  const [authorCase, stats] = await Promise.all([
    getOrAssignDailyCase(store, dateUtc),
    getOrCreatePlayerStats(store, userKey, username),
  ]);
  const progress = await getOrCreateProgress(
    store,
    userKey,
    dateUtc,
    authorCase,
    stats
  );

  const difficultyConfig = getDifficultyConfig(
    progress.completed ? stats.difficultyLevel : progress.assignedDifficulty
  );

  const resolution = progress.completed
    ? buildResolution(
        authorCase,
        progress.assignedDifficulty,
        stats.difficultyLevel
      )
    : null;

  return {
    dailyCase: toPublicDailyCase(dateUtc, authorCase),
    progress,
    stats,
    difficultyConfig,
    resolution,
    nextResetMs: getMsUntilNextUtcDay(now),
  };
};

export const recordInspection = async (
  store: KeyValueStore,
  userKey: string,
  username: string,
  dateUtc: string,
  itemId: string
): Promise<InspectResponse> => {
  const [authorCase, stats] = await Promise.all([
    getOrAssignDailyCase(store, dateUtc),
    getOrCreatePlayerStats(store, userKey, username),
  ]);
  const progress = await getOrCreateProgress(
    store,
    userKey,
    dateUtc,
    authorCase,
    stats
  );

  const validItem = authorCase.items.some((item) => item.id === itemId);
  if (!validItem) {
    throw new GameServiceError(`Invalid dossier item: ${itemId}`, 400);
  }

  if (progress.completed) {
    return { progress };
  }

  if (!progress.inspectedIds.includes(itemId)) {
    const updated: DailyProgress = {
      ...progress,
      inspectedIds: [...progress.inspectedIds, itemId],
    };
    await store.set(progressKey(userKey, dateUtc), JSON.stringify(updated));
    return { progress: updated };
  }

  return { progress };
};

export const checkContradiction = async (
  store: KeyValueStore,
  userKey: string,
  username: string,
  dateUtc: string,
  itemIds: [string, string]
): Promise<ContradictionResponse> => {
  const [authorCase, stats] = await Promise.all([
    getOrAssignDailyCase(store, dateUtc),
    getOrCreatePlayerStats(store, userKey, username),
  ]);
  const progress = await getOrCreateProgress(
    store,
    userKey,
    dateUtc,
    authorCase,
    stats
  );

  if (progress.completed) {
    throw new GameServiceError('Daily case already completed', 409);
  }

  const [firstId, secondId] = itemIds;
  if (!firstId || !secondId || firstId === secondId) {
    throw new GameServiceError(
      'Select two distinct dossier items to cross-check',
      400
    );
  }

  const validIds = new Set(authorCase.items.map((item) => item.id));
  if (!validIds.has(firstId) || !validIds.has(secondId)) {
    throw new GameServiceError('One or more dossier items are invalid', 400);
  }

  if (progress.contradictionSolved) {
    return {
      matched: true,
      message: 'Contradiction already verified in this case file.',
      progress,
    };
  }

  if (progress.contradictionAttempts >= MAX_CONTRADICTION_ATTEMPTS) {
    throw new GameServiceError(
      'Maximum contradiction cross-check attempts reached for today',
      400
    );
  }

  const nextAttempts = progress.contradictionAttempts + 1;
  const [targetA, targetB] = authorCase.contradictionPair;
  const matched =
    (firstId === targetA && secondId === targetB) ||
    (firstId === targetB && secondId === targetA);

  const nextScore = calculateContradictionScore(matched, nextAttempts);

  const updated: DailyProgress = {
    ...progress,
    contradictionAttempts: nextAttempts,
    contradictionSolved: matched,
    contradictionScore: nextScore,
    solvedPair: matched ? [firstId, secondId] : null,
  };

  await store.set(progressKey(userKey, dateUtc), JSON.stringify(updated));

  if (matched) {
    return {
      matched: true,
      message: `Contradiction confirmed (+${nextScore} pts). Proceed to final deduction.`,
      progress: updated,
    };
  }

  const remaining = MAX_CONTRADICTION_ATTEMPTS - nextAttempts;
  const message =
    remaining > 0
      ? `No direct conflict detected between ${firstId} and ${secondId}. ${remaining} check${remaining === 1 ? '' : 's'} remaining.`
      : `No direct conflict detected between ${firstId} and ${secondId}. Cross-check allowance exhausted — proceed using the dossier evidence.`;

  return {
    matched: false,
    message,
    progress: updated,
  };
};

export const requestHint = async (
  store: KeyValueStore,
  userKey: string,
  username: string,
  dateUtc: string
): Promise<HintResponse> => {
  const [authorCase, stats] = await Promise.all([
    getOrAssignDailyCase(store, dateUtc),
    getOrCreatePlayerStats(store, userKey, username),
  ]);
  const progress = await getOrCreateProgress(
    store,
    userKey,
    dateUtc,
    authorCase,
    stats
  );

  if (progress.completed) {
    throw new GameServiceError(
      'Hints cannot be requested after completing the case',
      409
    );
  }

  const difficultyConfig = getDifficultyConfig(progress.assignedDifficulty);
  if (progress.hintsUsed >= difficultyConfig.maxHints) {
    throw new GameServiceError(
      `No hints available for ${progress.assignedDifficulty} clearance`,
      400
    );
  }

  const hintText = authorCase.hints[progress.hintsUsed];
  if (!hintText) {
    throw new GameServiceError('No more hints available for this case', 400);
  }

  const updated: DailyProgress = {
    ...progress,
    hintsUsed: progress.hintsUsed + 1,
    revealedHints: [...progress.revealedHints, hintText],
  };

  await store.set(progressKey(userKey, dateUtc), JSON.stringify(updated));

  return {
    hint: hintText,
    progress: updated,
  };
};

export const submitFinalAnswer = async (
  store: KeyValueStore,
  userKey: string,
  username: string,
  dateUtc: string,
  optionId: OptionId
): Promise<SubmitAnswerResponse> => {
  const [authorCase, stats] = await Promise.all([
    getOrAssignDailyCase(store, dateUtc),
    getOrCreatePlayerStats(store, userKey, username),
  ]);
  const progress = await getOrCreateProgress(
    store,
    userKey,
    dateUtc,
    authorCase,
    stats
  );

  if (progress.completed || stats.lastCompletedDate === dateUtc) {
    throw new GameServiceError(
      'Duplicate submission rejected: today’s daily case is already completed',
      409
    );
  }

  const validOption = authorCase.options.some((opt) => opt.id === optionId);
  if (!validOption) {
    throw new GameServiceError(`Invalid answer option: ${optionId}`, 400);
  }

  const isCorrect = optionId === authorCase.correctOptionId;
  const validItemIds = authorCase.items.map((item) => item.id);

  const scoreBreakdown = calculateScoreBreakdown({
    isCorrect,
    inspectedIds: progress.inspectedIds,
    validItemIds,
    contradictionSolved: progress.contradictionSolved,
    contradictionAttempts: progress.contradictionAttempts,
    hintsUsed: progress.hintsUsed,
  });

  const completedProgress: DailyProgress = {
    ...progress,
    completed: true,
    selectedOptionId: optionId,
    isCorrect,
    scoreBreakdown,
    completedAt: new Date().toISOString(),
  };

  const streakUpdate = updateStreak(stats, dateUtc, isCorrect);
  const nextAttempted = stats.totalCasesAttempted + 1;
  const nextSolved = stats.totalCasesSolved + (isCorrect ? 1 : 0);
  const nextCorrect = stats.correctAnswers + (isCorrect ? 1 : 0);
  const nextAccuracy = Math.round((nextCorrect / nextAttempted) * 100);

  const historyEntry: CaseHistoryEntry = {
    dateUtc,
    caseId: authorCase.caseId,
    caseTitle: authorCase.title,
    difficulty: authorCase.difficulty,
    solved: isCorrect,
    score: scoreBreakdown.total,
    hintsUsed: progress.hintsUsed,
    contradictionSolved: progress.contradictionSolved,
    contradictionAttempts: progress.contradictionAttempts,
  };

  const nextHistory = [
    historyEntry,
    ...stats.recentHistory.filter((entry) => entry.dateUtc !== dateUtc),
  ].slice(0, MAX_HISTORY_ENTRIES);

  const preliminaryStats: PlayerStats = {
    username: stats.username,
    currentStreak: streakUpdate.currentStreak,
    longestStreak: streakUpdate.longestStreak,
    totalCasesAttempted: nextAttempted,
    totalCasesSolved: nextSolved,
    correctAnswers: nextCorrect,
    accuracy: nextAccuracy,
    totalPoints: stats.totalPoints + scoreBreakdown.total,
    totalHintsUsed: stats.totalHintsUsed + progress.hintsUsed,
    totalAttempts:
      stats.totalAttempts + Math.max(1, progress.contradictionAttempts),
    difficultyLevel: stats.difficultyLevel,
    lastSolvedDate: streakUpdate.lastSolvedDate,
    lastCompletedDate: dateUtc,
    recentHistory: nextHistory,
  };

  const previousDifficulty = progress.assignedDifficulty;
  const newDifficulty = calculateAdaptiveDifficulty(preliminaryStats);
  const updatedStats: PlayerStats = {
    ...preliminaryStats,
    difficultyLevel: newDifficulty,
  };

  await Promise.all([
    store.set(
      progressKey(userKey, dateUtc),
      JSON.stringify(completedProgress)
    ),
    store.set(statsKey(userKey), JSON.stringify(updatedStats)),
  ]);

  return {
    progress: completedProgress,
    stats: updatedStats,
    difficultyConfig: getDifficultyConfig(newDifficulty),
    resolution: buildResolution(authorCase, previousDifficulty, newDifficulty),
  };
};
