
"use client";

import { useEffect, useState } from "react";

const targetDate = new Date("2027-01-02T18:00:00+05:30").getTime();

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const initialTime: TimeLeft = {
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
};

export default function Countdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(initialTime);
  const [isStarted, setIsStarted] = useState(false);

  useEffect(() => {
    function updateCountdown() {
      const difference = targetDate - Date.now();

      if (difference <= 0) {
        setTimeLeft(initialTime);
        setIsStarted(true);
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / (1000 * 60)) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      });
    }

    updateCountdown();

    const timer = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (isStarted) {
    return (
      <h2 className="countdown-started">
        THE CELEBRATION BEGINS!
      </h2>
    );
  }

  const items = [
    { label: "DAYS", value: timeLeft.days },
    { label: "HOURS", value: timeLeft.hours },
    { label: "MINUTES", value: timeLeft.minutes },
    { label: "SECONDS", value: timeLeft.seconds },
  ];

  return (
    <div className="countdown-grid">
      {items.map((item) => (
        <div className="countdown-unit" key={item.label}>
          <span className="countdown-value" key={item.value}>
            {String(item.value).padStart(2, "0")}
          </span>
          <span className="countdown-label">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
