import { useCallback, useEffect, useState } from 'react';
import type {
  ApiErrorResponse,
  ContradictionResponse,
  DailyInitResponse,
  HintResponse,
  InspectResponse,
  SubmitAnswerResponse,
} from '../../shared/api';
import type { OptionId } from '../../shared/types';

export type GameScreen =
  | 'intro'
  | 'briefing'
  | 'investigation'
  | 'contradiction'
  | 'submit'
  | 'results'
  | 'stats';

type HookState = {
  data: DailyInitResponse | null;
  loading: boolean;
  busy: boolean;
  error: string | null;
  feedbackMessage: { tone: 'success' | 'warn' | 'error'; text: string } | null;
};

type FetchSessionResult =
  | { ok: true; payload: DailyInitResponse }
  | { ok: false; error: string };

const readErrorMessage = async (
  res: Response,
  fallback: string
): Promise<string> => {
  try {
    const parsed: unknown = await res.json();
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'message' in parsed &&
      typeof parsed.message === 'string'
    ) {
      return parsed.message;
    }
  } catch {
    // Ignore parse error and use HTTP fallback
  }
  return `${fallback} (HTTP ${res.status})`;
};

export const useSignalLost = () => {
  const [state, setState] = useState<HookState>({
    data: null,
    loading: true,
    busy: false,
    error: null,
    feedbackMessage: null,
  });

  const [screen, setScreen] = useState<GameScreen>('intro');

  const fetchSessionPayload = useCallback(async (): Promise<FetchSessionResult> => {
    const res = await fetch('/api/init');
    if (!res.ok) {
      const msg = await readErrorMessage(res, 'Failed to initialize case');
      return { ok: false, error: msg };
    }
    const payload: DailyInitResponse = await res.json();
    return { ok: true, payload };
  }, []);

  const loadSession = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const result = await fetchSessionPayload();
      if (!result.ok) {
        setState((prev) => ({ ...prev, loading: false, error: result.error }));
        return;
      }
      setState({
        data: result.payload,
        loading: false,
        busy: false,
        error: null,
        feedbackMessage: null,
      });
      if (result.payload.progress.completed) {
        setScreen('results');
      }
    } catch {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: 'Unable to reach SIGNAL LOST server. Please retry.',
      }));
    }
  }, [fetchSessionPayload]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const result = await fetchSessionPayload();
        if (!active) {
          return;
        }
        if (!result.ok) {
          setState((prev) => ({
            ...prev,
            loading: false,
            error: result.error,
          }));
          return;
        }
        setState({
          data: result.payload,
          loading: false,
          busy: false,
          error: null,
          feedbackMessage: null,
        });
        if (result.payload.progress.completed) {
          setScreen('results');
        }
      } catch {
        if (active) {
          setState((prev) => ({
            ...prev,
            loading: false,
            error: 'Unable to reach SIGNAL LOST server. Please retry.',
          }));
        }
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [fetchSessionPayload]);

  const inspectItem = useCallback(
    async (itemId: string) => {
      const current = state.data;
      if (!current || current.progress.completed) {
        return;
      }
      if (current.progress.inspectedIds.includes(itemId)) {
        return;
      }

      try {
        const res = await fetch('/api/inspect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ itemId }),
        });
        if (!res.ok) {
          return;
        }
        const result: InspectResponse = await res.json();
        setState((prev) => {
          if (!prev.data) {
            return prev;
          }
          return {
            ...prev,
            data: { ...prev.data, progress: result.progress },
          };
        });
      } catch {
        // Non-blocking inspection sync
      }
    },
    [state.data]
  );

  const submitContradiction = useCallback(
    async (itemIds: [string, string]) => {
      setState((prev) => ({ ...prev, busy: true, feedbackMessage: null }));
      try {
        const res = await fetch('/api/contradiction', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ itemIds }),
        });
        if (!res.ok) {
          const msg = await readErrorMessage(
            res,
            'Contradiction check failed'
          );
          setState((prev) => ({
            ...prev,
            busy: false,
            feedbackMessage: { tone: 'error', text: msg },
          }));
          return;
        }
        const result: ContradictionResponse = await res.json();
        setState((prev) => {
          if (!prev.data) {
            return { ...prev, busy: false };
          }
          return {
            ...prev,
            busy: false,
            data: { ...prev.data, progress: result.progress },
            feedbackMessage: {
              tone: result.matched ? 'success' : 'warn',
              text: result.message,
            },
          };
        });
      } catch {
        setState((prev) => ({
          ...prev,
          busy: false,
          feedbackMessage: {
            tone: 'error',
            text: 'Network error while verifying contradiction.',
          },
        }));
      }
    },
    []
  );

  const requestHint = useCallback(async () => {
    setState((prev) => ({ ...prev, busy: true, feedbackMessage: null }));
    try {
      const res = await fetch('/api/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (!res.ok) {
        const msg = await readErrorMessage(res, 'Could not unlock hint');
        setState((prev) => ({
          ...prev,
          busy: false,
          feedbackMessage: { tone: 'warn', text: msg },
        }));
        return;
      }
      const result: HintResponse = await res.json();
      setState((prev) => {
        if (!prev.data) {
          return { ...prev, busy: false };
        }
        return {
          ...prev,
          busy: false,
          data: { ...prev.data, progress: result.progress },
          feedbackMessage: {
            tone: 'warn',
            text: 'Tactical hint decrypted. Hint-free bonus is no longer active for today.',
          },
        };
      });
    } catch {
      setState((prev) => ({
        ...prev,
        busy: false,
        feedbackMessage: {
          tone: 'error',
          text: 'Network error while retrieving hint.',
        },
      }));
    }
  }, []);

  const submitFinalDeduction = useCallback(async (optionId: OptionId) => {
    setState((prev) => ({ ...prev, busy: true, feedbackMessage: null }));
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ optionId }),
      });
      if (!res.ok) {
        const msg = await readErrorMessage(res, 'Submission rejected');
        const errPayload: ApiErrorResponse = { status: 'error', message: msg };
        setState((prev) => ({
          ...prev,
          busy: false,
          feedbackMessage: { tone: 'error', text: errPayload.message },
        }));
        return false;
      }
      const result: SubmitAnswerResponse = await res.json();
      setState((prev) => {
        if (!prev.data) {
          return { ...prev, busy: false };
        }
        return {
          ...prev,
          busy: false,
          data: {
            ...prev.data,
            progress: result.progress,
            stats: result.stats,
            difficultyConfig: result.difficultyConfig,
            resolution: result.resolution,
          },
          feedbackMessage: null,
        };
      });
      setScreen('results');
      return true;
    } catch {
      setState((prev) => ({
        ...prev,
        busy: false,
        feedbackMessage: {
          tone: 'error',
          text: 'Network error while submitting deduction.',
        },
      }));
      return false;
    }
  }, []);

  const clearFeedback = useCallback(() => {
    setState((prev) => ({ ...prev, feedbackMessage: null }));
  }, []);

  return {
    data: state.data,
    loading: state.loading,
    busy: state.busy,
    error: state.error,
    feedbackMessage: state.feedbackMessage,
    screen,
    setScreen,
    reload: loadSession,
    inspectItem,
    submitContradiction,
    requestHint,
    submitFinalDeduction,
    clearFeedback,
  };
};
