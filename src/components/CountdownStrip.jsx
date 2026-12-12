import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

// Official start & end timestamps in IST (+05:30)
const EVENT_START_MS = new Date('2027-01-15T09:00:00+05:30').getTime();
const EVENT_END_MS = new Date('2027-01-17T23:59:59+05:30').getTime();

const getTimeRemaining = () => {
  const now = Date.now();
  if (now > EVENT_END_MS) {
    return { status: 'ended', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  if (now >= EVENT_START_MS) {
    return { status: 'live', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const diff = EVENT_START_MS - now;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { status: 'upcoming', days, hours, minutes, seconds };
};

const pad2 = (n) => String(n).padStart(2, '0');

export default function CountdownStrip() {
  const [timeLeft, setTimeLeft] = useState(getTimeRemaining);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeRemaining());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (timeLeft.status === 'live') {
    return (
      <div className="countdown-strip" aria-live="polite">
        <div className="countdown-meta">
          <span className="countdown-live-dot" aria-hidden="true" />
          <div>
            <strong>GEF PUNE 2027 IS LIVE NOW</strong>
            <span>15–17 January 2027 · The Orchid Hotel, Balewadi, Pune</span>
          </div>
        </div>
      </div>
    );
  }

  if (timeLeft.status === 'ended') {
    return (
      <div className="countdown-strip">
        <div className="countdown-meta">
          <Clock size={18} style={{ color: 'var(--gold-light)' }} />
          <div>
            <strong>GEF PUNE 2027 CONCLUDED</strong>
            <span>Thank you for being part of Global Entrepreneurs Forum Pune 2027</span>
          </div>
        </div>
      </div>
    );
  }

  const units = [
    { value: pad2(timeLeft.days), label: 'Days' },
    { value: pad2(timeLeft.hours), label: 'Hours' },
    { value: pad2(timeLeft.minutes), label: 'Mins' },
    { value: pad2(timeLeft.seconds), label: 'Secs' },
  ];

  return (
    <div className="countdown-strip" aria-label="Countdown to GEF Pune 2027">
      <div className="countdown-meta">
        <span className="countdown-live-dot" aria-hidden="true" />
        <div>
          <strong>COUNTDOWN TO GEF PUNE 2027</strong>
          <span>15, 16 &amp; 17 January 2027 · The Orchid Hotel, Balewadi, Pune</span>
        </div>
      </div>

      <div className="countdown-units" role="timer" aria-live="off">
        {units.map((u, idx) => (
          <React.Fragment key={u.label}>
            <div className="countdown-unit">
              <span className="countdown-num">{u.value}</span>
              <span className="countdown-label">{u.label}</span>
            </div>
            {idx < units.length - 1 && (
              <span className="countdown-sep" aria-hidden="true">:</span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
