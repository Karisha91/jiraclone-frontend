import { useCallback, useEffect, useState } from "react";

interface Answer<T> {
  load: () => Promise<T>;
  data?: T;
  error?: unknown;
}

/**
 * Loads data when the page opens, and again when `load` changes, so wrap it in useCallback.
 * There is no data and no error while it loads.
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [answer, setAnswer] = useState<Answer<T> | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let outdated = false; // a slow answer to an earlier request must not replace a newer one
    load().then(
      (data) => !outdated && setAnswer({ load, data }),
      // When a reload fails, what is on the screen stays
      (error: unknown) => !outdated && setAnswer((prev) => (prev?.load === load && prev.data !== undefined ? prev : { load, error })),
    );
    return () => {
      outdated = true;
    };
  }, [load, attempt]);

  /** Loads again. What is on the screen stays until the answer is there. */
  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  /** For Try again: shows that it is loading. */
  const retry = useCallback(() => {
    setAnswer(null);
    reload();
  }, [reload]);
  /** Changes what is on the screen, for example before the server has answered. */
  const setData = useCallback(
    (change: (data: T) => T) =>
      setAnswer((prev) => (prev?.load === load && prev.data !== undefined ? { load, data: change(prev.data) } : prev)),
    [load],
  );

  const current = answer?.load === load ? answer : null;
  return { data: current?.data, error: current?.error, reload, retry, setData };
}
