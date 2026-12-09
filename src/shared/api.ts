import type {
  CaseResolution,
  DailyProgress,
  DifficultyConfig,
  DifficultyLevel,
  OptionId,
  PlayerStats,
  PublicDailyCase,
} from './types';

export type ApiErrorResponse = {
  status: 'error';
  message: string;
};

export type SplashStatusResponse = {
  dateUtc: string;
  caseNumber: string;
  caseTitle: string;
  caseDifficulty: DifficultyLevel;
  completed: boolean;
  currentStreak: number;
  difficultyLevel: DifficultyLevel;
  username: string;
};

export type DailyInitResponse = {
  dailyCase: PublicDailyCase;
  progress: DailyProgress;
  stats: PlayerStats;
  difficultyConfig: DifficultyConfig;
  resolution: CaseResolution | null;
  nextResetMs: number;
};

export type InspectRequest = {
  itemId: string;
};

export type InspectResponse = {
  progress: DailyProgress;
};

export type ContradictionRequest = {
  itemIds: [string, string];
};

export type ContradictionResponse = {
  matched: boolean;
  message: string;
  progress: DailyProgress;
};

export type HintResponse = {
  hint: string;
  progress: DailyProgress;
};

export type SubmitAnswerRequest = {
  optionId: OptionId;
};

export type SubmitAnswerResponse = {
  progress: DailyProgress;
  stats: PlayerStats;
  difficultyConfig: DifficultyConfig;
  resolution: CaseResolution;
};
