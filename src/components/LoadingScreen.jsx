import { useEffect, useState } from "react";
import { initDb } from "../db/appDb.js";

const STEPS = [
  "Initializing system…",
  "Loading register…",
  "Preparing visual change guide…",
  "ClearCount ready.",
];

export default function LoadingScreen({ onComplete }) {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let p = 0;
    const interval = setInterval(() => {
      p += 1;
      setProgress(p);
      if (p === 25) setStep(1);
      if (p === 55) setStep(2);
      if (p === 80) setStep(3);
      if (p >= 100) {
        clearInterval(interval);
        setDone(true);
        initDb()
          .catch(() => {})
          .finally(() => {
            setTimeout(onComplete, 600);
          });
      }
    }, 18);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className={`loader-wrap${done ? " loader-out" : ""}`}>
      <div className="loader-grid" />

      <div className="loader-orb">
        <div className="orb-ring r1" />
        <div className="orb-ring r2" />
        <div className="orb-ring r3" />
        <div className="orb-core" />
      </div>

      <div className="loader-brand">
        <span className="loader-ec">CLEAR</span>
        <span className="loader-count">COUNT</span>
      </div>

      <div className="loader-progress-wrap">
        <div className="loader-bar">
          <div className="loader-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="loader-step">{STEPS[step]}</span>
      </div>

      <span className="loader-version">IndexedDB · Menus and sales saved on device</span>
    </div>
  );
}
