import { useEffect, useState, useCallback, useRef } from "react";

const LINE_ONE_WORDS = ["WELCOME", "TO"];
const LINE_TWO_WORDS = ["ASHWINI'S", "PORTFOLIO"];
const LINE_TWO_WORD_ITEMS = LINE_TWO_WORDS.reduce((acc, word) => {
  const previous = acc[acc.length - 1];
  const startOffset = previous ? previous.startOffset + previous.word.length + 1 : 0;
  acc.push({ word, startOffset, chars: word.split("") });
  return acc;
}, []);

export default function CinematicIntro({ onComplete }) {
  const [exiting, setExiting] = useState(false);
  const completedRef = useRef(false);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete?.();
  }, [onComplete]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const exitDelay = prefersReducedMotion ? 450 : 2050;
    const doneDelay = prefersReducedMotion ? 700 : 2600;

    const exitTimer = window.setTimeout(() => setExiting(true), exitDelay);
    const doneTimer = window.setTimeout(finishIntro, doneDelay);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        window.clearTimeout(exitTimer);
        window.clearTimeout(doneTimer);
        setExiting(true);
        window.setTimeout(finishIntro, 250);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [finishIntro]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Ashwini's Portfolio"
      className={`fixed inset-0 h-[100dvh] w-full overflow-hidden z-[100] flex items-center justify-center bg-[#0B0F19] px-4 sm:px-6 select-none transition-all duration-500 ease-out ${
        exiting ? "opacity-0 scale-[1.015] pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=IBM+Plex+Mono:wght@400;500&display=swap');

        .intro-display { font-family: 'Fraunces', serif; }
        .intro-mono { font-family: 'IBM Plex Mono', monospace; }

        @keyframes intro-word-reveal {
          from {
            opacity: 0;
            transform: translateY(8px);
            filter: blur(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
            filter: blur(0);
          }
        }

        @keyframes intro-char-reveal {
          from {
            opacity: 0;
            transform: translateY(10px);
            filter: blur(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
            filter: blur(0);
          }
        }

        @keyframes intro-line-expand {
          from {
            opacity: 0;
            transform: scaleX(0);
          }
          to {
            opacity: 1;
            transform: scaleX(1);
          }
        }

        @keyframes intro-spotlight-pulse {
          0% {
            opacity: 0;
            transform: scale(0.92);
          }
          45% {
            opacity: 1;
            transform: scale(1);
          }
          100% {
            opacity: 0.85;
            transform: scale(1.03);
          }
        }

        .intro-word {
          display: inline-block;
          opacity: 0;
          animation: intro-word-reveal 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .intro-char {
          display: inline-block;
          opacity: 0;
          animation: intro-char-reveal 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .intro-line {
          transform-origin: center;
          opacity: 0;
          animation: intro-line-expand 0.6s cubic-bezier(0.22, 1, 0.36, 1) 1.05s forwards;
        }

        .intro-spotlight {
          animation: intro-spotlight-pulse 2.4s ease-out forwards;
        }

        @media (prefers-reduced-motion: reduce) {
          .intro-word,
          .intro-char,
          .intro-line,
          .intro-spotlight {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
            filter: none !important;
          }
        }
      `}</style>

      {/* Subtle grid texture matching the portfolio */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(#ECEAE3 1px, transparent 1px), linear-gradient(90deg, #ECEAE3 1px, transparent 1px)",
          backgroundSize: "42px 42px",
        }}
      />

      {/* Ambient radial spotlight */}
      <div
        className="intro-spotlight pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(212, 162, 76, 0.11) 0%, rgba(110, 201, 184, 0.05) 28%, rgba(11, 15, 25, 0) 64%)",
        }}
      />

      {/* Subtle vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at center, transparent 45%, rgba(11, 15, 25, 0.72) 100%)",
        }}
      />

      {/* Corner brackets echoing the portfolio frame motif */}
      <div className="relative max-w-[920px] w-full px-4 py-10 sm:px-12 sm:py-16 text-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-5 h-5 sm:w-8 sm:h-8 border-t border-l border-[#D4A24C]/50"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 w-5 h-5 sm:w-8 sm:h-8 border-b border-r border-[#6EC9B8]/50"
        />

        {/* Line 1: WELCOME TO */}
        <p className="intro-mono text-[10.5px] sm:text-xs md:text-sm tracking-[0.26em] sm:tracking-[0.34em] text-[#6EC9B8] uppercase mb-3.5 sm:mb-5">
          {LINE_ONE_WORDS.map((word, index) => (
            <span
              key={word}
              className="intro-word mr-2 sm:mr-2.5 last:mr-0"
              style={{ animationDelay: `${100 + index * 110}ms` }}
            >
              {word}
            </span>
          ))}
        </p>

        {/* Line 2: ASHWINI'S PORTFOLIO */}
        <h1 className="intro-display text-[clamp(1.65rem,6vw,3.75rem)] font-normal tracking-[0.03em] sm:tracking-[0.04em] text-[#ECEAE3] leading-[1.15]">
          {LINE_TWO_WORD_ITEMS.map(({ word, startOffset, chars }, wordIndex) => (
            <span
              key={word}
              className="inline-block whitespace-nowrap mx-[0.14em] sm:mx-0 sm:mr-[0.28em] sm:last:mr-0"
            >
              {chars.map((char, index) => (
                <span
                  key={`${wordIndex}-${index}`}
                  className="intro-char"
                  style={{ animationDelay: `${260 + (startOffset + index) * 28}ms` }}
                >
                  {char}
                </span>
              ))}
            </span>
          ))}
        </h1>

        {/* Subtle divider accent */}
        <div className="intro-line mx-auto mt-5 sm:mt-7 h-px w-20 sm:w-32 bg-gradient-to-r from-transparent via-[#D4A24C] to-transparent" />
      </div>
    </div>
  );
}
