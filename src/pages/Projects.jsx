import React, { useRef, useEffect, useState, useMemo } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";

import byteboundImg from "../assets/Byteboundbanner.webp";
import project2 from "../assets/bgremove.webp";
import project3 from "../assets/project3.webp";
import project4 from "../assets/project4.webp";
import project5 from "../assets/project5.webp";

const AUTO_SCROLL_SPEED = 22; // slow, smooth continuous drift (px/sec)
const DEFAULT_STEP_PX = 340;
const STEP_DURATION_MS = 320;
const DRAG_THRESHOLD_PX = 6;

const projects = [
  {
    title: "ByteBound Website",
    tag: "Agency",
    description:
      "A modern digital agency website built using React and TailwindCSS, focused on performance and clean UI/UX.",
    live: "https://www.bytebound.in/",
    image: byteboundImg,
  },
  {
    title: "BG Remover",
    tag: "AI Tool",
    description:
      "AI-based background removal tool with modern UI and optimized speed for real-time image processing.",
    live: "https://bgremoverbyansh.netlify.app/",
    image: project2,
  },
  {
    title: "To Do List",
    tag: "Productivity",
    description:
      "Responsive task management app allowing users to add, complete, and delete tasks efficiently.",
    live: "https://mytaskansh.netlify.app/",
    image: project3,
  },
  {
    title: "SkillGap AI",
    tag: "AI Career Platform",
    description:
      "AI-powered career platform featuring ATS resume analysis, interview preparation, and skill certification system with personalized insights and progress tracking.",
    live: "https://skills-gap-ai.vercel.app/",
    image: project4,
  },
  {
    title: "DevFolio",
    tag: "Developer Portfolio & Progress Tracker",
    description:
      "A full-stack platform that helps developers showcase projects, track coding progress, analyze resumes with AI, prepare for interviews, and earn skill certifications.",
    live: "https://dev-folio-progress-tracker.vercel.app/",
    image: project5,
  },
];

const domainFromUrl = (url) => {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return url;
  }
};

const ProjectCard = ({ title, tag, description, live, image, onHoverChange, suppressClickRef }) => (
  <div
    onPointerEnter={(e) => {
      if (e.pointerType !== "touch") onHoverChange?.(true);
    }}
    onPointerLeave={(e) => {
      if (e.pointerType !== "touch") onHoverChange?.(false);
    }}
    className="group w-[265px] sm:w-[305px] md:w-[320px] shrink-0 flex flex-col h-auto border border-[#232937] bg-[#131826] overflow-hidden transition-colors duration-200 hover:border-[#6EC9B8]/50"
  >
    {/* Image */}
    <div className="relative h-[175px] sm:h-[190px] overflow-hidden bg-[#0B0F19] border-b border-[#232937]">
      <img
        src={image}
        alt={title}
        draggable={false}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 select-none"
      />
      <div className="absolute top-2.5 left-2.5 font-mono-ui text-[10px] flex items-center gap-1.5 bg-[#0B0F19]/85 border border-[#232937] px-2 py-1">
        <span className="w-1.5 h-1.5 rounded-full bg-[#6EC9B8]" />
        <span className="text-[#6EC9B8]">live</span>
      </div>
    </div>

    {/* Content */}
    <div className="flex flex-col flex-1 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2.5 mb-2">
        <h3 className="font-display text-[#ECEAE3] text-[1.02rem] sm:text-[1.05rem] font-normal leading-snug">
          {title}
        </h3>
        <span className="font-mono-ui shrink-0 text-[10px] tracking-[0.06em] uppercase text-[#D4A24C] border border-[#D4A24C]/40 px-2 py-[3px] whitespace-nowrap max-w-[130px] truncate">
          {tag}
        </span>
      </div>

      <p className="font-mono-ui text-[12px] text-[#8A8F9E] leading-relaxed mb-4 flex-1">
        {description}
      </p>

      <a
        href={live}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          if (suppressClickRef?.current) e.preventDefault();
        }}
        className="font-mono-ui inline-flex items-center gap-1.5 text-[12.5px] text-[#8A8F9E] w-fit border-b border-[#232937] pb-[3px] transition-colors duration-200 hover:text-[#6EC9B8] hover:border-[#6EC9B8]"
      >
        <span className="text-[#D4A24C]">$</span> open {domainFromUrl(live)}
        <ArrowUpRight size={12} />
      </a>
    </div>
  </div>
);

