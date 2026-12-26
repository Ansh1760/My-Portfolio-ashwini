import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, MoveHorizontal } from "lucide-react";

const SWIPE_DISTANCE_THRESHOLD = 90;
const SWIPE_VELOCITY_THRESHOLD = 0.42; // px per ms
const SPRING_STIFFNESS = 290;
const SPRING_DAMPING = 22;
const DRAG_INTENT_PX = 6;
const VISIBLE_DEPTH = 3;

export default function SwipeSocialStack({ items = [] }) {
  const total = items.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const frontCardRef = useRef(null);
  const backCardRefs = useRef([]);
  const rafRef = useRef(0);
  const reducedMotionRef = useRef(false);

  // Live physics state for the active card (zero React re-renders during drag/spring)
  const physicsRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    targetX: 0,
    targetY: 0,
    opacity: 1,
    mode: "idle", // "idle" | "dragging" | "spring" | "exiting"
    exitDirection: 1,
  });

  const dragMetaRef = useRef({
    active: false,
    pointerId: null,
    pointerType: "mouse",
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
    maxMoved: 0,
    axisLocked: null, // null | "x" | "y"
  });

  const suppressClickRef = useRef(false);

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

  const applyCardTransforms = useCallback((x, y, opacity = 1) => {
    const frontEl = frontCardRef.current;
    if (frontEl) {
      const rotate = reducedMotionRef.current ? 0 : Math.max(-14, Math.min(14, x * 0.065));
      frontEl.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotate}deg)`;
      frontEl.style.opacity = String(opacity);
    }

    const progress = Math.min(Math.abs(x) / SWIPE_DISTANCE_THRESHOLD, 1);

    for (let depth = 1; depth <= VISIBLE_DEPTH; depth += 1) {
      const el = backCardRefs.current[depth];
      if (!el) continue;

      const baseScale = 1 - depth * 0.045;
      const nextScale = 1 - (depth - 1) * 0.045;
      const scale = baseScale + (nextScale - baseScale) * progress;

      const baseY = depth * 10;
      const nextY = (depth - 1) * 10;
      const translateY = baseY + (nextY - baseY) * progress;

      const baseX = depth * 5;
      const nextX = (depth - 1) * 5;
      const translateX = baseX + (nextX - baseX) * progress;

      const baseOpacity = depth === 3 ? 0 : 1 - depth * 0.18;
      const nextOpacity = 1 - (depth - 1) * 0.18;
      const cardOpacity = baseOpacity + (nextOpacity - baseOpacity) * progress;

      el.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`;
      el.style.opacity = String(cardOpacity);
    }
  }, []);

  const stopPhysicsLoop = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const advanceIndex = useCallback(
    (step) => {
      if (total === 0) return;
      setActiveIndex((prev) => (prev + step + total) % total);
    },
    [total]
  );

  // Reset front card immediately whenever activeIndex updates
  useEffect(() => {
    stopPhysicsLoop();
    physicsRef.current = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      targetX: 0,
      targetY: 0,
      opacity: 1,
      mode: "idle",
      exitDirection: 1,
    };
    applyCardTransforms(0, 0, 1);
  }, [activeIndex, applyCardTransforms, stopPhysicsLoop]);

  useEffect(() => () => stopPhysicsLoop(), [stopPhysicsLoop]);

  const startSpringLoop = useCallback(() => {
    stopPhysicsLoop();
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.032);
      lastTime = now;
      const state = physicsRef.current;

      if (state.mode === "spring") {
        const ax = -SPRING_STIFFNESS * (state.x - state.targetX) - SPRING_DAMPING * state.vx;
        const ay = -SPRING_STIFFNESS * (state.y - state.targetY) - SPRING_DAMPING * state.vy;

        state.vx += ax * dt;
        state.vy += ay * dt;
        state.x += state.vx * dt;
        state.y += state.vy * dt;

        applyCardTransforms(state.x, state.y, 1);

        const settled =
          Math.abs(state.x - state.targetX) < 0.4 &&
          Math.abs(state.y - state.targetY) < 0.4 &&
          Math.abs(state.vx) < 3 &&
          Math.abs(state.vy) < 3;

        if (settled) {
          state.x = 0;
          state.y = 0;
          state.vx = 0;
          state.vy = 0;
          state.mode = "idle";
          applyCardTransforms(0, 0, 1);
          rafRef.current = 0;
          return;
        }
      } else if (state.mode === "exiting") {
        const ax = -SPRING_STIFFNESS * 0.85 * (state.x - state.targetX) - 24 * state.vx;
        const ay = -SPRING_STIFFNESS * 0.85 * (state.y - state.targetY) - 24 * state.vy;

        state.vx += ax * dt;
        state.vy += ay * dt;
        state.x += state.vx * dt;
        state.y += state.vy * dt;

        const progress = Math.min(Math.abs(state.x) / 260, 1);
        state.opacity = Math.max(0, 1 - progress);
        applyCardTransforms(state.x, state.y, state.opacity);

        if (Math.abs(state.x) >= 240 || state.opacity <= 0.04) {
          const stepDir = state.exitDirection < 0 ? 1 : -1;
          rafRef.current = 0;
          advanceIndex(stepDir);
          return;
        }
      } else {
        rafRef.current = 0;
        return;
      }

      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [advanceIndex, applyCardTransforms, stopPhysicsLoop]);

  const triggerSwipeOut = useCallback(
    (direction) => {
      if (total <= 1) return;
      if (reducedMotionRef.current) {
        advanceIndex(direction < 0 ? 1 : -1);
        return;
      }

      const state = physicsRef.current;
      state.mode = "exiting";
      state.exitDirection = direction;
      state.targetX = direction * 360;
      state.targetY = state.y * 0.5 + 18;
      state.vx = state.vx || direction * 450;
      startSpringLoop();
    },
    [advanceIndex, startSpringLoop, total]
  );

  const handlePointerDown = (e) => {
    if (total <= 1) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    stopPhysicsLoop();

    const now = performance.now();
    dragMetaRef.current = {
      active: true,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: now,
      velocityX: 0,
      maxMoved: 0,
      axisLocked: e.pointerType === "mouse" ? "x" : null,
    };

    suppressClickRef.current = false;
    physicsRef.current.mode = "dragging";
    setIsDragging(true);

    let handlePointerMove;
    let handlePointerEnd;

    const cleanupListeners = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerEnd);
      window.removeEventListener("pointercancel", handlePointerEnd);
    };

    handlePointerMove = (moveEvent) => {
      const meta = dragMetaRef.current;
      if (!meta.active || moveEvent.pointerId !== meta.pointerId) return;

      const dx = moveEvent.clientX - meta.startX;
      const dy = moveEvent.clientY - meta.startY;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      meta.maxMoved = Math.max(meta.maxMoved, Math.hypot(dx, dy));
      if (meta.maxMoved > DRAG_INTENT_PX) {
        suppressClickRef.current = true;
      }

      // Preserve vertical mobile scrolling if touch gesture is clearly vertical
      if (meta.axisLocked === null && (absDx > 5 || absDy > 5)) {
        meta.axisLocked = absDy > absDx + 3 ? "y" : "x";
      }

      if (meta.axisLocked === "y") {
        meta.active = false;
        setIsDragging(false);
        physicsRef.current.mode = "spring";
        physicsRef.current.targetX = 0;
        physicsRef.current.targetY = 0;
        startSpringLoop();
        cleanupListeners();
        return;
      }

      const moveTime = performance.now();
      const dtMs = Math.max(moveTime - meta.lastTime, 4);
      meta.velocityX = (moveEvent.clientX - meta.lastX) / dtMs;
      meta.lastX = moveEvent.clientX;
      meta.lastTime = moveTime;

      const dampY = dy * 0.25;
      physicsRef.current.x = dx;
      physicsRef.current.y = dampY;
      applyCardTransforms(dx, dampY, 1);
    };

    handlePointerEnd = (endEvent) => {
      const meta = dragMetaRef.current;
      if (!meta.active || endEvent.pointerId !== meta.pointerId) return;

      meta.active = false;
      setIsDragging(false);
      cleanupListeners();

      const { x } = physicsRef.current;
      const fastFlick = Math.abs(x) > 35 && Math.abs(meta.velocityX) > SWIPE_VELOCITY_THRESHOLD;
      const beyondThreshold = Math.abs(x) >= SWIPE_DISTANCE_THRESHOLD;

      if (beyondThreshold || fastFlick) {
        const direction = x !== 0 ? Math.sign(x) : Math.sign(meta.velocityX) || -1;
        physicsRef.current.vx = meta.velocityX * 1000;
        triggerSwipeOut(direction);
      } else {
        physicsRef.current.mode = "spring";
        physicsRef.current.targetX = 0;
        physicsRef.current.targetY = 0;
        physicsRef.current.vx = meta.velocityX * 650;
        startSpringLoop();
      }

      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerEnd);
    window.addEventListener("pointercancel", handlePointerEnd);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      triggerSwipeOut(1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      triggerSwipeOut(-1);
    }
  };

  if (total === 0) return null;

  const stackCards = [];
  const maxRenderDepth = Math.min(VISIBLE_DEPTH, total - 1);
  for (let depth = maxRenderDepth; depth >= 0; depth -= 1) {
    const itemIndex = (activeIndex + depth) % total;
    stackCards.push({
      item: items[itemIndex],
      depth,
      itemIndex,
    });
  }

  const activeItem = items[activeIndex];

  return (
    <div
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Interactive social profile card stack"
      onKeyDown={handleKeyDown}
      className="flex flex-col items-center w-full focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4A24C]/60 rounded-xl"
    >
      {/* Layered Card Stack Stage */}
      <div className="relative w-full max-w-[330px] sm:max-w-[350px] h-[222px] sm:h-[234px] mb-4">
        {stackCards.map(({ item, depth }) => {
          const isFront = depth === 0;
          const IconComponent = item.Icon;
          const baseScale = 1 - depth * 0.045;
          const baseY = depth * 10;
          const baseX = depth * 5;
          const baseOpacity = depth === 3 ? 0 : 1 - depth * 0.18;

          return (
            <div
              key={`${item.id}-${depth}`}
              ref={
                isFront
                  ? frontCardRef
                  : (el) => {
                      backCardRefs.current[depth] = el;
                    }
              }
              onPointerDown={isFront ? handlePointerDown : undefined}
              aria-hidden={!isFront}
              style={{
                zIndex: 30 - depth * 5,
                touchAction: isFront ? "pan-y" : "auto",
                transform: isFront
                  ? "translate3d(0px, 0px, 0) rotate(0deg)"
                  : `translate3d(${baseX}px, ${baseY}px, 0) scale(${baseScale})`,
                opacity: isFront ? 1 : baseOpacity,
                boxShadow: isFront
                  ? "0 18px 40px -16px rgba(0, 0, 0, 0.72)"
                  : "0 10px 24px -14px rgba(0, 0, 0, 0.5)",
              }}
              className={`absolute inset-x-0 top-0 h-[204px] sm:h-[214px] rounded-2xl border border-[#232937] bg-[#131826]/92 backdrop-blur-md p-5 flex flex-col justify-between select-none overflow-hidden ${
                isFront
                  ? isDragging
                    ? "cursor-grabbing"
                    : "cursor-grab hover:border-[#343d52]"
                  : "pointer-events-none"
              }`}
            >
              {/* Subtle accent hairline + glow */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px] opacity-80"
                style={{
                  background: `linear-gradient(90deg, transparent, ${item.accent}, transparent)`,
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl opacity-[0.12]"
                style={{ backgroundColor: item.accent }}
              />

              {/* Top row: Icon + Platform + Counter */}
              <div className="flex items-start justify-between gap-3 relative">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 bg-[#0B0F19]/80"
                    style={{
                      borderColor: `${item.accent}45`,
                      color: item.accent,
                    }}
                  >
                    <IconComponent size={19} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-[#ECEAE3] text-[1.1rem] leading-tight truncate">
                      {item.name}
                    </h3>
                    <p className="font-mono-ui text-[11px] text-[#8A8F9E] truncate mt-0.5">
                      {item.handle}
                    </p>
                  </div>
                </div>

                <span className="font-mono-ui text-[10.5px] text-[#5C6272] shrink-0">
                  {String(activeIndex + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}
                </span>
              </div>

              {/* Short professional description */}
              <p className="font-body text-[12.5px] sm:text-[13px] text-[#8A8F9E] leading-relaxed line-clamp-2 relative">
                {item.description}
              </p>

              {/* Bottom CTA (drag-protected) */}
              <div className="flex items-center justify-between gap-3 pt-1 relative">
                <a
                  href={item.url}
                  target={item.isExternal ? "_blank" : undefined}
                  rel={item.isExternal ? "noopener noreferrer" : undefined}
                  tabIndex={isFront ? 0 : -1}
                  draggable={false}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    if (suppressClickRef.current) {
                      e.preventDefault();
                    }
                  }}
                  className="font-mono-ui inline-flex items-center gap-1.5 text-[12px] px-3.5 py-1.5 rounded-lg border bg-[#0B0F19]/85 transition-colors duration-200 hover:bg-[#0B0F19]"
                  style={{
                    borderColor: `${item.accent}55`,
                    color: item.accent,
                  }}
                >
                  <span>{item.cta}</span>
                  <ArrowUpRight size={13} />
                </a>

                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full opacity-75"
                  style={{ backgroundColor: item.accent }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls: Prev + Minimal Pagination + Next */}
      <div className="flex items-center justify-between gap-3 w-full max-w-[330px] sm:max-w-[350px]">
        <button
          type="button"
          onClick={() => triggerSwipeOut(1)}
          aria-label="Previous social platform"
          className="w-9 h-9 rounded-lg border border-[#232937] bg-[#131826] flex items-center justify-center text-[#8A8F9E] hover:border-[#D4A24C] hover:text-[#D4A24C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A24C] transition-colors"
        >
          <ArrowLeft size={15} />
        </button>

        {/* Minimal pagination indicators */}
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose social platform">
          {items.map((item, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show ${item.name}`}
                onClick={() => setActiveIndex(index)}
                className="h-1.5 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4A24C]"
                style={{
                  width: isActive ? "18px" : "6px",
                  backgroundColor: isActive ? activeItem.accent : "#232937",
                }}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => triggerSwipeOut(-1)}
          aria-label="Next social platform"
          className="w-9 h-9 rounded-lg border border-[#232937] bg-[#131826] flex items-center justify-center text-[#8A8F9E] hover:border-[#D4A24C] hover:text-[#D4A24C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A24C] transition-colors"
        >
          <ArrowRight size={15} />
        </button>
      </div>

      {/* Subtle swipe instruction & minimal animated indicator */}
      <div className="mt-3 flex items-center gap-2 font-mono-ui text-[11px] text-[#5C6272]">
        <style>{`
          @keyframes swipe-hint-nudge {
            0%, 100% { transform: translateX(0); opacity: 0.7; }
            50% { transform: translateX(4px); opacity: 1; }
          }
          .swipe-hint-nudge {
            animation: swipe-hint-nudge 2.2s ease-in-out infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .swipe-hint-nudge { animation: none; }
          }
        `}</style>
        <MoveHorizontal size={13} className="text-[#6EC9B8] swipe-hint-nudge" />
        <span>Swipe to explore my digital presence</span>
      </div>
    </div>
  );
}
