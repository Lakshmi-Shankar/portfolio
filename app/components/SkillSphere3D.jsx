"use client";

import { useEffect, useRef } from "react";

export default function SkillSphere3D({
  skills,
  isDark,
  catColorsDark,
  catColorsLight,
  activeSkill,
  onHoverSkill,
}) {
  const canvasRef = useRef(null);
  const propsRef = useRef({
    skills,
    isDark,
    catColorsDark,
    catColorsLight,
    activeSkill,
    onHoverSkill,
  });

  useEffect(() => {
    propsRef.current = {
      skills,
      isDark,
      catColorsDark,
      catColorsLight,
      activeSkill,
      onHoverSkill,
    };
  }, [skills, isDark, catColorsDark, catColorsLight, activeSkill, onHoverSkill]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Distribute skills evenly on a 3D unit sphere via Fibonacci lattice
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const nodes = propsRef.current.skills.map((skill, i) => {
      const y = 1 - (i / Math.max(propsRef.current.skills.length - 1, 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      return {
        skill,
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
      };
    });

    const state = {
      size: 360,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      rotX: 0.25,
      rotY: 0,
      velX: 0.0022,
      velY: 0.0055,
      dragging: false,
      lastX: 0,
      lastY: 0,
      pointerX: -9999,
      pointerY: -9999,
      lastScrollY: window.scrollY,
      hoveredName: null,
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? Math.min(parent.clientWidth, 420) : 360;
      state.size = Math.max(260, w);
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(state.size * state.dpr);
      canvas.height = Math.floor(state.size * state.dpr);
      canvas.style.width = `${state.size}px`;
      canvas.style.height = `${state.size}px`;
    };

    const getLocalPos = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    };

    const onPointerDown = (e) => {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      canvas.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      const pos = getLocalPos(e.clientX, e.clientY);
      state.pointerX = pos.x;
      state.pointerY = pos.y;

      if (state.dragging) {
        const dx = e.clientX - state.lastX;
        const dy = e.clientY - state.lastY;
        state.lastX = e.clientX;
        state.lastY = e.clientY;
        state.velY = dx * 0.006;
        state.velX = -dy * 0.006;
        state.rotY += state.velY;
        state.rotX += state.velX;
      }
    };

    const onPointerUp = () => {
      state.dragging = false;
    };

    const onPointerLeave = () => {
      state.dragging = false;
      state.pointerX = -9999;
      state.pointerY = -9999;
      if (state.hoveredName !== null) {
        state.hoveredName = null;
        propsRef.current.onHoverSkill?.(null);
      }
    };

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - state.lastScrollY;
      state.lastScrollY = y;
      state.velY += delta * 0.00025;
      state.velX += delta * 0.00008;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;

    const render = () => {
      const {
        isDark: dark,
        catColorsDark: darkMap,
        catColorsLight: lightMap,
        activeSkill: externalActive,
        onHoverSkill: notifyHover,
      } = propsRef.current;

      const s = state.size;
      const cx = s * 0.5;
      const cy = s * 0.5;
      const radius = s * 0.34;
      const fov = s * 1.35;

      if (!state.dragging) {
        state.rotY += state.velY;
        state.rotX += state.velX;
        // Ease velocity gently back to baseline orbit
        state.velY += (0.0045 - state.velY) * 0.035;
        state.velX += (0.0014 - state.velX) * 0.035;
      }

      const cosX = Math.cos(state.rotX);
      const sinX = Math.sin(state.rotX);
      const cosY = Math.cos(state.rotY);
      const sinY = Math.sin(state.rotY);

      const projected = nodes.map((n) => {
        // Rotate Y then X
        const x1 = n.x * cosY + n.z * sinY;
        const z1 = -n.x * sinY + n.z * cosY;
        const y2 = n.y * cosX - z1 * sinX;
        const z2 = n.y * sinX + z1 * cosX;

        const wx = x1 * radius;
        const wy = y2 * radius;
        const wz = z2 * radius + fov * 0.65;
        const scale = fov / wz;

        return {
          skill: n.skill,
          sx: cx + wx * scale,
          sy: cy + wy * scale,
          depth: z2, // -1 (front) to +1 (back)
          scale,
        };
      });

      // Hit test closest front-facing node to pointer
      let nearest = null;
      let nearestDist = 34;
      if (!state.dragging && state.pointerX > 0) {
        for (const p of projected) {
          if (p.depth > 0.35) continue;
          const d = Math.hypot(p.sx - state.pointerX, p.sy - state.pointerY);
          if (d < nearestDist) {
            nearestDist = d;
            nearest = p.skill.name;
          }
        }
      }

      if (nearest !== state.hoveredName) {
        state.hoveredName = nearest;
        notifyHover?.(nearest);
      }

      const highlighted = externalActive || state.hoveredName;

      ctx.save();
      ctx.scale(state.dpr, state.dpr);
      ctx.clearRect(0, 0, s, s);

      // Subtle wireframe sphere meridian rings
      ctx.strokeStyle = dark
        ? "rgba(255, 255, 255, 0.05)"
        : "rgba(2, 132, 199, 0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
      ctx.stroke();

      // Constellation connections between nearby nodes
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i];
          const b = projected[j];
          const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (dist < s * 0.28) {
            const avgDepth = (a.depth + b.depth) * 0.5;
            const depthAlpha = Math.max(0.03, (1 - (avgDepth + 1) * 0.5) * 0.22);
            const isLinkedToHighlight =
              highlighted &&
              (a.skill.name === highlighted || b.skill.name === highlighted);

            ctx.strokeStyle = isLinkedToHighlight
              ? dark
                ? "rgba(200, 245, 160, 0.5)"
                : "rgba(2, 132, 199, 0.55)"
              : dark
              ? `rgba(255, 255, 255, ${depthAlpha.toFixed(3)})`
              : `rgba(14, 165, 233, ${depthAlpha.toFixed(3)})`;
            ctx.lineWidth = isLinkedToHighlight ? 1.3 : 0.8;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      // Painter's sort back-to-front
      projected.sort((a, b) => b.depth - a.depth);

      for (const p of projected) {
        const frontness = Math.max(0, Math.min(1, (1 - p.depth) * 0.5)); // 0 back, 1 front
        const isActive = highlighted === p.skill.name;
        const colorMap = dark ? darkMap : lightMap;
        const accentColor = colorMap[p.skill.cat] || (dark ? "#c8f5a0" : "#0284c7");

        const alpha = isActive ? 1 : 0.22 + frontness * 0.78;
        const dotR = (isActive ? 5.5 : 2.6 + frontness * 2.2);

        ctx.save();
        ctx.globalAlpha = alpha;

        // Node glow
        if (isActive || frontness > 0.6) {
          ctx.fillStyle = accentColor;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, dotR * 2.1, 0, Math.PI * 2);
          ctx.globalAlpha = alpha * (isActive ? 0.28 : 0.12);
          ctx.fill();
          ctx.globalAlpha = alpha;
        }

        // Core dot
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, dotR, 0, Math.PI * 2);
        ctx.fill();

        // Label
        const fontSize = Math.round(10 + frontness * 3.5 + (isActive ? 1.5 : 0));
        ctx.font = `${isActive ? 700 : 600} ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillStyle = isActive
          ? accentColor
          : dark
          ? `rgba(255, 255, 255, ${(0.35 + frontness * 0.65).toFixed(2)})`
          : `rgba(12, 35, 64, ${(0.35 + frontness * 0.65).toFixed(2)})`;
        ctx.fillText(p.skill.name, p.sx, p.sy - dotR - 4);

        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          cursor: "grab",
          touchAction: "none",
          display: "block",
        }}
      />
      <span
        style={{
          fontFamily: "monospace",
          fontSize: 10,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          opacity: 0.45,
          marginTop: 4,
          color: isDark ? "#ffffff" : "#0c2340",
        }}
      >
        Drag to Orbit 3D Sphere
      </span>
    </div>
  );
}
