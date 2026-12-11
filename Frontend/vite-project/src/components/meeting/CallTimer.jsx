import { useEffect, useState } from "react";

const pad = (value) => String(value).padStart(2, "0");

const formatDuration = (milliseconds) => {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`;
};

// Time spent in the call, counted from the moment this client joined.
export default function CallTimer({ since, className }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!since) return undefined;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [since]);

  if (!since) return null;

  return (
    <span className={className} role="timer" aria-label="Time in call">
      {formatDuration(now - since)}
    </span>
  );
}
