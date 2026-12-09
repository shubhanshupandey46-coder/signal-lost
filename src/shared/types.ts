export type DifficultyLevel =
  | 'Recruit'
  | 'Operator'
  | 'Analyst'
  | 'Specialist'
  | 'Ghost';

export const DIFFICULTY_LEVELS: readonly DifficultyLevel[] = [
  'Recruit',
  'Operator',
  'Analyst',
  'Specialist',
  'Ghost',
];

export type DifficultyConfig = {
  level: DifficultyLevel;
  maxHints: number;
  clearanceLabel: string;
  description: string;
};

export type DossierCategory = 'evidence' | 'witness' | 'timeline';

export type DossierItem = {
  id: string;
  category: DossierCategory;
  title: string;
  source: string;
  timestamp: string;
  summary: string;
  detail: string;
};

export type OptionId = 'A' | 'B' | 'C' | 'D';

export type CaseOption = {
  id: OptionId;
  label: string;
  description: string;
};

export type PublicDailyCase = {
  dateUtc: string;
  caseId: string;
  caseNumber: string;
  title: string;
  location: string;
  timeWindow: string;
  difficulty: DifficultyLevel;
  briefing: string;
  items: DossierItem[];
  question: string;
  options: CaseOption[];
};

export type ScoreBreakdown = {
  deduction: number;
  evidence: number;
  contradiction: number;
  hintFree: number;
  total: number;
};

export type DailyProgress = {
  dateUtc: string;
  caseId: string;
  inspectedIds: string[];
  contradictionAttempts: number;
  contradictionSolved: boolean;
  contradictionScore: number;
  solvedPair: [string, string] | null;
  hintsUsed: number;
  revealedHints: string[];
  completed: boolean;
  selectedOptionId: OptionId | null;
  isCorrect: boolean | null;
  scoreBreakdown: ScoreBreakdown | null;
  assignedDifficulty: DifficultyLevel;
  completedAt: string | null;
};

export type CaseHistoryEntry = {
  dateUtc: string;
  caseId: string;
  caseTitle: string;
  difficulty: DifficultyLevel;
  solved: boolean;
  score: number;
  hintsUsed: number;
  contradictionSolved: boolean;
  contradictionAttempts: number;
};

export type PlayerStats = {
  username: string;
  currentStreak: number;
  longestStreak: number;
  totalCasesAttempted: number;
  totalCasesSolved: number;
  correctAnswers: number;
  accuracy: number;
  totalPoints: number;
  totalHintsUsed: number;
  totalAttempts: number;
  difficultyLevel: DifficultyLevel;
  lastSolvedDate: string | null;
  lastCompletedDate: string | null;
  recentHistory: CaseHistoryEntry[];
};

export type CaseResolution = {
  correctOptionId: OptionId;
  contradictionPair: [string, string];
  contradictionExplanation: string;
  explanation: string;
  previousDifficulty: DifficultyLevel;
  newDifficulty: DifficultyLevel;
};
