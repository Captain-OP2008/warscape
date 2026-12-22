import { useEffect, useState } from 'react';

interface Props {
  leaving: boolean;
}

export default function Preloader({ leaving }: Props) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 760;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      // 先快后慢的缓动
      const eased = 1 - Math.pow(1 - p, 3);
      setProgress(Math.round(eased * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className={`preloader ${leaving ? 'is-leaving' : ''}`} aria-hidden={leaving}>
      <div className="preloader-grid" />
      <div className="preloader-inner">
        <div className="preloader-top">
          <span className="mono-tag">WARSCAPE / 战域</span>
          <span className="mono-tag">VOL. 01 — 2026</span>
        </div>
        <div className="preloader-mark">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <path d="M8 14 L25 50 L37 25 L56 50" fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="miter" />
            <circle cx="55" cy="14" r="4" fill="#ff5b2e" />
          </svg>
        </div>
        <h1 className="preloader-title">WARSCAPE</h1>
        <p className="preloader-sub">正在载入战域态势 · LOADING THE THEATER</p>
        <div className="preloader-bar">
          <span style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
        <div className="preloader-meta">
          <span>理解战争，才能守住和平。</span>
          <span className="preloader-count">{String(progress).padStart(3, '0')}</span>
        </div>
      </div>
    </div>
  );
}
