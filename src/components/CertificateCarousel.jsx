import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Award, Expand, FileImage } from "lucide-react";

const AUTO_SCROLL_SPEED = 42; // pixels per second
const DEFAULT_STEP_PX = 350;
const STEP_DURATION_MS = 320;
const DRAG_THRESHOLD_PX = 6;
const PLACEHOLDER_SLOTS = ["certificate1.png", "certificate2.png", "certificate3.png"];

function CertificateCard({
  certificate,
  onSelect,
  onHoverChange,
  suppressClickRef,
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        if (suppressClickRef?.current) return;
        e.currentTarget.blur();
        onHoverChange?.(false);
        onSelect(certificate);
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") onHoverChange?.(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") onHoverChange?.(false);
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) {
          onHoverChange?.(true);
        }
      }}
      onBlur={() => onHoverChange?.(false)}
      aria-label={`Open full preview of ${certificate.title}`}
      className="group text-left w-[240px] sm:w-[300px] md:w-[330px] shrink-0 flex flex-col border border-[#232937] bg-[#131826] overflow-hidden transition-all duration-300 hover:border-[#6EC9B8]/60 hover:-translate-y-0.5 focus:outline-none focus-visible:border-[#D4A24C]"
    >
      {/* Complete uncropped certificate image frame */}
      <div className="relative h-[175px] sm:h-[205px] md:h-[215px] w-full bg-[#0B0F19] border-b border-[#232937] p-2.5 sm:p-3 flex items-center justify-center overflow-hidden">
        <img
          src={certificate.src}
          alt={certificate.title}
          loading="lazy"
          draggable={false}
          className="max-h-full max-w-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-[1.03] select-none"
        />

        {/* Subtle badge & inspect cue */}
        <span className="absolute top-2.5 left-2.5 font-mono-ui text-[10px] flex items-center gap-1.5 bg-[#0B0F19]/90 border border-[#232937] px-2 py-0.5 text-[#6EC9B8]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#6EC9B8]" />
          #{certificate.indexLabel}
        </span>

        <span className="absolute bottom-2.5 right-2.5 font-mono-ui text-[10px] flex items-center gap-1 bg-[#0B0F19]/90 border border-[#232937] px-2 py-0.5 text-[#ECEAE3] opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0">
          <Expand size={11} className="text-[#D4A24C]" />
          preview
        </span>
      </div>

      {/* Consistent metadata footer */}
      <div className="p-4 flex flex-col gap-1 min-h-[76px] justify-center">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-[#ECEAE3] text-[0.98rem] font-normal leading-snug truncate">
            {certificate.title}
          </h3>
          <Award size={14} className="shrink-0 text-[#D4A24C]" />
        </div>
        <p className="font-mono-ui text-[11.5px] text-[#8A8F9E] truncate">
          {certificate.issuer || certificate.date
            ? [certificate.issuer, certificate.date].filter(Boolean).join(" · ")
            : certificate.fileName}
        </p>
      </div>
    </button>
  );
}

