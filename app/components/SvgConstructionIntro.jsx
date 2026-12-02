"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

const STATUS_LINES = [
  "01 // PLOTTING SVG BLUEPRINT",
  "02 // CALIBRATING 3D MATRICES",
  "03 // COMPILING LIVING SYSTEM",
];

export default function SvgConstructionIntro({ isDark = true, onComplete }) {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      const quick = setTimeout(() => {
        setVisible(false);
        onComplete?.();
      }, 250);
      return () => clearTimeout(quick);
    }

    const t1 = setTimeout(() => setStepIdx(1), 650);
    const t2 = setTimeout(() => setStepIdx(2), 1350);
    const tFade = setTimeout(() => setFading(true), 1950);
    const tDone = setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 2550);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(tFade);
      clearTimeout(tDone);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setFading(true);
    setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 260);
  };

  const strokePrimary = isDark ? "#c8f5a0" : "#0284c7";
  const strokeSecondary = isDark
    ? "rgba(255, 255, 255, 0.24)"
    : "rgba(12, 35, 64, 0.24)";
  const strokeFaint = isDark
    ? "rgba(255, 255, 255, 0.08)"
    : "rgba(2, 132, 199, 0.14)";
  const bg = isDark ? "rgba(6, 7, 10, 0.96)" : "rgba(224, 242, 254, 0.96)";
  const textCol = isDark ? "#ffffff" : "#0c2340";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: fading ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 90,
            background: bg,
            backdropFilter: "blur(10px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            pointerEvents: fading ? "none" : "auto",
          }}
        >
          {/* Full-viewport Architectural CAD / Wireframe Blueprint SVG */}
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
            }}
          >
            {/* Outer architectural bounding frame */}
            <motion.rect
              x="28"
              y="24"
              width="1384"
              height="852"
              rx="10"
              fill="none"
              stroke={strokeFaint}
              strokeWidth="1.2"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            />

            {/* Header rule (matches navbar line) */}
            <motion.line
              x1="28"
              y1="74"
              x2="1412"
              y2="74"
              stroke={strokeSecondary}
              strokeWidth="1"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, delay: 0.15, ease: "easeOut" }}
            />

            {/* Hero vertical axis (matches page 55% axis) */}
            <motion.line
              x1="792"
              y1="24"
              x2="792"
              y2="876"
              stroke={strokeSecondary}
              strokeWidth="1"
              strokeDasharray="6 6"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, delay: 0.25, ease: "easeOut" }}
            />

            {/* Diagonal perspective construction rays */}
            <motion.line
              x1="28"
              y1="876"
              x2="792"
              y2="450"
              stroke={strokeFaint}
              strokeWidth="1"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.95, delay: 0.2, ease: "easeOut" }}
            />
            <motion.line
              x1="1412"
              y1="876"
              x2="792"
              y2="450"
              stroke={strokeFaint}
              strokeWidth="1"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.95, delay: 0.25, ease: "easeOut" }}
            />

            {/* Bottom wireframe baseline */}
            <motion.line
              x1="28"
              y1="824"
              x2="1412"
              y2="824"
              stroke={strokeFaint}
              strokeWidth="1"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, delay: 0.3, ease: "easeOut" }}
            />

            {/* Corner registration marks */}
            {[
              "M 48 48 L 76 48 M 48 48 L 48 76",
              "M 1392 48 L 1364 48 M 1392 48 L 1392 76",
              "M 48 852 L 76 852 M 48 852 L 48 824",
              "M 1392 852 L 1364 852 M 1392 852 L 1392 824",
            ].map((d, i) => (
              <motion.path
                key={i}
                d={d}
                fill="none"
                stroke={strokePrimary}
                strokeWidth="1.6"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, delay: 0.1 + i * 0.08 }}
              />
            ))}
          </svg>

          {/* Centerpiece Geometric Construction Emblem */}
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 20,
              zIndex: 2,
            }}
          >
            <svg
              width="240"
              height="240"
              viewBox="0 0 240 240"
              aria-label="Constructing portfolio schematic"
            >
              {/* Outer calibration circle */}
              <motion.circle
                cx="120"
                cy="120"
                r="102"
                fill="none"
                stroke={strokeFaint}
                strokeWidth="1.2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
              />

              {/* Rotating dashed measurement ring */}
              <motion.circle
                cx="120"
                cy="120"
                r="86"
                fill="none"
                stroke={strokePrimary}
                strokeWidth="1.2"
                strokeDasharray="8 10"
                initial={{ pathLength: 0, rotate: -40 }}
                animate={{ pathLength: 1, rotate: 90 }}
                transition={{ duration: 1.8, ease: "easeInOut" }}
                style={{ transformOrigin: "120px 120px" }}
              />

              {/* Wireframe Hex / Isometric Cube Outline */}
              <motion.polygon
                points="120,44 186,82 186,158 120,196 54,158 54,82"
                fill="none"
                stroke={strokeSecondary}
                strokeWidth="1.2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.15, delay: 0.2, ease: "easeOut" }}
              />
              <motion.path
                d="M 120 44 L 120 120 M 186 82 L 120 120 M 54 82 L 120 120 M 120 120 L 120 196"
                fill="none"
                stroke={strokeFaint}
                strokeWidth="1"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, delay: 0.45 }}
              />

              {/* Vector Monogram: L & S */}
              <motion.path
                d="M 86 94 L 86 146 L 114 146"
                fill="none"
                stroke={strokePrimary}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.75, delay: 0.55, ease: "easeOut" }}
              />
              <motion.path
                d="M 154 102 C 154 94, 128 92, 128 106 C 128 120, 154 118, 154 134 C 154 148, 128 148, 126 140"
                fill="none"
                stroke={textCol}
                strokeWidth="3.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.85, delay: 0.72, ease: "easeOut" }}
              />

              {/* Sweep scanline */}
              <motion.line
                x1="34"
                y1="40"
                x2="206"
                y2="40"
                stroke={strokePrimary}
                strokeWidth="1.5"
                initial={{ y: 0, opacity: 0 }}
                animate={{ y: [0, 160], opacity: [0, 0.85, 0] }}
                transition={{ duration: 1.1, delay: 0.95, ease: "easeInOut" }}
              />
            </svg>

            {/* Telemetry Status */}
            <div style={{ textAlign: "center" }}>
              <motion.div
                key={stepIdx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                style={{
                  fontFamily: "monospace",
                  fontSize: 11,
                  letterSpacing: "0.26em",
                  color: strokePrimary,
                  textTransform: "uppercase",
                }}
              >
                {STATUS_LINES[stepIdx]}
              </motion.div>
              <div
                style={{
                  marginTop: 10,
                  width: 180,
                  height: 2,
                  background: strokeFaint,
                  borderRadius: 99,
                  overflow: "hidden",
                  marginInline: "auto",
                }}
              >
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    width: "100%",
                    height: "100%",
                    background: strokePrimary,
                    transformOrigin: "left",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Skip button */}
          <button
            onClick={handleSkip}
            style={{
              position: "absolute",
              bottom: 36,
              right: 40,
              fontFamily: "monospace",
              fontSize: 10,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: textCol,
              opacity: 0.55,
              background: "transparent",
              border: `1px solid ${strokeSecondary}`,
              borderRadius: 99,
              padding: "7px 14px",
              cursor: "pointer",
            }}
          >
            Skip Blueprint →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
