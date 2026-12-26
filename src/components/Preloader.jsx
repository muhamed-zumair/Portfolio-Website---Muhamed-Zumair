import React, { useEffect, useState } from 'react';
import { motion as Motion } from 'framer-motion';
import './Preloader.css';

const WAVE_PATH_FRONT =
  'M 0 0 Q 112.5 -18 225 0 T 450 0 T 675 0 T 900 0 T 1125 0 T 1350 0 T 1575 0 T 1800 0 L 1800 260 L 0 260 Z';

const WAVE_PATH_BACK =
  'M 0 4 Q 112.5 20 225 4 T 450 4 T 675 4 T 900 4 T 1125 4 T 1350 4 T 1575 4 T 1800 4 L 1800 260 L 0 260 Z';

const BOOT_STEPS = [
  { threshold: 0, label: 'initializing runtime environment...' },
  { threshold: 26, label: 'compiling ui components & motion...' },
  { threshold: 58, label: 'hydrating hero assets [model.webp]...' },
  { threshold: 88, label: 'finalizing render pipeline...' },
  { threshold: 100, label: 'system ready [200 OK]' },
];

const Preloader = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState('loading'); // 'loading' | 'filled' | 'exiting'

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    let isMounted = true;
    let assetsLoaded = 0;
    const totalAssets = 2;

    // Preload critical hero image and navbar logo during the animation
    ['/model.webp', '/logo.png'].forEach((src) => {
      const img = new Image();
      img.src = src;
      const done = () => {
        assetsLoaded += 1;
      };
      img.onload = done;
      img.onerror = done;
    });

    const duration = 2200;
    const startTime = performance.now();
    let frameId;
    let exitTimerId;
    let completeTimerId;

    const tick = (now) => {
      if (!isMounted) return;
      const elapsed = now - startTime;
      const raw = Math.min(elapsed / duration, 1);
      // Smooth ease-in-out curve for liquid rise
      const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      let nextProgress = Math.round(eased * 100);

      // Hold briefly at 99% if critical assets are still decoding (max 1s extra)
      if (nextProgress >= 100 && assetsLoaded < totalAssets && elapsed < duration + 1000) {
        nextProgress = 99;
      }

      setProgress(nextProgress);

      if (nextProgress < 100) {
        frameId = requestAnimationFrame(tick);
      } else {
        setPhase('filled');
        exitTimerId = setTimeout(() => {
          if (isMounted) setPhase('exiting');
        }, 340);
        completeTimerId = setTimeout(() => {
          if (isMounted) {
            document.body.style.overflow = '';
            onComplete();
          }
        }, 1240);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      isMounted = false;
      cancelAnimationFrame(frameId);
      clearTimeout(exitTimerId);
      clearTimeout(completeTimerId);
      document.body.style.overflow = '';
    };
  }, [onComplete]);

  // Rise smoothly from bottom of letters (198) to above top of letters (12)
  const waveY = 198 - (progress / 100) * 186;
  const isExiting = phase === 'exiting';
  const isFilled = phase === 'filled' || isExiting;

  const currentStep =
    [...BOOT_STEPS].reverse().find((step) => progress >= step.threshold) || BOOT_STEPS[0];

  return (
    <Motion.div
      className={`preloader-root ${isExiting ? 'is-exiting' : ''}`}
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={{ duration: 0.75, delay: isExiting ? 0.15 : 0, ease: [0.4, 0, 0.2, 1] }}
      aria-label="Loading portfolio"
      role="status"
    >
      {/* Subtle Developer Grid & Radial Glow */}
      <div className="preloader-grid-bg" aria-hidden="true" />
      <div className="preloader-glow" aria-hidden="true" />

      {/* Minimal Technical Corner HUD */}
      <div className={`preloader-hud ${isFilled ? 'is-hidden' : ''}`} aria-hidden="true">
        <div className="hud-corner hud-top-left">
          <span className="hud-dot" />
          <span>SYS // PORTFOLIO.DEV</span>
        </div>
        <div className="hud-corner hud-top-right">
          <span>REACT • UI/UX • FULL-STACK</span>
        </div>
        <div className="hud-corner hud-bottom-left">
          <span className="hud-prompt">&gt;</span>
          <span className="hud-log">{currentStep.label}</span>
          <span className="hud-cursor">_</span>
        </div>
        <div className="hud-corner hud-bottom-right">
          <span>MUHAMED ZUMAIR © {new Date().getFullYear()}</span>
        </div>
      </div>

      {/* Main Centerpiece Stage with Zoom-Through Exit */}
      <Motion.div
        className="preloader-stage"
        initial={{ scale: 1, opacity: 1 }}
        animate={
          isExiting
            ? { scale: 4.2, opacity: 0 }
            : { scale: 1, opacity: 1 }
        }
        transition={{
          duration: 0.85,
          ease: [0.65, 0, 0.35, 1],
        }}
      >
        <div className="preloader-wordmark-box">
          {/* Code-style Role Tag Above Wordmark */}
          <div className={`preloader-code-tag ${isFilled ? 'is-hidden' : ''}`}>
            <span className="code-bracket">&lt;</span>
            <span>DESIGNER</span>
            <span className="code-sep">/</span>
            <span>DEVELOPER</span>
            <span className="code-bracket">/&gt;</span>
          </div>

          <svg
            viewBox="0 0 900 220"
            className="preloader-wordmark-svg"
            role="img"
            aria-label="ZUMAIR"
          >
            <defs>
              <mask id="zumair-liquid-mask">
                <text
                  x="50%"
                  y="54%"
                  dominantBaseline="middle"
                  textAnchor="middle"
                  fill="#ffffff"
                  className="preloader-svg-text"
                >
                  ZUMAIR
                </text>
              </mask>
            </defs>

            {/* Dim background wordmark */}
            <text
              x="50%"
              y="54%"
              dominantBaseline="middle"
              textAnchor="middle"
              className="preloader-svg-text preloader-svg-base"
            >
              ZUMAIR
            </text>

            {/* Dual-layer rising liquid wave fill masked to the wordmark */}
            <g mask="url(#zumair-liquid-mask)">
              <g transform={`translate(0, ${waveY - 4})`}>
                <path d={WAVE_PATH_BACK} className="preloader-wave-back" />
              </g>
              <g transform={`translate(0, ${waveY})`}>
                <path d={WAVE_PATH_FRONT} className="preloader-wave-path" />
              </g>
            </g>
          </svg>

          {/* Precision Progress Bar & Telemetry Footer */}
          <div className={`preloader-footer-bar ${isFilled ? 'is-hidden' : ''}`}>
            <div className="preloader-line-track">
              <div
                className="preloader-line-fill"
                style={{ width: `${progress}%` }}
              >
                <span className="preloader-line-spark" />
              </div>
            </div>
            <div className="preloader-footer-meta">
              <span className="preloader-cmd-inline">
                <span className="hud-prompt">&gt;</span> {currentStep.label}
              </span>
              <span className="preloader-counter" aria-live="polite">
                loading... <span>{String(progress).padStart(2, '0')}</span> %
              </span>
            </div>
          </div>
        </div>
      </Motion.div>
    </Motion.div>
  );
};

export default Preloader;
