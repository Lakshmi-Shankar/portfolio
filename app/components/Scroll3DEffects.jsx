"use client";

import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  useMotionValue,
  useAnimationFrame,
} from "framer-motion";
import { useRef, useState, useEffect } from "react";

/* ─── Scroll-Linked 3D Perspective Reveal ─── */
export function ScrollReveal3D({ children, style, delayOffset = 0 }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.96", "start 0.55"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    mass: 0.6,
  });

  const rotateX = useTransform(smoothProgress, [0, 1], [18 + delayOffset * 4, 0]);
  const scale = useTransform(smoothProgress, [0, 1], [0.92, 1]);
  const y = useTransform(smoothProgress, [0, 1], [44, 0]);
  const opacity = useTransform(smoothProgress, [0, 0.35, 1], [0.15, 0.8, 1]);

  return (
    <div style={{ perspective: 1100, ...style }}>
      <motion.div
        ref={ref}
        style={{
          rotateX,
          scale,
          y,
          opacity,
          transformOrigin: "bottom center",
          transformStyle: "preserve-3d",
          willChange: "transform, opacity",
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* ─── Interactive 3D Pointer-Tracking Tilt Card ─── */
export function TiltCard3D({
  children,
  style,
  accent,
  maxTilt = 8,
  onHoverChange,
}) {
  const cardRef = useRef(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const accentMv = useMotionValue(accent);

  useEffect(() => {
    accentMv.set(accent);
  }, [accent, accentMv]);

  const springRx = useSpring(rx, { stiffness: 260, damping: 24 });
  const springRy = useSpring(ry, { stiffness: 260, damping: 24 });
  const [hovered, setHovered] = useState(false);

  const glareBg = useTransform(
    [glareX, glareY, accentMv],
    ([gx, gy, col]) =>
      `radial-gradient(circle 340px at ${gx}% ${gy}%, ${col}24, transparent 70%)`
  );

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
    rx.set((0.5 - py) * maxTilt * 2);
    ry.set((px - 0.5) * maxTilt * 2);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleEnter = () => {
    setHovered(true);
    onHoverChange?.(true);
  };

  const handleLeave = () => {
    setHovered(false);
    onHoverChange?.(false);
    rx.set(0);
    ry.set(0);
  };

  return (
    <div style={{ perspective: 1000 }}>
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        style={{
          ...style,
          rotateX: springRx,
          rotateY: springRy,
          transformStyle: "preserve-3d",
          willChange: "transform",
          position: "relative",
        }}
      >
        {/* Dynamic specular glare */}
        <motion.div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            pointerEvents: "none",
            background: glareBg,
            opacity: hovered ? 1 : 0,
            transition: "opacity 0.25s ease",
          }}
        />
        {children}
      </motion.div>
    </div>
  );
}

/* ─── Scroll-Velocity Reactive 3D Marquee ─── */
export function VelocityMarquee3D({ t }) {
  const items = [
    "React",
    "Next.js",
    "Node.js",
    "MongoDB",
    "Docker",
    "Figma",
    "REST APIs",
    "AI Integration",
    "Full-Stack",
    "MERN",
  ];

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 350,
  });

  const skewX = useTransform(smoothVelocity, [-1800, 0, 1800], [-14, 0, 14]);
  const baseX = useMotionValue(0);
  const directionFactor = useRef(1);

  useAnimationFrame((_, delta) => {
    const vel = smoothVelocity.get();
    if (vel < -20) {
      directionFactor.current = -1;
    } else if (vel > 20) {
      directionFactor.current = 1;
    }

    const baseSpeed = -4.2; // % per second
    const boost = Math.min(Math.abs(vel) / 45, 22);
    let moveBy =
      directionFactor.current * (baseSpeed - boost) * (delta / 1000);

    let next = baseX.get() + moveBy;
    if (next <= -50) next += 50;
    if (next > 0) next -= 50;
    baseX.set(next);
  });

  const xPercent = useTransform(baseX, (v) => `${v}%`);

  return (
    <div
      style={{
        overflow: "hidden",
        whiteSpace: "nowrap",
        borderTop: `1px solid ${t.border}`,
        borderBottom: `1px solid ${t.border}`,
        padding: "14px 0",
        perspective: 800,
      }}
    >
      <motion.div
        style={{
          x: xPercent,
          skewX,
          display: "inline-flex",
          gap: 48,
          fontSize: 12,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          fontFamily: "monospace",
          color: t.marqueeColor,
          willChange: "transform",
        }}
      >
        {[...items, ...items, ...items, ...items].map((item, i) => (
          <span key={i}>
            {item} <span style={{ opacity: 0.3, margin: "0 16px" }}>◆</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/* ─── Scroll Depth Telemetry HUD + Top Progress Beam ─── */
const SECTIONS = [
  { id: "home", label: "00 // Origin" },
  { id: "projects", label: "01 // Work" },
  { id: "about", label: "02 // System" },
  { id: "skills", label: "03 // Arsenal" },
  { id: "contact", label: "04 // Link" },
];

export function ScrollDepthHUD({ t }) {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
  });
  const [depthMeters, setDepthMeters] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const unsub = scrollYProgress.on("change", (v) => {
      setDepthMeters(Math.round(v * 2400));
    });

    const handleSection = () => {
      const mid = window.scrollY + window.innerHeight * 0.4;
      let current = 0;
      SECTIONS.forEach((sec, idx) => {
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= mid) {
          current = idx;
        }
      });
      setActiveIdx(current);
    };

    handleSection();
    window.addEventListener("scroll", handleSection, { passive: true });
    return () => {
      unsub();
      window.removeEventListener("scroll", handleSection);
    };
  }, [scrollYProgress]);

  return (
    <>
      {/* Top hairline progress beam */}
      <motion.div
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          zIndex: 60,
          transformOrigin: "left",
          scaleX: smoothProgress,
          background: t.accent,
          boxShadow: `0 0 12px ${t.accent}`,
        }}
      />

      {/* Right-edge 3D Depth Rail */}
      <aside
        aria-label="Scroll depth navigation"
        className="hidden md:flex"
        style={{
          position: "fixed",
          right: 20,
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 45,
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 14,
          pointerEvents: "auto",
        }}
      >
        <div
          style={{
            fontFamily: "monospace",
            fontSize: 9,
            letterSpacing: "0.2em",
            color: t.textMuted,
            textTransform: "uppercase",
            padding: "4px 8px",
            borderRadius: 6,
            border: `1px solid ${t.border}`,
            background: t.navBg,
            backdropFilter: "blur(10px)",
          }}
        >
          Z:{String(depthMeters).padStart(4, "0")}M
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 10,
            paddingRight: 4,
          }}
        >
          {SECTIONS.map((sec, i) => {
            const active = activeIdx === i;
            return (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                title={sec.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  textDecoration: "none",
                }}
              >
                <span
                  style={{
                    fontFamily: "monospace",
                    fontSize: 9,
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: active ? t.accent : t.textMuted,
                    opacity: active ? 1 : 0.45,
                    transition: "opacity 0.2s, color 0.2s",
                  }}
                >
                  {sec.label.split(" // ")[1]}
                </span>
                <span
                  style={{
                    width: active ? 16 : 6,
                    height: 6,
                    borderRadius: 99,
                    background: active ? t.accent : t.border,
                    boxShadow: active ? `0 0 8px ${t.accent}` : "none",
                    transition: "all 0.25s ease",
                  }}
                />
              </a>
            );
          })}
        </div>
      </aside>
    </>
  );
}
