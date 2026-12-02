"use client";

import { useEffect, useRef } from "react";

/* ─── 3D Math Helpers ─── */
function rotatePoint(x, y, z, rx, ry, rz) {
  // Rotate around X
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const y1 = y * cx - z * sx;
  const z1 = y * sx + z * cx;

  // Rotate around Y
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const x2 = x * cy + z1 * sy;
  const z2 = -x * sy + z1 * cy;

  // Rotate around Z
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  const x3 = x2 * cz - y1 * sz;
  const y3 = x2 * sz + y1 * cz;

  return [x3, y3, z2];
}

function projectPoint(x, y, z, cx, cy, fov) {
  if (z <= 12) return null;
  const scale = fov / z;
  return {
    x: cx + x * scale,
    y: cy + y * scale,
    scale,
    z,
  };
}

/* ─── Subdivided Icosahedron Geometry ─── */
function createGeodesicMesh(subdivisions = 1) {
  const t = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map((v) => {
    const len = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / len, v[1] / len, v[2] / len];
  });

  let faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];

  const verts = [...rawVerts];
  const midpointCache = new Map();

  const getMidpoint = (i1, i2) => {
    const key = i1 < i2 ? `${i1}_${i2}` : `${i2}_${i1}`;
    if (midpointCache.has(key)) return midpointCache.get(key);
    const a = verts[i1];
    const b = verts[i2];
    const mx = (a[0] + b[0]) * 0.5;
    const my = (a[1] + b[1]) * 0.5;
    const mz = (a[2] + b[2]) * 0.5;
    const len = Math.hypot(mx, my, mz) || 1;
    const idx = verts.length;
    verts.push([mx / len, my / len, mz / len]);
    midpointCache.set(key, idx);
    return idx;
  };

  for (let s = 0; s < subdivisions; s++) {
    const nextFaces = [];
    for (const [a, b, c] of faces) {
      const ab = getMidpoint(a, b);
      const bc = getMidpoint(b, c);
      const ca = getMidpoint(c, a);
      nextFaces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    faces = nextFaces;
  }

  return { verts, faces };
}

