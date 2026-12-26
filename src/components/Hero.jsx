import React, { useEffect, useRef, useState } from 'react';
import { Download, Github, Linkedin, Instagram } from 'lucide-react'; // Imported new icons
import './Hero.css';

const createParticle = (width, height) => {
  const isAccent = Math.random() < 0.35;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    size: Math.random() * 2.2 + 1,
    speedX: (Math.random() - 0.5) * 0.85,
    speedY: (Math.random() - 0.5) * 0.85,
    opacity: Math.random() * 0.45 + 0.25,
    isAccent,
  };
};

const Hero = () => {
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const modelVisualRef = useRef(null);
  const leftIrisRef = useRef(null);
  const rightIrisRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const [isTextHovered, setIsTextHovered] = useState(false);
  const [isImageHovered, setIsImageHovered] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Adjust canvas to window size
    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    setCanvasSize();
    window.addEventListener('resize', setCanvasSize);

    // Constellation particle network
    const isMobile = window.innerWidth < 768;
    const numberOfParticles = isMobile ? 34 : 68;
    const connectionDistance = isMobile ? 110 : 145;
    const pointerDistance = 175;
    const particlesArray = Array.from({ length: numberOfParticles }, () =>
      createParticle(canvas.width, canvas.height)
    );

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const pointer = pointerRef.current;

      for (let i = 0; i < particlesArray.length; i++) {
        const p = particlesArray[i];
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < 0 || p.x > canvas.width) p.speedX *= -1;
        if (p.y < 0 || p.y > canvas.height) p.speedY *= -1;

        // Draw subtle constellation lines between nearby nodes
        for (let j = i + 1; j < particlesArray.length; j++) {
          const other = particlesArray[j];
          const dx = p.x - other.x;
          const dy = p.y - other.y;
          const dist = Math.hypot(dx, dy);

          if (dist < connectionDistance) {
            const alpha = (1 - dist / connectionDistance) * 0.16;
            ctx.strokeStyle =
              p.isAccent || other.isAccent
                ? `rgba(255, 51, 51, ${alpha * 0.85})`
                : `rgba(198, 206, 240, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(other.x, other.y);
            ctx.stroke();
          }
        }

        // Interactive cursor constellation tether
        if (pointer.active) {
          const pdx = p.x - pointer.x;
          const pdy = p.y - pointer.y;
          const pdist = Math.hypot(pdx, pdy);
          if (pdist < pointerDistance) {
            const pAlpha = (1 - pdist / pointerDistance) * 0.32;
            ctx.strokeStyle = p.isAccent
              ? `rgba(255, 51, 51, ${pAlpha})`
              : `rgba(198, 206, 240, ${pAlpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }

        // Draw glowing node
        ctx.fillStyle = p.isAccent
          ? `rgba(255, 51, 51, ${p.opacity})`
          : `rgba(198, 206, 240, ${p.opacity * 0.85})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', setCanvasSize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Smooth cursor-tracking eye movement + interactive background spotlight
  useEffect(() => {
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let rafId;

    const handlePointerMove = (e) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      pointerRef.current.active = true;

      if (heroRef.current) {
        const heroRect = heroRef.current.getBoundingClientRect();
        heroRef.current.style.setProperty('--mx', `${e.clientX - heroRect.left}px`);
        heroRef.current.style.setProperty('--my', `${e.clientY - heroRect.top}px`);
      }

      const visual = modelVisualRef.current;
      if (!visual) return;

      const rect = visual.getBoundingClientRect();
      // Eye midpoint in rendered coordinates (~49% X, ~23.4% Y of model.webp)
      const eyesCenterX = rect.left + rect.width * 0.49;
      const eyesCenterY = rect.top + rect.height * 0.234;

      const dx = e.clientX - eyesCenterX;
      const dy = e.clientY - eyesCenterY;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);

      // Smoothly ramp displacement up to elliptical bounds in 1466x2187 viewBox units
      const intensity = Math.min(dist / 260, 1);
      const maxX = 23;
      const maxY = 12;

      target.x = Math.cos(angle) * maxX * intensity;
      target.y = Math.sin(angle) * maxY * intensity;
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
      target.x = 0;
      target.y = 0;
    };

    const updateEyes = () => {
      current.x += (target.x - current.x) * 0.14;
      current.y += (target.y - current.y) * 0.14;

      const transform = `translate(${current.x.toFixed(2)}, ${current.y.toFixed(2)})`;
      if (leftIrisRef.current) leftIrisRef.current.setAttribute('transform', transform);
      if (rightIrisRef.current) rightIrisRef.current.setAttribute('transform', transform);

      rafId = requestAnimationFrame(updateEyes);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    rafId = requestAnimationFrame(updateEyes);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Natural randomized eye blinking (with occasional double-blink)
  useEffect(() => {
    let blinkTimeout;
    let openTimeout;
    let doubleBlinkTimeout;
    let isMounted = true;

    const triggerBlink = () => {
      if (!isMounted) return;
      setIsBlinking(true);

      openTimeout = setTimeout(() => {
        if (!isMounted) return;
        setIsBlinking(false);

        // ~22% chance of a natural quick double-blink
        if (Math.random() < 0.22) {
          doubleBlinkTimeout = setTimeout(() => {
            if (!isMounted) return;
            setIsBlinking(true);
            openTimeout = setTimeout(() => {
              if (isMounted) setIsBlinking(false);
            }, 145);
          }, 170);
        }

        const nextDelay = 3000 + Math.random() * 2800;
        blinkTimeout = setTimeout(triggerBlink, nextDelay);
      }, 155);
    };

    blinkTimeout = setTimeout(triggerBlink, 2400);

    return () => {
      isMounted = false;
      clearTimeout(blinkTimeout);
      clearTimeout(openTimeout);
      clearTimeout(doubleBlinkTimeout);
    };
  }, []);

  return (
    <main className="hero-section" id="home" ref={heroRef}>
      {/* Developer Blueprint Grid, Ambient Studio Glows & Cursor Spotlight */}
      <div className="hero-bg-grid" aria-hidden="true" />
      <div className="hero-bg-orbs" aria-hidden="true">
        <span className="hero-orb hero-orb-primary" />
        <span className="hero-orb hero-orb-accent" />
      </div>
      <div className="hero-bg-spotlight" aria-hidden="true" />

      {/* Subtle Floating Code Syntax Watermarks */}
      <div className="hero-code-decor" aria-hidden="true">
        <span className="code-glyph glyph-1">&lt;/&gt;</span>
        <span className="code-glyph glyph-2">{'{ }'}</span>
        <span className="code-glyph glyph-3">=&gt;</span>
        <span className="code-glyph glyph-4">const dev = true;</span>
      </div>

      <canvas ref={canvasRef} className="particles-canvas"></canvas>

      {/* Availability Status Badge */}
      <div className="hero-status-pill" aria-label="Available for projects">
        <span className="status-dot" />
        <span>AVAILABLE FOR PROJECTS</span>
      </div>

      <div className={`hero-text-container ${isTextHovered ? 'is-hovered' : ''}`}>
        <div className="text-wrapper">
          <h2 className="greeting">Hello, I'm</h2>
          <div
            className="name-stack"
            onMouseEnter={() => setIsTextHovered(true)}
            onMouseLeave={() => setIsTextHovered(false)}
          >
            <h1 className="name-solid">MUHAMED</h1>
            <h1 className="name-solid">ZUMAIR</h1>
          </div>
        </div>
      </div>

      {/* Outline text layer rendered above the 3D model on hover */}
      <div
        className={`hero-text-container hero-text-outline-layer ${isTextHovered ? 'is-hovered' : ''}`}
        aria-hidden="true"
      >
        <div className="text-wrapper">
          <h2 className="greeting greeting-placeholder">Hello, I'm</h2>
          <div className="name-stack">
            <h1 className="name-outline" data-text="MUHAMED">MUHAMED</h1>
            <h1 className="name-outline" data-text="ZUMAIR">ZUMAIR</h1>
          </div>
        </div>
      </div>

      <div className="designer-label-container">
        <div className="cube">
          <div className="cube-face face-front">DESIGNER</div>
          <div className="cube-face face-top">DEVELOPER</div>
          <div className="cube-face face-back">DESIGNER</div>
          <div className="cube-face face-bottom">DEVELOPER</div>
        </div>
      </div>

      <div className={`model-container ${isImageHovered ? 'is-hovered' : ''}`}>
        <div
          className="model-hitbox"
          onMouseEnter={() => setIsImageHovered(true)}
          onMouseLeave={() => setIsImageHovered(false)}
        />
        <div className="model-visual" ref={modelVisualRef}>
          <img
            src="/model.webp"
            alt="3D Character"
            className="model-img"
            width="1466"
            height="2187"
            fetchPriority="high"
            loading="eager"
            decoding="async"
          />

          {/* Interactive SVG Eye Overlay (aligned pixel-for-pixel to 1466x2187 model.webp) */}
          <svg
            className={`model-eyes-svg ${isBlinking ? 'is-blinking' : ''}`}
            viewBox="0 0 1466 2187"
            aria-hidden="true"
          >
            <defs>
              {/* Exact eye opening clip paths */}
              <clipPath id="left-eye-clip">
                <path d="M 505 516 C 520 481, 618 476, 646 518 C 626 551, 526 551, 505 516 Z" />
              </clipPath>
              <clipPath id="right-eye-clip">
                <path d="M 790 518 C 814 476, 910 481, 929 516 C 908 551, 808 551, 790 518 Z" />
              </clipPath>

              {/* Realistic 3D-lit sclera gradients matching left (cool) & right (warm) lighting */}
              <linearGradient id="left-sclera-grad" x1="0%" y1="30%" x2="100%" y2="70%">
                <stop offset="0%" stopColor="#7C777B" />
                <stop offset="35%" stopColor="#C8C1BC" />
                <stop offset="72%" stopColor="#D4CCC5" />
                <stop offset="100%" stopColor="#8E796B" />
              </linearGradient>
              <linearGradient id="right-sclera-grad" x1="0%" y1="30%" x2="100%" y2="70%">
                <stop offset="0%" stopColor="#A98A77" />
                <stop offset="30%" stopColor="#DED4CB" />
                <stop offset="75%" stopColor="#E6DDD5" />
                <stop offset="100%" stopColor="#C4B6AC" />
              </linearGradient>

              {/* Upper eyelid socket shadow */}
              <linearGradient id="eye-top-shadow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(20, 8, 3, 0.45)" />
                <stop offset="32%" stopColor="rgba(20, 8, 3, 0.1)" />
                <stop offset="100%" stopColor="rgba(20, 8, 3, 0)" />
              </linearGradient>

              {/* Rich brown 3D iris gradient */}
              <radialGradient id="iris-grad" cx="50%" cy="48%" r="52%">
                <stop offset="0%" stopColor="#160A06" />
                <stop offset="56%" stopColor="#4F2F22" />
                <stop offset="84%" stopColor="#351C13" />
                <stop offset="100%" stopColor="#180B07" />
              </radialGradient>

              {/* Matching skin gradients for blinking eyelids */}
              <linearGradient id="left-lid-skin" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#6D4130" />
                <stop offset="55%" stopColor="#9B6349" />
                <stop offset="92%" stopColor="#7C4B36" />
                <stop offset="100%" stopColor="#261009" />
              </linearGradient>
              <linearGradient id="right-lid-skin" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#9E6950" />
                <stop offset="55%" stopColor="#C99074" />
                <stop offset="92%" stopColor="#A66D52" />
                <stop offset="100%" stopColor="#2E130A" />
              </linearGradient>
            </defs>

            {/* LEFT EYE */}
            <g clipPath="url(#left-eye-clip)">
              <rect x="495" y="472" width="160" height="86" fill="url(#left-sclera-grad)" />
              <g ref={leftIrisRef}>
                <circle cx="585" cy="511" r="35" fill="url(#iris-grad)" />
                <circle cx="585" cy="511" r="21" fill="#050404" />
                <ellipse
                  cx="599"
                  cy="498"
                  rx="7.5"
                  ry="5.5"
                  transform="rotate(22 599 498)"
                  fill="#ffffff"
                  opacity="0.92"
                />
                <circle cx="572" cy="524" r="2.6" fill="#ffffff" opacity="0.35" />
              </g>
              <rect x="495" y="472" width="160" height="86" fill="url(#eye-top-shadow)" />
              <g className="eyelid eyelid-left">
                <rect x="495" y="470" width="160" height="86" fill="url(#left-lid-skin)" />
                <path
                  d="M 495 554 Q 575 562 655 554"
                  stroke="#1E0C06"
                  strokeWidth="6"
                  fill="none"
                />
              </g>
            </g>

            {/* RIGHT EYE */}
            <g clipPath="url(#right-eye-clip)">
              <rect x="780" y="472" width="160" height="86" fill="url(#right-sclera-grad)" />
              <g ref={rightIrisRef}>
                <circle cx="854" cy="511" r="35" fill="url(#iris-grad)" />
                <circle cx="854" cy="511" r="21" fill="#050404" />
                <ellipse
                  cx="868"
                  cy="498"
                  rx="7.5"
                  ry="5.5"
                  transform="rotate(22 868 498)"
                  fill="#ffffff"
                  opacity="0.92"
                />
                <circle cx="841" cy="524" r="2.6" fill="#ffffff" opacity="0.35" />
              </g>
              <rect x="780" y="472" width="160" height="86" fill="url(#eye-top-shadow)" />
              <g className="eyelid eyelid-right">
                <rect x="780" y="470" width="160" height="86" fill="url(#right-lid-skin)" />
                <path
                  d="M 780 554 Q 860 562 940 554"
                  stroke="#1E0C06"
                  strokeWidth="6"
                  fill="none"
                />
              </g>
            </g>
          </svg>
        </div>
      </div>

      <a 
        href="/Muhamed_Zumair_CV.pdf" 
        download="Muhamed_Zumair_CV.pdf" 
        className="download-btn"
      >
        <Download size={20} strokeWidth={2.5} />
        Download CV
      </a>

      {/* --- NEW SOCIAL MEDIA PANEL --- */}
      <div className="social-panel">
        <a href="https://github.com/muhamed-zumair" target="_blank" rel="noreferrer" className="social-icon">
          <Github size={24} strokeWidth={2} />
        </a>
        <a href="https://www.linkedin.com/in/muhamedzumair/" target="_blank" rel="noreferrer" className="social-icon">
          <Linkedin size={24} strokeWidth={2} />
        </a>
        <a href="https://www.instagram.com/zumair_mz" target="_blank" rel="noreferrer" className="social-icon">
          <Instagram size={24} strokeWidth={2} />
        </a>
      </div>

    </main>
  );
};

export default Hero;
