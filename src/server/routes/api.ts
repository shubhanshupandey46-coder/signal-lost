import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import type {
  ApiErrorResponse,
  ContradictionRequest,
  InspectRequest,
  SubmitAnswerRequest,
} from '../../shared/api';
import { getUtcDateString } from '../../shared/daily';
import type { OptionId } from '../../shared/types';
import {
  GameServiceError,
  checkContradiction,
  getSplashStatus,
  initDailySession,
  recordInspection,
  requestHint,
  submitFinalAnswer,
} from '../core/gameService';
import type { KeyValueStore } from '../core/gameService';

export const api = new Hono();

const redisStore: KeyValueStore = {
  get: (key: string) => redis.get(key),
  set: (key: string, value: string) => redis.set(key, value),
};

const isOptionId = (value: unknown): value is OptionId => {
  return value === 'A' || value === 'B' || value === 'C' || value === 'D';
};

const resolveIdentity = async (): Promise<{
  userKey: string;
  username: string;
} | null> => {
  const { postId, userId, username: ctxUsername, loid } = context;
  if (!postId) {
    return null;
  }

  let username = ctxUsername;
  if (!username) {
    try {
      username = await reddit.getCurrentUsername();
    } catch {
      username = undefined;
    }
  }

  const displayUsername = username ?? 'operative';
  const userKey =
    userId ??
    (username ? `u:${username}` : loid ? `loid:${loid}` : `anon:${postId}`);

  return { userKey, username: displayUsername };
};

const handleServiceError = (
  c: {
    json: <T>(data: T, status: 400 | 409 | 500) => Response;
  },
  error: unknown
): Response => {
  if (error instanceof GameServiceError) {
    const status = error.statusCode === 409 ? 409 : 400;
    return c.json<ApiErrorResponse>(
      { status: 'error', message: error.message },
      status
    );
  }
  console.error('SIGNAL LOST API error:', error);
  const message =
    error instanceof Error ? error.message : 'Unexpected server error';
  return c.json<ApiErrorResponse>({ status: 'error', message }, 500);
};

api.get('/splash', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ApiErrorResponse>(
      { status: 'error', message: 'postId is required in Devvit context' },
      400
    );
  }

  try {
    const dateUtc = getUtcDateString();
    const status = await getSplashStatus(
      redisStore,
      identity.userKey,
      identity.username,
      dateUtc
    );
    return c.json(status, 200);
  } catch (error) {
    return handleServiceError(c, error);
  }
});

api.get('/init', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ApiErrorResponse>(
      { status: 'error', message: 'postId is required in Devvit context' },
      400
    );
  }

  try {
    const now = new Date();
    const dateUtc = getUtcDateString(now);
    const payload = await initDailySession(
      redisStore,
      identity.userKey,
      identity.username,
      dateUtc,
      now
    );
    return c.json(payload, 200);
  } catch (error) {
    return handleServiceError(c, error);
  }
});

api.post('/inspect', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ApiErrorResponse>(
      { status: 'error', message: 'postId is required in Devvit context' },
      400
    );
  }

  try {
    const body = await c.req.json<Partial<InspectRequest>>();
    const itemId = typeof body.itemId === 'string' ? body.itemId.trim() : '';
    if (!itemId) {
      return c.json<ApiErrorResponse>(
        { status: 'error', message: 'itemId is required' },
        400
      );
    }

    const dateUtc = getUtcDateString();
    const result = await recordInspection(
      redisStore,
      identity.userKey,
      identity.username,
      dateUtc,
      itemId
    );
    return c.json(result, 200);
  } catch (error) {
    return handleServiceError(c, error);
  }
});

api.post('/contradiction', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ApiErrorResponse>(
      { status: 'error', message: 'postId is required in Devvit context' },
      400
    );
  }

  try {
    const body = await c.req.json<Partial<ContradictionRequest>>();
    const pair = body.itemIds;
    if (
      !Array.isArray(pair) ||
      pair.length !== 2 ||
      typeof pair[0] !== 'string' ||
      typeof pair[1] !== 'string'
    ) {
      return c.json<ApiErrorResponse>(
        {
          status: 'error',
          message: 'Two valid item IDs must be provided in itemIds',
        },
        400
      );
    }

    const dateUtc = getUtcDateString();
    const result = await checkContradiction(
      redisStore,
      identity.userKey,
      identity.username,
      dateUtc,
      [pair[0], pair[1]]
    );
    return c.json(result, 200);
  } catch (error) {
    return handleServiceError(c, error);
  }
});

api.post('/hint', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ApiErrorResponse>(
      { status: 'error', message: 'postId is required in Devvit context' },
      400
    );
  }

  try {
    const dateUtc = getUtcDateString();
    const result = await requestHint(
      redisStore,
      identity.userKey,
      identity.username,
      dateUtc
    );
    return c.json(result, 200);
  } catch (error) {
    return handleServiceError(c, error);
  }
});

api.post('/submit', async (c) => {
  const identity = await resolveIdentity();
  if (!identity) {
    return c.json<ApiErrorResponse>(
      { status: 'error', message: 'postId is required in Devvit context' },
      400
    );
  }

  try {
    const body = await c.req.json<Partial<SubmitAnswerRequest>>();
    if (!isOptionId(body.optionId)) {
      return c.json<ApiErrorResponse>(
        { status: 'error', message: 'A valid optionId (A-D) is required' },
        400
      );
    }

    const dateUtc = getUtcDateString();
    const result = await submitFinalAnswer(
      redisStore,
      identity.userKey,
      identity.username,
      dateUtc,
      body.optionId
    );
    return c.json(result, 200);
  } catch (error) {
    return handleServiceError(c, error);
  }
});
