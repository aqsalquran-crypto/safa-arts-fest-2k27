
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
        days: Math.floor(difference / 86400000),
        hours: Math.floor((difference / 3600000) % 24),
        minutes: Math.floor((difference / 60000) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      });
    }

    updateCountdown();

    const timer = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const items = [
    { label: "DAYS", value: timeLeft.days, id: "days" },
    { label: "HOURS", value: timeLeft.hours, id: "hours" },
    { label: "MINUTES", value: timeLeft.minutes, id: "minutes" },
    { label: "SECONDS", value: timeLeft.seconds, id: "seconds" },
  ];

  if (isStarted) {
    return (
      <section className="waq-countdown">
        <div className="waq-countdown-complete">
          <span className="waq-countdown-complete-icon">✦</span>
          <p>THE WAIT IS OVER</p>
          <h2>THE CELEBRATION BEGINS!</h2>
          <span>WAQOOLU · 2K27</span>
        </div>

        <style jsx>{`
          .waq-countdown {
            width: 100%;
          }

          .waq-countdown-complete {
            text-align: center;
            padding: 30px 18px;
            border: 1px solid rgba(22, 163, 74, 0.35);
            border-radius: 22px;
            background: linear-gradient(
              135deg,
              rgba(22, 131, 67, 0.14),
              rgba(36, 99, 199, 0.08)
            );
          }

          .waq-countdown-complete-icon {
            display: block;
            color: #22c55e;
            font-size: 30px;
            margin-bottom: 12px;
          }

          .waq-countdown-complete p {
            color: var(--muted-foreground);
            font-size: 10px;
            font-weight: 800;
            letter-spacing: 0.25em;
          }

          .waq-countdown-complete h2 {
            color: var(--foreground);
            font-size: clamp(19px, 4vw, 30px);
            font-weight: 900;
            letter-spacing: 0.04em;
            margin: 10px 0;
          }

          .waq-countdown-complete > span:last-child {
            color: #22a35a;
            font-size: 10px;
            font-weight: 800;
            letter-spacing: 0.2em;
          }
        `}</style>
      </section>
    );
  }

  return (
    <section className="waq-countdown">
      <div className="waq-countdown-heading">
        <span className="waq-countdown-line" />
        <span>THE COUNTDOWN HAS BEGUN</span>
        <span className="waq-countdown-line" />
      </div>

      <div className="waq-countdown-grid">
        {items.map((item) => (
          <div className="waq-countdown-card" key={item.id}>
            <div className="waq-countdown-card-top">
              <span className="waq-countdown-dot" />
              <span>WAQOOLU</span>
            </div>

            <div className="waq-countdown-number-wrap">
              <span
                className="waq-countdown-number"
                key={item.value}
              >
                {String(item.value).padStart(2, "0")}
              </span>
            </div>

            <div className="waq-countdown-card-bottom">
              <span>{item.label}</span>
              <span className="waq-countdown-indicator">✦</span>
            </div>
          </div>
        ))}
      </div>

      <div className="waq-countdown-footer">
        <span className="waq-countdown-footer-line" />
        <div>
          <span className="waq-countdown-event">EVENT BEGINS</span>
          <strong>02 JANUARY 2027</strong>
          <span className="waq-countdown-time">06:00 PM · IST</span>
        </div>
        <span className="waq-countdown-footer-line" />
      </div>

      <style jsx>{`
        .waq-countdown {
          width: 100%;
          max-width: 760px;
          margin-inline: auto;
          position: relative;
          isolation: isolate;
        }

        .waq-countdown-heading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          margin-bottom: 20px;
          color: var(--muted-foreground);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.22em;
          text-align: center;
        }

        .waq-countdown-line {
          width: 30px;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            #22a35a
          );
        }

        .waq-countdown-line:last-child {
          transform: rotate(180deg);
        }

        .waq-countdown-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
        }

        .waq-countdown-card {
          min-width: 0;
          position: relative;
          overflow: hidden;
          padding: 13px 10px 11px;
          border: 1px solid var(--border);
          border-radius: 17px;
          background: linear-gradient(
            145deg,
            var(--card),
            var(--background)
          );
          box-shadow:
            0 10px 30px rgba(0, 0, 0, 0.07),
            inset 0 1px 0 rgba(255, 255, 255, 0.07);
          transition:
            transform 250ms ease,
            border-color 250ms ease,
            box-shadow 250ms ease;
        }

        .waq-countdown-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 15%;
          right: 15%;
          height: 2px;
          border-radius: 10px;
          background: linear-gradient(
            90deg,
            transparent,
            #168343,
            #2463c7,
            transparent
          );
          opacity: 0.9;
        }

        .waq-countdown-card:hover {
          transform: translateY(-5px);
          border-color: rgba(22, 163, 74, 0.5);
          box-shadow: 0 15px 35px rgba(22, 131, 67, 0.12);
        }

        .waq-countdown-card-top {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          color: var(--muted-foreground);
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 0.17em;
        }

        .waq-countdown-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #22a35a;
          box-shadow: 0 0 9px #22a35a;
          animation: waq-pulse 1.8s ease-in-out infinite;
        }

        .waq-countdown-number-wrap {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 88px;
          overflow: hidden;
        }

        .waq-countdown-number {
          display: block;
          color: var(--foreground);
          font-size: clamp(32px, 6vw, 61px);
          line-height: 1;
          font-weight: 900;
          letter-spacing: -0.055em;
          font-variant-numeric: tabular-nums;
          text-shadow: 0 0 25px rgba(22, 163, 74, 0.14);
          animation: waq-number-in 350ms ease both;
        }

        .waq-countdown-card-bottom {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          color: #22a35a;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 0.2em;
        }

        .waq-countdown-indicator {
          font-size: 10px;
          opacity: 0.8;
        }

        .waq-countdown-footer {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          margin-top: 23px;
          text-align: center;
        }

        .waq-countdown-footer > div {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .waq-countdown-footer-line {
          width: 48px;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            var(--border)
          );
        }

        .waq-countdown-footer-line:last-child {
          transform: rotate(180deg);
        }

        .waq-countdown-event {
          color: var(--muted-foreground);
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 0.2em;
        }

        .waq-countdown-footer strong {
          color: var(--foreground);
          font-size: 13px;
          font-weight: 900;
          letter-spacing: 0.12em;
        }

        .waq-countdown-time {
          color: #22a35a;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.15em;
        }

        @keyframes waq-pulse {
          0%, 100% {
            opacity: 0.5;
            transform: scale(0.85);
          }

          50% {
            opacity: 1;
            transform: scale(1.2);
          }
        }

        @keyframes waq-number-in {
          from {
            opacity: 0.3;
            transform: translateY(9px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 520px) {
          .waq-countdown-grid {
            gap: 7px;
          }

          .waq-countdown-card {
            padding: 12px 5px 10px;
            border-radius: 13px;
          }

          .waq-countdown-card-top {
            font-size: 6px;
            letter-spacing: 0.1em;
          }

          .waq-countdown-number-wrap {
            min-height: 67px;
          }

          .waq-countdown-number {
            font-size: clamp(27px, 8vw, 42px);
          }

          .waq-countdown-card-bottom {
            font-size: 7px;
            letter-spacing: 0.13em;
          }

          .waq-countdown-heading {
            font-size: 8px;
            gap: 8px;
          }

          .waq-countdown-line {
            width: 17px;
          }

          .waq-countdown-footer {
            gap: 10px;
            margin-top: 19px;
          }

          .waq-countdown-footer-line {
            width: 25px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .waq-countdown *,
          .waq-countdown *::before {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </section>
  );
}