function EmptyCertificateState() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-dashed border-[#232937] bg-[#0B0F19]/60 px-4 py-3.5 mb-5">
        <div className="font-mono-ui text-[12px] text-[#8A8F9E]">
          <span className="text-[#D4A24C]">$</span> status:{" "}
          <span className="text-[#ECEAE3]">no certificate assets uploaded yet</span>
        </div>
        <span className="font-mono-ui text-[11px] text-[#5C6272]">
          Add <code className="text-[#6EC9B8]">src/assets/certificate1.png</code> … to populate
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {PLACEHOLDER_SLOTS.map((slotName, idx) => (
          <div
            key={slotName}
            className="flex flex-col border border-dashed border-[#232937] bg-[#0B0F19]/40 overflow-hidden"
          >
            <div className="h-[175px] flex flex-col items-center justify-center gap-2.5 border-b border-dashed border-[#232937] px-4 text-center">
              <div className="w-10 h-10 border border-[#232937] bg-[#131826] flex items-center justify-center text-[#5C6272]">
                <FileImage size={18} />
              </div>
              <span className="font-mono-ui text-[11px] text-[#8A8F9E]">{slotName}</span>
            </div>
            <div className="p-4">
              <p className="font-display text-[#8A8F9E] text-[0.95rem]">
                Slot {String(idx + 1).padStart(2, "0")}
              </p>
              <p className="font-mono-ui text-[11px] text-[#5C6272] mt-0.5">
                Awaiting certificate image
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CertificateCarousel({ certificates = [], onSelectCertificate }) {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const firstCycleRef = useRef(null);

  const offsetRef = useRef(0);
  const cycleWidthRef = useRef(0);
  const pausedRef = useRef(false);
  const draggingRef = useRef(false);
  const suppressClickRef = useRef(false);
  const stepAnimRef = useRef(null);
  const reducedMotionRef = useRef(false);

  const [isPaused, setIsPaused] = useState(false);

  const isLooping = certificates.length >= 2;

  const cycleItems = useMemo(() => {
    if (!isLooping) return certificates;
    const minCardsPerCycle = 6;
    const repeatCount =
      certificates.length < minCardsPerCycle
        ? Math.ceil(minCardsPerCycle / certificates.length)
        : 1;
    const expanded = [];
    for (let i = 0; i < repeatCount; i += 1) {
      expanded.push(...certificates);
    }
    return expanded;
  }, [certificates, isLooping]);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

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

  // Measure single cycle width dynamically for seamless modulo wrapping
  useEffect(() => {
    if (!isLooping || !firstCycleRef.current) return undefined;

    const measure = () => {
      if (firstCycleRef.current) {
        cycleWidthRef.current = firstCycleRef.current.getBoundingClientRect().width;
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(firstCycleRef.current);

    return () => observer.disconnect();
  }, [isLooping, cycleItems.length]);

  // Continuous RAF scroll + smooth manual step interpolation
  useEffect(() => {
    if (!isLooping) return undefined;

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
  }, [isLooping]);

  const handleManualStep = (direction) => {
    if (!isLooping) return;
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
    if (!isLooping) return;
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

  if (certificates.length === 0) {
    return <EmptyCertificateState />;
  }

  if (!isLooping) {
    return (
      <div className="flex justify-center sm:justify-start">
        <CertificateCard
          certificate={certificates[0]}
          onSelect={onSelectCertificate}
        />
      </div>
    );
  }

  return (
    <div>
      {/* Controls & live status bar */}
      <div className="flex items-center justify-between gap-2 sm:gap-4 mb-4">
        <div className="font-mono-ui text-[10.5px] sm:text-[11px] text-[#5C6272] flex items-center gap-2 min-w-0">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
              isPaused ? "bg-[#D4A24C]" : "bg-[#6EC9B8]"
            }`}
          />
          <span className="truncate">
            {isPaused ? "paused" : "auto-scrolling · tap or click to inspect"}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleManualStep(-1)}
            aria-label="Previous certificates"
            className="w-9 h-9 border border-[#232937] bg-[#0B0F19] flex items-center justify-center transition-colors duration-200 hover:border-[#D4A24C] hover:bg-[#D4A24C] group/nav focus:outline-none focus-visible:border-[#D4A24C]"
          >
            <ArrowLeft
              size={15}
              className="text-[#8A8F9E] group-hover/nav:text-[#0B0F19] transition-colors"
            />
          </button>
          <button
            type="button"
            onClick={() => handleManualStep(1)}
            aria-label="Next certificates"
            className="w-9 h-9 border border-[#232937] bg-[#0B0F19] flex items-center justify-center transition-colors duration-200 hover:border-[#D4A24C] hover:bg-[#D4A24C] group/nav focus:outline-none focus-visible:border-[#D4A24C]"
          >
            <ArrowRight
              size={15}
              className="text-[#8A8F9E] group-hover/nav:text-[#0B0F19] transition-colors"
            />
          </button>
        </div>
      </div>

      {/* Horizontal infinite viewport with touch swipe & pointer drag */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        style={{ touchAction: "pan-y" }}
        className="relative overflow-hidden cursor-grab active:cursor-grabbing select-none"
      >
        <div ref={trackRef} className="flex will-change-transform">
          {[0, 1].map((cycleIndex) => (
            <div
              key={cycleIndex}
              ref={cycleIndex === 0 ? firstCycleRef : undefined}
              aria-hidden={cycleIndex === 1}
              className="flex gap-5 pr-5 shrink-0"
            >
              {cycleItems.map((cert, itemIndex) => (
                <CertificateCard
                  key={`${cycleIndex}-${cert.id}-${itemIndex}`}
                  certificate={cert}
                  onSelect={onSelectCertificate}
                  onHoverChange={setIsPaused}
                  suppressClickRef={suppressClickRef}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
