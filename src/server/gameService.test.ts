import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateAdaptiveDifficulty,
  getDailyCaseIndex,
  getMsUntilNextUtcDay,
  getPreviousUtcDateString,
  getUtcDateString,
  updateStreak,
} from '../shared/daily.ts';
import { CASE_CATALOG, getDailyCaseForDate, toPublicDailyCase } from './data/cases.ts';
import {
  GameServiceError,
  checkContradiction,
  initDailySession,
  recordInspection,
  requestHint,
  submitFinalAnswer,
} from './core/gameService.ts';
import type { KeyValueStore } from './core/gameService';

const createMemoryStore = (): KeyValueStore => {
  const map = new Map<string, string>();
  return {
    get: async (key: string) => map.get(key),
    set: async (key: string, value: string) => {
      map.set(key, value);
      return 'OK';
    },
  };
};

void test('all authored cases are structurally valid and unambiguous', () => {
  assert.ok(CASE_CATALOG.length >= 8);
  const seenIds = new Set<string>();

  for (const entry of CASE_CATALOG) {
    assert.ok(!seenIds.has(entry.caseId), `Duplicate caseId: ${entry.caseId}`);
    seenIds.add(entry.caseId);

    const itemIds = new Set(entry.items.map((item) => item.id));
    assert.ok(entry.items.length >= 6);
    assert.ok(itemIds.has(entry.contradictionPair[0]));
    assert.ok(itemIds.has(entry.contradictionPair[1]));
    assert.notEqual(entry.contradictionPair[0], entry.contradictionPair[1]);

    const optionIds = new Set(entry.options.map((opt) => opt.id));
    assert.equal(optionIds.size, 4);
    assert.ok(optionIds.has(entry.correctOptionId));
    assert.equal(entry.hints.length, 3);
  }
});

void test('public daily case never leaks answers, hints, or explanations', () => {
  const authorCase = getDailyCaseForDate('2026-12-09');
  const publicCase = toPublicDailyCase('2026-12-09', authorCase);

  assert.equal('correctOptionId' in publicCase, false);
  assert.equal('contradictionPair' in publicCase, false);
  assert.equal('explanation' in publicCase, false);
  assert.equal('hints' in publicCase, false);
});

void test('UTC date boundaries and deterministic daily case assignment', () => {
  assert.equal(getUtcDateString(new Date('2026-12-09T23:59:59Z')), '2026-12-09');
  assert.equal(getUtcDateString(new Date('2026-12-10T00:00:00Z')), '2026-12-10');
  assert.equal(getPreviousUtcDateString('2026-03-01'), '2026-02-28');
  assert.equal(getPreviousUtcDateString('2027-01-01'), '2026-12-31');

  const msLeft = getMsUntilNextUtcDay(new Date('2026-12-09T23:59:00Z'));
  assert.equal(msLeft, 60_000);

  const idxA = getDailyCaseIndex('2026-12-09', CASE_CATALOG.length);
  const idxB = getDailyCaseIndex('2026-12-09', CASE_CATALOG.length);
  const idxNext = getDailyCaseIndex('2026-12-10', CASE_CATALOG.length);
  assert.equal(idxA, idxB);
  assert.notEqual(idxA, idxNext);
});

void test('all players share identical daily case and progress persists cleanly', async () => {
  const store = createMemoryStore();
  const dateUtc = '2026-12-09';

  const p1Init = await initDailySession(store, 'u1', 'alice', dateUtc);
  const p2Init = await initDailySession(store, 'u2', 'bob', dateUtc);

  assert.equal(p1Init.dailyCase.caseId, p2Init.dailyCase.caseId);
  assert.deepEqual(p1Init.dailyCase.items, p2Init.dailyCase.items);

  for (const item of p1Init.dailyCase.items) {
    await recordInspection(store, 'u1', 'alice', dateUtc, item.id);
  }

  const authorCase = getDailyCaseForDate(dateUtc);
  const wrongCheck = await checkContradiction(store, 'u1', 'alice', dateUtc, [
    'EV-1',
    'EV-2',
  ]);
  assert.equal(wrongCheck.matched, false);
  assert.equal(wrongCheck.progress.contradictionAttempts, 1);

  const rightCheck = await checkContradiction(
    store,
    'u1',
    'alice',
    dateUtc,
    authorCase.contradictionPair
  );
  assert.equal(rightCheck.matched, true);
  assert.equal(rightCheck.progress.contradictionScore, 10);

  const resumed = await initDailySession(store, 'u1', 'alice', dateUtc);
  assert.equal(resumed.progress.inspectedIds.length, authorCase.items.length);
  assert.equal(resumed.progress.contradictionSolved, true);
  assert.equal(resumed.resolution, null);
});

