import { useEffect, useRef } from "react";

export type UseIdleProps = {
  onIdle: () => void;
  interval: number;
  watch: React.DependencyList;
  repeat?: boolean;
  triggerOnMonth?: boolean;
};

export function useIdle({
  onIdle,
  interval,
  watch,
  repeat = false,
  triggerOnMonth = false,
}: UseIdleProps) {
  // Refs: only the timers read these, so changing them must not restart the timers
  const ready = useRef(triggerOnMonth);
  const onIdleRef = useRef(onIdle);
  onIdleRef.current = onIdle;

  useEffect(() => {
    const timeout = setTimeout(() => (ready.current = false), interval);
    return () => clearTimeout(timeout);
  }, [interval, repeat]);

  useEffect(
    () => {
      const it = (repeat ? setInterval : setTimeout)(() => {
        if (ready.current) onIdleRef.current?.();
        ready.current = true;
      }, interval);
      return () => (repeat ? clearInterval : clearTimeout)(it);
    },
    // `watch` is the caller's own dependency list: restart the timer when it changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [...Array.from(watch || []), interval, repeat]
  );
  return {};
}