function Projects() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const firstCycleRef = useRef(null);

  const offsetRef = useRef(0);
  const cycleWidthRef = useRef(0);
  const pausedRef = useRef(false);
  const draggingRef = useRef(false);
  const suppressClickRef = useRef(false);
  const stepAnimRef = useRef(null);
  const reducedMotionRef = useRef(false);

  const [visible, setVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const cycleItems = useMemo(() => projects, []);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = Boolean(mq?.matches);

    const handleChange = (e) => {
      reducedMotionRef.current = e.matches;
    };
    mq?.addEventListener?.("change", handleChange);
    return () => mq?.removeEventListener?.("change", handleChange);
  }, []);

  useEffect(() => {
    if (!firstCycleRef.current) return undefined;

    const measure = () => {
      if (firstCycleRef.current) {
        cycleWidthRef.current = firstCycleRef.current.getBoundingClientRect().width;
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(firstCycleRef.current);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const applyTransform = () => {
      const cycleW = cycleWidthRef.current;
      if (cycleW > 0) {
        while (offsetRef.current >= cycleW) offsetRef.current -= cycleW;
        while (offsetRef.current < 0) offsetRef.current += cycleW;
      }
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
      }
    };

    const tick = (now) => {
      const dt = Math.min(now - lastTime, 64);
      lastTime = now;

      if (stepAnimRef.current) {
        const anim = stepAnimRef.current;
        const elapsed = now - anim.startTime;
        const progress = Math.min(elapsed / anim.duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        offsetRef.current = anim.startOffset + anim.delta * eased;
        if (progress >= 1) {
          stepAnimRef.current = null;
        }
      } else if (!pausedRef.current && !draggingRef.current && !reducedMotionRef.current) {
        offsetRef.current += (AUTO_SCROLL_SPEED * dt) / 1000;
      }

      applyTransform();
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleManualStep = (direction) => {
    const firstCard = firstCycleRef.current?.firstElementChild;
    const stepDistance = firstCard
      ? firstCard.getBoundingClientRect().width + 20
      : DEFAULT_STEP_PX;
    const delta = direction * stepDistance;

    if (reducedMotionRef.current) {
      offsetRef.current += delta;
      return;
    }

    stepAnimRef.current = {
      startOffset: offsetRef.current,
      delta,
      startTime: performance.now(),
      duration: STEP_DURATION_MS,
    };
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;

    stepAnimRef.current = null;
    draggingRef.current = true;
    suppressClickRef.current = false;

    const startX = e.clientX;
    const startOffset = offsetRef.current;

    const handlePointerMove = (moveEvent) => {
      const dx = moveEvent.clientX - startX;
      if (Math.abs(dx) > DRAG_THRESHOLD_PX) {
        suppressClickRef.current = true;
      }
      offsetRef.current = startOffset - dx;
    };

    const handlePointerUp = () => {
      draggingRef.current = false;
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 40);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500&family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500&display=swap');

        .font-display { font-family: 'Fraunces', serif; }
        .font-mono-ui { font-family: 'IBM Plex Mono', monospace; }
        .font-body { font-family: 'Inter', sans-serif; }
      `}</style>

      <section
        id="projects"
        ref={sectionRef}
        className="font-body bg-[#0B0F19] px-4 sm:px-6 lg:px-8 py-16 sm:py-20 relative overflow-hidden"
      >
        {/* faint grid texture, matches the rest of the site */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(#ECEAE3 1px, transparent 1px), linear-gradient(90deg, #ECEAE3 1px, transparent 1px)",
            backgroundSize: "42px 42px",
          }}
        />

        <div className="max-w-[1000px] mx-auto relative">
          {/* Heading + nav row */}
          <div
            className="flex items-end justify-between gap-4 flex-wrap mb-8"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(20px)",
              transition: "opacity 0.6s ease, transform 0.6s ease",
            }}
          >
            <div>
              <p className="font-mono-ui text-xs tracking-[0.1em] uppercase text-[#6EC9B8] mb-2">
                {"> selected work"}
              </p>
              <h2 className="font-display text-[clamp(2rem,5vw,3rem)] text-[#ECEAE3] font-normal mb-3 leading-tight">
                Projects
              </h2>
              <div className="w-10 h-px bg-[#232937]" />
            </div>

            {/* Custom nav arrows */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleManualStep(-1)}
                aria-label="Previous project"
                className="w-9 h-9 border border-[#232937] bg-[#131826] flex items-center justify-center transition-colors duration-200 hover:border-[#D4A24C] hover:bg-[#D4A24C] group/nav"
              >
                <ArrowLeft
                  size={15}
                  className="text-[#8A8F9E] group-hover/nav:text-[#0B0F19] transition-colors"
                />
              </button>
              <button
                type="button"
                onClick={() => handleManualStep(1)}
                aria-label="Next project"
                className="w-9 h-9 border border-[#232937] bg-[#131826] flex items-center justify-center transition-colors duration-200 hover:border-[#D4A24C] hover:bg-[#D4A24C] group/nav"
              >
                <ArrowRight
                  size={15}
                  className="text-[#8A8F9E] group-hover/nav:text-[#0B0F19] transition-colors"
                />
              </button>
            </div>
          </div>

          {/* prompt line + slow drift indicator */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 font-mono-ui text-[12px] sm:text-[13px] text-[#8A8F9E] mb-5"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(16px)",
              transition: "opacity 0.6s ease 0.1s, transform 0.6s ease 0.1s",
            }}
          >
            <div>
              <span className="text-[#D4A24C]">$</span> ls projects/ --deployed
            </div>
            <div className="text-[11px] text-[#5C6272] flex items-center gap-2">
              <span
                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                  isPaused ? "bg-[#D4A24C]" : "bg-[#6EC9B8]"
                }`}
              />
              <span>{isPaused ? "paused" : "auto-scrolling"}</span>
            </div>
          </div>

          {/* Continuous slow horizontal carousel */}
          <div
            onPointerDown={handlePointerDown}
            style={{
              touchAction: "pan-y",
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(24px)",
              transition: "opacity 0.6s ease 0.2s, transform 0.6s ease 0.2s",
            }}
            className="relative overflow-hidden cursor-grab active:cursor-grabbing select-none pb-2"
          >
            <div ref={trackRef} className="flex will-change-transform">
              {[0, 1].map((cycleIndex) => (
                <div
                  key={cycleIndex}
                  ref={cycleIndex === 0 ? firstCycleRef : undefined}
                  aria-hidden={cycleIndex === 1}
                  className="flex items-stretch gap-5 pr-5 shrink-0"
                >
                  {cycleItems.map((project, index) => (
                    <ProjectCard
                      key={`${cycleIndex}-${project.title}-${index}`}
                      {...project}
                      onHoverChange={setIsPaused}
                      suppressClickRef={suppressClickRef}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Projects;