function createOctahedron() {
  const verts = [
    [0, 1, 0], [1, 0, 0], [0, 0, 1],
    [-1, 0, 0], [0, 0, -1], [0, -1, 0],
  ];
  const edges = [
    [0, 1], [0, 2], [0, 3], [0, 4],
    [5, 1], [5, 2], [5, 3], [5, 4],
    [1, 2], [2, 3], [3, 4], [4, 1],
  ];
  const faces = [
    [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
    [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4],
  ];
  return { verts, edges, faces };
}

/* ─── Deterministic Starfield / Particles ─── */
function createParticles(count) {
  const particles = [];
  for (let i = 0; i < count; i++) {
    const angle = (i * 2.39996323) % (Math.PI * 2);
    const radius = 140 + ((i * 73) % 720);
    particles.push({
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius * 0.72,
      z: 40 + ((i * 137) % 1360),
      size: 0.9 + (i % 4) * 0.55,
      tone: i % 3,
      phase: i * 0.41,
    });
  }
  return particles;
}

export default function Canvas3DScene({ isDark, architectMode = false }) {
  const canvasRef = useRef(null);
  const isDarkRef = useRef(isDark);
  const architectRef = useRef(architectMode);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    architectRef.current = architectMode;
  }, [architectMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const geodesic = createGeodesicMesh(1);
    const octahedron = createOctahedron();
    const particles = createParticles(170);

    // Floating 3D monoliths along the scroll path
    const monoliths = [
      { x: -460, y: -120, baseZ: 720, size: 78, speed: 0.55, phase: 0.2 },
      { x: 470, y: 80, baseZ: 1120, size: 92, speed: -0.45, phase: 1.7 },
      { x: -420, y: 110, baseZ: 1520, size: 84, speed: 0.5, phase: 3.1 },
      { x: 440, y: -130, baseZ: 1920, size: 96, speed: -0.6, phase: 4.4 },
    ];

    const state = {
      width: window.innerWidth,
      height: window.innerHeight,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      mouseX: 0,
      mouseY: 0,
      smoothMouseX: 0,
      smoothMouseY: 0,
      scrollProgress: 0,
      smoothScroll: 0,
      lastScrollY: window.scrollY,
      scrollVelocity: 0,
      ripples: [],
      time: 0,
    };

    const resize = () => {
      state.width = window.innerWidth;
      state.height = window.innerHeight;
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(state.width * state.dpr);
      canvas.height = Math.floor(state.height * state.dpr);
      canvas.style.width = `${state.width}px`;
      canvas.style.height = `${state.height}px`;
    };

    const onMouseMove = (e) => {
      state.mouseX = (e.clientX / Math.max(state.width, 1)) * 2 - 1;
      state.mouseY = (e.clientY / Math.max(state.height, 1)) * 2 - 1;
    };

    const onScroll = () => {
      const y = window.scrollY;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const delta = y - state.lastScrollY;
      state.lastScrollY = y;
      state.scrollProgress = Math.min(Math.max(y / maxScroll, 0), 1);
      state.scrollVelocity = Math.max(-90, Math.min(90, state.scrollVelocity + delta * 0.42));
    };

    const onClick = (e) => {
      const nx = (e.clientX / Math.max(state.width, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(state.height, 1)) * 2 - 1;
      state.ripples.push({
        x: nx * 380,
        z: 420 + (1 - ny) * 160,
        age: 0,
      });
      if (state.ripples.length > 4) state.ripples.shift();
    };

    resize();
    onScroll();

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("click", onClick, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const render = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const motionScale = prefersReducedMotion ? 0.2 : 1;
      state.time += dt * motionScale;

      // Smooth input interpolation
      state.smoothMouseX += (state.mouseX - state.smoothMouseX) * 0.06;
      state.smoothMouseY += (state.mouseY - state.smoothMouseY) * 0.06;
      const prevSmoothScroll = state.smoothScroll;
      state.smoothScroll += (state.scrollProgress - state.smoothScroll) * 0.085;
      const scrollStep = state.smoothScroll - prevSmoothScroll;
      state.scrollVelocity *= 0.91;

      // Update ripples
      for (let i = state.ripples.length - 1; i >= 0; i--) {
        state.ripples[i].age += dt;
        if (state.ripples[i].age > 2.2) state.ripples.splice(i, 1);
      }

      const dark = isDarkRef.current;
      const arch = architectRef.current;
      const w = state.width;
      const h = state.height;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const velAbs = Math.abs(state.scrollVelocity);
      const fov = Math.min(w, h) * 0.85 + Math.min(velAbs * 1.4, 150);

      // Camera angles from mouse + scroll
      const camYaw = state.smoothMouseX * 0.2 + Math.sin(state.smoothScroll * Math.PI * 2) * 0.1;
      const camPitch = -state.smoothMouseY * 0.14 - state.smoothScroll * 0.12;
      const camRoll = -state.scrollVelocity * 0.00055;

      ctx.save();
      ctx.scale(state.dpr, state.dpr);

      /* ─── 1. Backdrop Gradient & Ambient Glow ─── */
      if (dark) {
        const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
        bgGrad.addColorStop(0, "#060709");
        bgGrad.addColorStop(0.55, "#090b0f");
        bgGrad.addColorStop(1, "#050608");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        // Dynamic nebula shifting with scroll
        const glowX = w * (0.76 - state.smoothScroll * 0.35 + state.smoothMouseX * 0.05);
        const glowY = h * (0.28 + state.smoothScroll * 0.35 + state.smoothMouseY * 0.05);
        const glow = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, Math.max(w, h) * 0.55);
        glow.addColorStop(0, "rgba(200, 245, 160, 0.09)");
        glow.addColorStop(0.45, "rgba(165, 216, 255, 0.035)");
        glow.addColorStop(1, "rgba(6, 7, 9, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
      } else {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, "#7dd3fc");
        skyGrad.addColorStop(0.32, "#bae6fd");
        skyGrad.addColorStop(0.68, "#e0f2fe");
        skyGrad.addColorStop(1, "#cffafe");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);

        const sunX = w * (0.8 - state.smoothScroll * 0.25 + state.smoothMouseX * 0.05);
        const sunY = h * (0.18 + state.smoothScroll * 0.22 + state.smoothMouseY * 0.04);
        const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, Math.max(w, h) * 0.5);
        sunGlow.addColorStop(0, "rgba(255, 255, 255, 0.72)");
        sunGlow.addColorStop(0.45, "rgba(186, 230, 253, 0.28)");
        sunGlow.addColorStop(1, "rgba(224, 242, 254, 0)");
        ctx.fillStyle = sunGlow;
        ctx.fillRect(0, 0, w, h);
      }

      /* ─── 2. 3D Undulating Perspective Terrain Grid ─── */
      const cols = 22;
      const rows = 20;
      const cellW = 115;
      const cellD = 75;
      const gridTravel = (state.smoothScroll * 2200) % cellD;
      const gridProj = [];

      for (let r = 0; r < rows; r++) {
        const rowPts = [];
        const worldZ = 110 + r * cellD - gridTravel;
        for (let c = 0; c < cols; c++) {
          const worldX = (c - (cols - 1) * 0.5) * cellW;
          const wave1 = Math.sin(worldX * 0.0085 + state.time * 1.15) * 28;
          const wave2 = Math.cos((worldZ + state.smoothScroll * 2200) * 0.009 - state.time * 0.85) * 24;
          let rippleOffset = 0;
          for (const rp of state.ripples) {
            const dist = Math.hypot(worldX - rp.x, worldZ - rp.z);
            const front = rp.age * 420;
            const band = Math.exp(-Math.pow((dist - front) / 95, 2));
            rippleOffset -= Math.sin((dist - front) * 0.06) * band * 48 * (1 - rp.age / 2.2);
          }

          const worldY = 235 + wave1 + wave2 + rippleOffset;
          const [rx, ry, rz] = rotatePoint(worldX, worldY, worldZ, camPitch, camYaw, camRoll);
          rowPts.push(projectPoint(rx, ry, rz, cx, cy, fov));
        }
        gridProj.push(rowPts);
      }

      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        const depthRatio = 1 - r / (rows - 1);
        const alpha = Math.pow(depthRatio, 1.35) * (dark ? 0.2 : 0.24);
        if (alpha <= 0.01) continue;

        ctx.strokeStyle = arch
          ? `rgba(255, 209, 102, ${(alpha * 1.35).toFixed(3)})`
          : dark
          ? `rgba(200, 245, 160, ${alpha.toFixed(3)})`
          : `rgba(2, 132, 199, ${alpha.toFixed(3)})`;

        // Horizontal grid line
        ctx.beginPath();
        let started = false;
        for (let c = 0; c < cols; c++) {
          const p = gridProj[r][c];
          if (!p) continue;
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.stroke();

        // Depth grid lines
        if (r < rows - 1) {
          for (let c = 0; c < cols; c++) {
            const p1 = gridProj[r][c];
            const p2 = gridProj[r + 1][c];
            if (!p1 || !p2) continue;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      /* ─── 3. 3D Depth Particle Tunnel + Scroll Velocity Warp Streaks ─── */
      const zShift = scrollStep * 2600 + state.time * 0.0001;
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        pt.z -= scrollStep * 2400 + dt * 28 * motionScale;
        if (pt.z < 40) pt.z += 1360;
        if (pt.z > 1400) pt.z -= 1360;

        const driftX = pt.x + Math.sin(state.time * 0.4 + pt.phase) * 14;
        const driftY = pt.y + Math.cos(state.time * 0.35 + pt.phase) * 14;

        const [rx, ry, rz] = rotatePoint(driftX, driftY, pt.z, camPitch, camYaw, camRoll);
        const cur = projectPoint(rx, ry, rz, cx, cy, fov);
        if (!cur) continue;

        const depthFade = Math.max(0, Math.min(1, 1 - (pt.z - 40) / 1360));
        const alpha = depthFade * (dark ? 0.72 : 0.62);
        const radius = Math.max(0.6, pt.size * cur.scale * 1.15);

        const colorRgb = arch
          ? pt.tone === 0
            ? "255, 209, 102"
            : pt.tone === 1
            ? "255, 140, 210"
            : "165, 243, 252"
          : dark
          ? pt.tone === 0
            ? "200, 245, 160"
            : pt.tone === 1
            ? "255, 214, 165"
            : "220, 235, 255"
          : pt.tone === 0
          ? "2, 132, 199"
          : pt.tone === 1
          ? "14, 165, 233"
          : "255, 255, 255";

        if (velAbs > 2.2) {
          // Warp streak along Z
          const streakZ = Math.min(1400, pt.z + velAbs * 5.2);
          const [tx, ty, tz] = rotatePoint(driftX, driftY, streakZ, camPitch, camYaw, camRoll);
          const tail = projectPoint(tx, ty, tz, cx, cy, fov);
          if (tail) {
            ctx.strokeStyle = `rgba(${colorRgb}, ${(alpha * 0.85).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.8, radius * 0.9);
            ctx.beginPath();
            ctx.moveTo(tail.x, tail.y);
            ctx.lineTo(cur.x, cur.y);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = `rgba(${colorRgb}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(cur.x, cur.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      void zShift;

      /* ─── 4. Floating 3D Octahedron Monoliths along Scroll Depth ─── */
      for (let m = 0; m < monoliths.length; m++) {
        const mono = monoliths[m];
        const worldZ = mono.baseZ - state.smoothScroll * 1850;
        if (worldZ < 60 || worldZ > 1500) continue;

        const worldX = mono.x * (w < 768 ? 0.55 : 1);
        const worldY = mono.y + Math.sin(state.time * 0.8 + mono.phase) * 22;
        const rotX = state.time * 0.4 * mono.speed + state.smoothScroll * 3.5;
        const rotY = state.time * 0.65 * mono.speed + mono.phase;

        const projVerts = octahedron.verts.map((v) => {
          const [vx, vy, vz] = rotatePoint(
            v[0] * mono.size,
            v[1] * mono.size,
            v[2] * mono.size,
            rotX,
            rotY,
            0.25
          );
          const [rx, ry, rz] = rotatePoint(
            vx + worldX,
            vy + worldY,
            vz + worldZ,
            camPitch,
            camYaw,
            camRoll
          );
          return projectPoint(rx, ry, rz, cx, cy, fov);
        });

        const fade = Math.min(1, (worldZ - 60) / 140) * Math.max(0, 1 - (worldZ - 400) / 1100);
        if (fade <= 0.02) continue;

        // Subtle filled faces
        for (const [a, b, c] of octahedron.faces) {
          const pa = projVerts[a];
          const pb = projVerts[b];
          const pc = projVerts[c];
          if (!pa || !pb || !pc) continue;
          const cross = (pb.x - pa.x) * (pc.y - pa.y) - (pb.y - pa.y) * (pc.x - pa.x);
          if (cross < 0) continue;
          ctx.fillStyle = dark
            ? `rgba(200, 245, 160, ${(0.035 * fade).toFixed(3)})`
            : `rgba(14, 165, 233, ${(0.08 * fade).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.lineTo(pc.x, pc.y);
          ctx.closePath();
          ctx.fill();
        }

        // Crisp edges
        ctx.strokeStyle = dark
          ? `rgba(200, 245, 160, ${(0.28 * fade).toFixed(3)})`
          : `rgba(2, 132, 199, ${(0.34 * fade).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        for (const [a, b] of octahedron.edges) {
          const pa = projVerts[a];
          const pb = projVerts[b];
          if (!pa || !pb) continue;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }
      }

      /* ─── 5. Hero 3D Morphing Geodesic Sculpture + Orbital Rings ─── */
      const heroScrollFade = Math.max(0, 1 - state.smoothScroll * 2.2);
      // Re-emerge softly near Contact at bottom
      const contactEmerge = Math.max(0, (state.smoothScroll - 0.72) / 0.28);
      const sculptureStrength = Math.max(heroScrollFade, contactEmerge * 0.78);

      if (sculptureStrength > 0.02) {
        const isMobile = w < 820;
        const centerWorldX = isMobile
          ? 0
          : (1 - contactEmerge) * 230 + contactEmerge * -240;
        const centerWorldY = isMobile ? -95 : -25;
        const centerWorldZ = 470 - state.smoothScroll * 180 + contactEmerge * 160;
        const baseRadius = isMobile ? 105 : 152;

        const coreRx = state.time * 0.34 + state.smoothMouseY * 0.55 + state.smoothScroll * 4.2;
        const coreRy = state.time * 0.48 + state.smoothMouseX * 0.75 + state.smoothScroll * 5.6;
        const coreRz = state.time * 0.16;

        // Morph vertex displacement
        const explodedScale = 1 + (1 - heroScrollFade) * (1 - contactEmerge) * 0.85;
        const transformedVerts = geodesic.verts.map((v, idx) => {
          const pulse =
            1 +
            Math.sin(state.time * 1.9 + v[0] * 3.1 + v[1] * 2.7 + idx * 0.15) * 0.085;
          const r = baseRadius * pulse * explodedScale;
          const [mx, my, mz] = rotatePoint(v[0] * r, v[1] * r, v[2] * r, coreRx, coreRy, coreRz);
          const [rx, ry, rz] = rotatePoint(
            mx + centerWorldX,
            my + centerWorldY,
            mz + centerWorldZ,
            camPitch,
            camYaw,
            camRoll
          );
          const proj = projectPoint(rx, ry, rz, cx, cy, fov);
          return { world: [rx, ry, rz], proj };
        });

        // Painter's algorithm sort for triangular facets
        const lightDir = [-0.45, -0.6, -0.66];
        const lightLen = Math.hypot(lightDir[0], lightDir[1], lightDir[2]);
        const lx = lightDir[0] / lightLen;
        const ly = lightDir[1] / lightLen;
        const lz = lightDir[2] / lightLen;

        const drawableFaces = [];
        for (const [ia, ib, ic] of geodesic.faces) {
          const va = transformedVerts[ia];
          const vb = transformedVerts[ib];
          const vc = transformedVerts[ic];
          if (!va.proj || !vb.proj || !vc.proj) continue;

          // Back-face culling in screen space
          const cross2d =
            (vb.proj.x - va.proj.x) * (vc.proj.y - va.proj.y) -
            (vb.proj.y - va.proj.y) * (vc.proj.x - va.proj.x);
          if (cross2d <= 0) continue;

          // Compute 3D face normal for directional shading
          const ux = vb.world[0] - va.world[0];
          const uy = vb.world[1] - va.world[1];
          const uz = vb.world[2] - va.world[2];
          const vx = vc.world[0] - va.world[0];
          const vy = vc.world[1] - va.world[1];
          const vz = vc.world[2] - va.world[2];
          let nx = uy * vz - uz * vy;
          let ny = uz * vx - ux * vz;
          let nz = ux * vy - uy * vx;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          nx /= nLen;
          ny /= nLen;
          nz /= nLen;

          const diffuse = Math.max(0.08, nx * lx + ny * ly + nz * lz);
          const avgZ = (va.world[2] + vb.world[2] + vc.world[2]) / 3;
          drawableFaces.push({ pa: va.proj, pb: vb.proj, pc: vc.proj, diffuse, avgZ });
        }

        drawableFaces.sort((a, b) => b.avgZ - a.avgZ);

        for (const f of drawableFaces) {
          const fillAlpha = (0.04 + f.diffuse * (dark ? 0.14 : 0.22)) * sculptureStrength;
          const strokeAlpha = (0.14 + f.diffuse * (dark ? 0.42 : 0.46)) * sculptureStrength;

          ctx.fillStyle = arch
            ? `rgba(255, 209, 102, ${fillAlpha.toFixed(3)})`
            : dark
            ? `rgba(200, 245, 160, ${fillAlpha.toFixed(3)})`
            : `rgba(14, 165, 233, ${fillAlpha.toFixed(3)})`;
          ctx.strokeStyle = arch
            ? `rgba(255, 209, 102, ${(strokeAlpha * 1.25).toFixed(3)})`
            : dark
            ? `rgba(200, 245, 160, ${strokeAlpha.toFixed(3)})`
            : `rgba(2, 132, 199, ${strokeAlpha.toFixed(3)})`;
          ctx.lineWidth = 1;

          ctx.beginPath();
          ctx.moveTo(f.pa.x, f.pa.y);
          ctx.lineTo(f.pb.x, f.pb.y);
          ctx.lineTo(f.pc.x, f.pc.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Glowing vertices on front hemisphere
        for (let i = 0; i < transformedVerts.length; i++) {
          const tv = transformedVerts[i];
          if (!tv.proj || tv.world[2] > centerWorldZ + 20) continue;
          const dotAlpha = 0.55 * sculptureStrength;
          ctx.fillStyle = dark
            ? `rgba(225, 255, 195, ${dotAlpha.toFixed(3)})`
            : `rgba(255, 255, 255, ${(dotAlpha * 1.15).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(tv.proj.x, tv.proj.y, 1.8 * tv.proj.scale, 0, Math.PI * 2);
          ctx.fill();
        }

        // Two tilted 3D orbital rings around the sculpture
        const rings = [
          {
            radius: baseRadius * 1.42,
            tiltX: 1.1,
            tiltY: state.time * (arch ? 0.65 : 0.35),
            color: arch ? "255, 209, 102" : dark ? "255, 214, 165" : "2, 132, 199",
          },
          {
            radius: baseRadius * 1.68,
            tiltX: -0.75,
            tiltY: -state.time * (arch ? 0.52 : 0.25),
            color: arch ? "244, 114, 182" : dark ? "165, 216, 255" : "56, 189, 248",
          },
        ];

        for (const ring of rings) {
          const steps = 42;
          ctx.strokeStyle = `rgba(${ring.color}, ${(0.24 * sculptureStrength).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          let ringStarted = false;
          for (let s = 0; s <= steps; s++) {
            const ang = (s / steps) * Math.PI * 2;
            const px = Math.cos(ang) * ring.radius * explodedScale;
            const py = Math.sin(ang) * ring.radius * explodedScale;
            const [mx, my, mz] = rotatePoint(px, py, 0, ring.tiltX, ring.tiltY, coreRz * 0.5);
            const [rx, ry, rz] = rotatePoint(
              mx + centerWorldX,
              my + centerWorldY,
              mz + centerWorldZ,
              camPitch,
              camYaw,
              camRoll
            );
            const p = projectPoint(rx, ry, rz, cx, cy, fov);
            if (!p) continue;
            if (!ringStarted) {
              ctx.moveTo(p.x, p.y);
              ringStarted = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          }
          ctx.stroke();

          // Orbiting satellite node on the ring
          const satAng = state.time * (ring.tiltX > 0 ? 1.1 : -0.85);
          const sx = Math.cos(satAng) * ring.radius * explodedScale;
          const sy = Math.sin(satAng) * ring.radius * explodedScale;
          const [smx, smy, smz] = rotatePoint(sx, sy, 0, ring.tiltX, ring.tiltY, coreRz * 0.5);
          const [srx, sry, srz] = rotatePoint(
            smx + centerWorldX,
            smy + centerWorldY,
            smz + centerWorldZ,
            camPitch,
            camYaw,
            camRoll
          );
          const satProj = projectPoint(srx, sry, srz, cx, cy, fov);
          if (satProj) {
            ctx.fillStyle = `rgba(${ring.color}, ${(0.85 * sculptureStrength).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(satProj.x, satProj.y, 3.2 * satProj.scale, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: -10,
        pointerEvents: "none",
        display: "block",
      }}
    />
  );
}
