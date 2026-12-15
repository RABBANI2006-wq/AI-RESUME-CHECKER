import React, { useEffect, useState } from "react";

export default function ScoreRing({ score, label }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const dur = 900;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / dur);
      setShown(Math.round(score * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const r = 70;
  const c = 2 * Math.PI * r;
  const color = score >= 75 ? "var(--good)" : score >= 50 ? "var(--warn)" : "var(--bad)";
  return (
    <div className="ring" role="img" aria-label={`Score ${score} out of 100`}>
      <svg viewBox="0 0 180 180">
        <circle cx="90" cy="90" r={r} className="ring-track" />
        <circle
          cx="90" cy="90" r={r} className="ring-bar"
          stroke={color}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - shown / 100)}
          transform="rotate(-90 90 90)"
        />
      </svg>
      <div className="ring-text">
        <strong>{shown}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}