void test('scoring, duplicate submission prevention, and hints validation', async () => {
  const store = createMemoryStore();
  const dateUtc = '2026-12-09';
  const session = await initDailySession(store, 'u1', 'alice', dateUtc);
  const authorCase = getDailyCaseForDate(dateUtc);

  for (const item of session.dailyCase.items) {
    await recordInspection(store, 'u1', 'alice', dateUtc, item.id);
  }
  await checkContradiction(
    store,
    'u1',
    'alice',
    dateUtc,
    authorCase.contradictionPair
  );

  const submitted = await submitFinalAnswer(
    store,
    'u1',
    'alice',
    dateUtc,
    authorCase.correctOptionId
  );

  assert.equal(submitted.progress.completed, true);
  assert.deepEqual(submitted.progress.scoreBreakdown, {
    deduction: 50,
    evidence: 25,
    contradiction: 15,
    hintFree: 10,
    total: 100,
  });
  assert.equal(submitted.stats.totalPoints, 100);
  assert.equal(submitted.stats.currentStreak, 1);
  assert.equal(submitted.stats.difficultyLevel, 'Operator');

  await assert.rejects(
    () =>
      submitFinalAnswer(
        store,
        'u1',
        'alice',
        dateUtc,
        authorCase.correctOptionId
      ),
    (err: unknown) =>
      err instanceof GameServiceError && err.statusCode === 409
  );

  const reloadedAfter = await initDailySession(store, 'u1', 'alice', dateUtc);
  assert.equal(reloadedAfter.progress.completed, true);
  assert.equal(reloadedAfter.resolution?.correctOptionId, authorCase.correctOptionId);
});

void test('using a hint forfeits hint-free bonus', async () => {
  const store = createMemoryStore();
  const dateUtc = '2026-12-09';
  await initDailySession(store, 'u1', 'alice', dateUtc);
  const authorCase = getDailyCaseForDate(dateUtc);

  const hintRes = await requestHint(store, 'u1', 'alice', dateUtc);
  assert.equal(hintRes.progress.hintsUsed, 1);
  assert.equal(hintRes.hint, authorCase.hints[0]);

  const submitted = await submitFinalAnswer(
    store,
    'u1',
    'alice',
    dateUtc,
    authorCase.correctOptionId
  );
  assert.equal(submitted.progress.scoreBreakdown?.hintFree, 0);
  assert.equal(submitted.progress.scoreBreakdown?.deduction, 50);
});

void test('streak calculation and adaptive difficulty progression', () => {
  const day1 = updateStreak(
    { currentStreak: 0, longestStreak: 0, lastSolvedDate: null },
    '2026-12-01',
    true
  );
  assert.equal(day1.currentStreak, 1);
  assert.equal(day1.longestStreak, 1);

  const day2 = updateStreak(day1, '2026-12-02', true);
  assert.equal(day2.currentStreak, 2);
  assert.equal(day2.longestStreak, 2);

  const skipped = updateStreak(day2, '2026-12-04', true);
  assert.equal(skipped.currentStreak, 1);
  assert.equal(skipped.longestStreak, 2);

  const missed = updateStreak(day2, '2026-12-03', false);
  assert.equal(missed.currentStreak, 0);
  assert.equal(missed.longestStreak, 2);

  const ghostTier = calculateAdaptiveDifficulty({
    totalCasesSolved: 5,
    accuracy: 100,
    currentStreak: 5,
    recentHistory: [
      {
        dateUtc: '2026-12-05',
        caseId: 'c5',
        caseTitle: 'Case 5',
        difficulty: 'Ghost',
        solved: true,
        score: 100,
        hintsUsed: 0,
        contradictionSolved: true,
        contradictionAttempts: 1,
      },
      {
        dateUtc: '2026-12-04',
        caseId: 'c4',
        caseTitle: 'Case 4',
        difficulty: 'Specialist',
        solved: true,
        score: 100,
        hintsUsed: 0,
        contradictionSolved: true,
        contradictionAttempts: 1,
      },
      {
        dateUtc: '2026-12-03',
        caseId: 'c3',
        caseTitle: 'Case 3',
        difficulty: 'Analyst',
        solved: true,
        score: 90,
        hintsUsed: 0,
        contradictionSolved: true,
        contradictionAttempts: 2,
      },
    ],
  });
  assert.equal(ghostTier, 'Ghost');
});
