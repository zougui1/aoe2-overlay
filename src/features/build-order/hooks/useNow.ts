import { useEffect, useState } from "react";

const TICK_INTERVAL = 250;

/** The current time, only updated while active. */
export function useNow(active: boolean): number {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (!active) {
      return;
    }

    const interval = setInterval(() => setNow(Date.now()), TICK_INTERVAL);

    return () => clearInterval(interval);
  }, [active]);

  return now;
}
