import { useEffect, useRef, useState } from 'react';
import { useDb } from '@/services/db';

/**
 * Runs a service call and runs it again whenever library data changes, so one renewal or approval updates every card
 * on the page. With a real backend, swap the store subscription for realtime events or query invalidation.
 */
export function useService<T>(
  load: () => Promise<T>,
  deps: unknown[] = [],
): { data: T | undefined; error: boolean } {
  const [state, setState] = useState<{ data: T | undefined; error: boolean }>({
    data: undefined,
    error: false,
  });
  const loadRef = useRef(load);
  loadRef.current = load;
  useEffect(() => {
    let live = true;
    const run = () =>
      loadRef.current().then(
        (data) => live && setState({ data, error: false }),
        () => live && setState((s) => ({ ...s, error: true })),
      );
    run();
    const stop = useDb.subscribe(run);
    return () => {
      live = false;
      stop();
    };
    // The caller's deps decide when to reload; `load` is read through a ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}
