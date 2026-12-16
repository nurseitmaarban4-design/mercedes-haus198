import { useEffect, useState } from 'react';

/** Local Tbilisi time (UTC+4), ticking only while `active`. */
export function useClock(active: boolean, timeZone = 'Asia/Tbilisi'): string {
  const format = () =>
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone }).format(new Date());
  const [time, setTime] = useState(format);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setTime(format()), 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, timeZone]);
  return time;
}
