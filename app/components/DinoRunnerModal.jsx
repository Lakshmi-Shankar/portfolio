"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

const GROUND_Y = 186;
const DINO_X = 64;
const UNLOCK_SCORE = 300;

/* ─── Draw Classic Pixel-Art Inspired Dino ─── */
function drawDino(ctx, x, y, ducking, legFrame, dead, accent, textCol, eyeCutout) {
  ctx.save();
  ctx.fillStyle = accent;

  if (ducking && !dead) {
    // Low streamlined ducking pose (width 46, height 24)
    const top = y + 18;
    // Tail
    ctx.fillRect(x - 6, top + 4, 8, 6);
    // Body
    ctx.fillRect(x, top + 2, 26, 14);
    // Head stretched forward
    ctx.fillRect(x + 24, top, 20, 13);
    ctx.fillRect(x + 30, top + 12, 10, 3);
    // Eye
    ctx.fillStyle = eyeCutout;
    ctx.fillRect(x + 35, top + 3, 3, 3);
    // Animated legs
    ctx.fillStyle = accent;
    if (legFrame === 0) {
      ctx.fillRect(x + 6, top + 16, 4, 8);
      ctx.fillRect(x + 16, top + 16, 4, 5);
    } else {
      ctx.fillRect(x + 6, top + 16, 4, 5);
      ctx.fillRect(x + 16, top + 16, 4, 8);
    }
    ctx.restore();
    return;
  }

  // Standing / Running / Jumping pose (width ~34, height 42)
  // Head
  ctx.fillRect(x + 14, y, 20, 15);
  ctx.fillRect(x + 20, y + 14, 10, 3);
  // Eye
  ctx.fillStyle = eyeCutout;
  if (dead) {
    ctx.fillRect(x + 20, y + 3, 5, 5);
    ctx.fillStyle = textCol;
    ctx.fillRect(x + 22, y + 5, 2, 2);
  } else {
    ctx.fillRect(x + 20, y + 4, 3, 3);
  }

  ctx.fillStyle = accent;
  // Neck & Torso
  ctx.fillRect(x + 12, y + 13, 12, 11);
  ctx.fillRect(x + 5, y + 17, 17, 14);
  // Tiny T-Rex arm
  ctx.fillRect(x + 22, y + 20, 5, 3);
  ctx.fillRect(x + 25, y + 22, 2, 3);
  // Tail
  ctx.fillRect(x, y + 14, 6, 8);
  ctx.fillRect(x - 4, y + 11, 5, 6);

  // Legs
  if (legFrame === 0) {
    ctx.fillRect(x + 7, y + 31, 4, 11);
    ctx.fillRect(x + 16, y + 31, 4, 7);
  } else if (legFrame === 1) {
    ctx.fillRect(x + 7, y + 31, 4, 7);
    ctx.fillRect(x + 16, y + 31, 4, 11);
  } else {
    ctx.fillRect(x + 7, y + 31, 4, 10);
    ctx.fillRect(x + 16, y + 31, 4, 10);
  }

  ctx.restore();
}

/* ─── Draw Cactus Cluster ─── */
function drawCactus(ctx, obs, color) {
  ctx.save();
  ctx.fillStyle = color;
  const { x, y, w, h, variant } = obs;

  if (variant === 0) {
    // Single tall cactus
    ctx.fillRect(x + 6, y, 8, h);
    ctx.fillRect(x, y + 10, 5, 11);
    ctx.fillRect(x, y + 18, 8, 4);
    ctx.fillRect(x + 15, y + 7, 5, 12);
    ctx.fillRect(x + 12, y + 16, 8, 4);
  } else if (variant === 1) {
    // Double cactus
    ctx.fillRect(x + 4, y + 4, 7, h - 4);
    ctx.fillRect(x, y + 12, 4, 9);
    ctx.fillRect(x, y + 18, 6, 3);
    ctx.fillRect(x + 16, y, 8, h);
    ctx.fillRect(x + 24, y + 9, 4, 10);
    ctx.fillRect(x + 21, y + 16, 7, 3);
  } else {
    // Triple cluster
    const partW = Math.floor(w / 3);
    for (let i = 0; i < 3; i++) {
      const px = x + i * partW;
      const ph = i === 1 ? h : h - 8;
      const py = y + (h - ph);
      ctx.fillRect(px + 3, py, 6, ph);
      ctx.fillRect(px, py + 7, 3, 7);
      ctx.fillRect(px + 9, py + 5, 3, 7);
    }
  }
  ctx.restore();
}

/* ─── Draw Flying Pterodactyl / Drone ─── */
function drawPtero(ctx, obs, flap, color) {
  ctx.save();
  ctx.fillStyle = color;
  const { x, y } = obs;
  // Beak & head
  ctx.fillRect(x, y + 8, 12, 5);
  ctx.fillRect(x + 6, y + 5, 8, 6);
  // Body & tail
  ctx.fillRect(x + 12, y + 9, 16, 6);
  ctx.fillRect(x + 28, y + 11, 6, 3);
  // Flapping wing
  if (flap) {
    ctx.fillRect(x + 13, y, 10, 9);
    ctx.fillRect(x + 16, y - 4, 6, 5);
  } else {
    ctx.fillRect(x + 13, y + 15, 10, 9);
    ctx.fillRect(x + 16, y + 23, 6, 4);
  }
  ctx.restore();
}

export default function DinoRunnerModal({
  open,
  onClose,
  isDark,
  t,
  architectMode,
  onToggleArchitectMode,
  unlocked,
  onUnlock,
}) {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [status, setStatus] = useState("ready"); // ready | playing | gameover

  const stateRef = useRef({
    status: "ready",
    dinoY: GROUND_Y - 42,
    vy: 0,
    ducking: false,
    jumpsLeft: 1,
    speed: 6.2,
    distance: 0,
    score: 0,
    highScore: 0,
    obstacles: [],
    spawnTimer: 48,
    clouds: [
      { x: 140, y: 42, w: 48 },
      { x: 340, y: 66, w: 36 },
      { x: 520, y: 34, w: 54 },
    ],
    groundDots: Array.from({ length: 24 }, (_, i) => ({
      x: i * 28,
      y: GROUND_Y + 6 + (i % 3) * 5,
      w: 3 + (i % 4) * 3,
    })),
    particles: [],
    legTimer: 0,
    legFrame: 0,
    flashTimer: 0,
    unlockedNotified: false,
  });

  const propsRef = useRef({
    isDark,
    t,
    architectMode,
    unlocked,
    onUnlock,
  });

  useEffect(() => {
    propsRef.current = { isDark, t, architectMode, unlocked, onUnlock };
  }, [isDark, t, architectMode, unlocked, onUnlock]);

  // Load saved high score once into ref (synced to UI in animation frame)
  useEffect(() => {
    try {
      const saved = parseInt(localStorage.getItem("ls_dino_hi") || "0", 10);
      if (!Number.isNaN(saved) && saved > 0) {
        stateRef.current.highScore = saved;
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const resetAndStart = useCallback(() => {
    const s = stateRef.current;
    s.status = "playing";
    s.dinoY = GROUND_Y - 42;
    s.vy = 0;
    s.ducking = false;
    s.speed = 6.3;
    s.distance = 0;
    s.score = 0;
    s.obstacles = [];
    s.particles = [];
    s.spawnTimer = 42;
    s.flashTimer = 0;
    setScore(0);
    setStatus("playing");
  }, []);

  const triggerJump = useCallback(() => {
    const s = stateRef.current;
    if (s.status === "ready" || s.status === "gameover") {
      resetAndStart();
      s.vy = -12.6;
      return;
    }
    const grounded = s.dinoY >= GROUND_Y - 42 - 0.5;
    if (grounded) {
      s.vy = -12.6;
      s.ducking = false;
      for (let i = 0; i < 6; i++) {
        s.particles.push({
          x: DINO_X + 10 + Math.random() * 12,
          y: GROUND_Y - 2,
          vx: -1.5 - Math.random() * 2,
          vy: -Math.random() * 2.5,
          life: 1,
        });
      }
    }
  }, [resetAndStart]);

  const setDuck = useCallback((active) => {
    const s = stateRef.current;
    s.ducking = active;
    if (active && s.dinoY < GROUND_Y - 42) {
      // Fast drop when pressing down mid-air
      s.vy = Math.max(s.vy, 9);
    }
  }, []);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        triggerJump();
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        e.preventDefault();
        setDuck(true);
      } else if (e.code === "Escape") {
        onCloseRef.current?.();
      }
    };

    const onKeyUp = (e) => {
      if (e.code === "ArrowDown" || e.code === "KeyS") {
        setDuck(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [open, triggerJump, setDuck]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let syncedInitialHi = false;

    const loop = (now) => {
      const dt = Math.min((now - lastTime) / 16.6667, 2.5); // Normalized 60fps steps
      lastTime = now;

      const s = stateRef.current;
      if (!syncedInitialHi) {
        syncedInitialHi = true;
        if (s.highScore > 0) setHighScore(s.highScore);
      }
      const { isDark: dark, t: theme, architectMode: arch } = propsRef.current;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = 560;
      const h = 230;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      /* ─── Update Simulation ─── */
      if (s.status === "playing") {
        s.speed = Math.min(13.5, 6.3 + s.score * 0.0068);
        s.distance += s.speed * dt;
        const nextScore = Math.floor(s.distance / 7);

        if (nextScore !== s.score) {
          if (nextScore > 0 && nextScore % 100 === 0) {
            s.flashTimer = 18;
          }
          s.score = nextScore;
          setScore(nextScore);

          if (nextScore >= UNLOCK_SCORE && !propsRef.current.unlocked && !s.unlockedNotified) {
            s.unlockedNotified = true;
            propsRef.current.onUnlock?.();
          }

          if (nextScore > s.highScore) {
            s.highScore = nextScore;
            setHighScore(nextScore);
            try {
              localStorage.setItem("ls_dino_hi", String(nextScore));
            } catch {
              // Ignore storage access errors
            }
          }
        }

        if (s.flashTimer > 0) s.flashTimer -= dt;

        // Dino vertical physics
        s.vy += 0.68 * dt;
        s.dinoY += s.vy * dt;
        if (s.dinoY >= GROUND_Y - 42) {
          s.dinoY = GROUND_Y - 42;
          s.vy = 0;
        }

        // Running leg animation
        s.legTimer += dt * (s.speed * 0.14);
        if (s.legTimer >= 1) {
          s.legTimer = 0;
          s.legFrame = s.legFrame === 0 ? 1 : 0;
        }

        // Clouds & Ground scroll
        for (const c of s.clouds) {
          c.x -= s.speed * 0.18 * dt;
          if (c.x + c.w < 0) {
            c.x = w + 20 + Math.random() * 80;
            c.y = 26 + Math.random() * 64;
          }
        }
        for (const g of s.groundDots) {
          g.x -= s.speed * dt;
          if (g.x + g.w < 0) g.x += 24 * 28;
        }

        // Spawn obstacles
        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          const canSpawnPtero = s.score >= 120 && Math.random() < 0.28;
          if (canSpawnPtero) {
            // Two heights: low (jump over) or mid (duck under!)
            const highPtero = Math.random() < 0.55;
            s.obstacles.push({
              kind: "ptero",
              x: w + 20,
              y: highPtero ? GROUND_Y - 62 : GROUND_Y - 34,
              w: 34,
              h: 24,
            });
          } else {
            const variant = Math.floor(Math.random() * 3);
            const dims =
              variant === 0
                ? { w: 20, h: 36 }
                : variant === 1
                ? { w: 28, h: 38 }
                : { w: 36, h: 34 };
            s.obstacles.push({
              kind: "cactus",
              variant,
              x: w + 20,
              y: GROUND_Y - dims.h,
              w: dims.w,
              h: dims.h,
            });
          }
          const minGap = Math.max(36, 74 - s.speed * 2.4);
          s.spawnTimer = minGap + Math.random() * 44;
        }

        // Move obstacles & check collision
        const dinoBox = s.ducking
          ? { x: DINO_X + 4, y: s.dinoY + 20, w: 36, h: 20 }
          : { x: DINO_X + 6, y: s.dinoY + 4, w: 22, h: 34 };

        for (let i = s.obstacles.length - 1; i >= 0; i--) {
          const obs = s.obstacles[i];
          obs.x -= (obs.kind === "ptero" ? s.speed * 1.12 : s.speed) * dt;

          // Forgiving hitbox
          const pad = 4;
          const hit =
            dinoBox.x < obs.x + obs.w - pad &&
            dinoBox.x + dinoBox.w > obs.x + pad &&
            dinoBox.y < obs.y + obs.h - pad &&
            dinoBox.y + dinoBox.h > obs.y + pad;

          if (hit) {
            s.status = "gameover";
            setStatus("gameover");
            break;
          }

          if (obs.x + obs.w < -40) {
            s.obstacles.splice(i, 1);
          }
        }
      }

      // Dust particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= 0.06 * dt;
        if (p.life <= 0) s.particles.splice(i, 1);
      }

      /* ─── Render Frame ─── */
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const accent = arch ? "#ffd166" : theme.accent;
      const obsCol = dark ? "#ffd6a5" : "#0369a1";
      const mutedCol = dark ? "rgba(255,255,255,0.22)" : "rgba(12,35,64,0.22)";
      const eyeCutout = dark ? "#0b0e14" : "#f0f9ff";

      // Horizon clouds
      ctx.strokeStyle = mutedCol;
      ctx.lineWidth = 1;
      for (const c of s.clouds) {
        ctx.beginPath();
        ctx.roundRect(c.x, c.y, c.w, 12, 6);
        ctx.stroke();
      }

      // Ground line & scrolling dots
      ctx.strokeStyle = dark ? "rgba(255,255,255,0.24)" : "rgba(2,132,199,0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(w, GROUND_Y);
      ctx.stroke();

      ctx.fillStyle = mutedCol;
      for (const g of s.groundDots) {
        ctx.fillRect(g.x, g.y, g.w, 1.8);
      }

      // Dust particles
      for (const p of s.particles) {
        ctx.fillStyle = accent;
        ctx.globalAlpha = Math.max(0, p.life * 0.6);
        ctx.fillRect(p.x, p.y, 3, 3);
      }
      ctx.globalAlpha = 1;

      // Obstacles
      const flap = Math.floor(now / 150) % 2 === 0;
      for (const obs of s.obstacles) {
        if (obs.kind === "ptero") {
          drawPtero(ctx, obs, flap, obsCol);
        } else {
          drawCactus(ctx, obs, obsCol);
        }
      }

      // Dino
      const inAir = s.dinoY < GROUND_Y - 42 - 1;
      drawDino(
        ctx,
        DINO_X,
        s.dinoY,
        s.ducking,
        inAir ? 2 : s.legFrame,
        s.status === "gameover",
        accent,
        theme.text,
        eyeCutout
      );

      // Milestone flash text
      if (s.flashTimer > 0) {
        ctx.fillStyle = "#ffd166";
        ctx.font = "700 11px ui-monospace, SFMono-Regular, monospace";
        ctx.textAlign = "right";
        ctx.fillText("★ LEVEL UP", w - 16, 28);
      }

      // Ready / Game Over overlay prompt inside canvas
      if (s.status === "ready") {
        ctx.fillStyle = theme.textMuted;
        ctx.font = "600 12px ui-monospace, SFMono-Regular, monospace";
        ctx.textAlign = "center";
        ctx.fillText("PRESS SPACE / ↑ OR TAP TO JUMP", w / 2, 92);
      } else if (s.status === "gameover") {
        ctx.fillStyle = dark ? "rgba(8,10,14,0.65)" : "rgba(240,249,255,0.7)";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = theme.text;
        ctx.font = "900 20px ui-monospace, SFMono-Regular, monospace";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", w / 2, 98);
        ctx.fillStyle = accent;
        ctx.font = "600 11px ui-monospace, SFMono-Regular, monospace";
        ctx.fillText("PRESS SPACE OR TAP TO RETRY", w / 2, 122);
      }

      ctx.restore();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: isDark ? "rgba(4, 6, 10, 0.78)" : "rgba(12, 35, 64, 0.45)",
            backdropFilter: "blur(14px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 18,
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 620,
              borderRadius: 22,
              border: `1px solid ${architectMode ? "#ffd16680" : t.borderHover}`,
              background: isDark ? "rgba(11, 14, 20, 0.95)" : "rgba(240, 249, 255, 0.96)",
              color: t.text,
              padding: "22px 24px",
              boxShadow: isDark
                ? "0 28px 90px rgba(0,0,0,0.65)"
                : "0 28px 90px rgba(2,132,199,0.22)",
            }}
          >
            {/* Header & Scoreboard */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: 10,
                    letterSpacing: "0.24em",
                    textTransform: "uppercase",
                    color: architectMode ? "#ffd166" : t.accent,
                  }}
                >
                  EASTER EGG // ARCADE RUNNER
                </div>
                <div style={{ fontSize: 18, fontWeight: 900, marginTop: 2 }}>
                  CYBER DINO
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: 13,
                    letterSpacing: "0.12em",
                    color: t.textMuted,
                  }}
                >
                  HI{" "}
                  <span style={{ color: t.text, fontWeight: 700 }}>
                    {String(highScore).padStart(5, "0")}
                  </span>
                  <span style={{ margin: "0 10px", opacity: 0.3 }}>|</span>
                  <span style={{ color: t.accent, fontWeight: 800 }}>
                    {String(score).padStart(5, "0")}
                  </span>
                </div>

                <button
                  onClick={onClose}
                  aria-label="Close game"
                  style={{
                    border: `1px solid ${t.border}`,
                    background: "transparent",
                    color: t.textMuted,
                    borderRadius: 99,
                    width: 32,
                    height: 32,
                    cursor: "pointer",
                    fontFamily: "monospace",
                    fontSize: 13,
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Game Canvas */}
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                e.preventDefault();
                triggerJump();
              }}
              style={{
                width: "100%",
                height: "auto",
                aspectRatio: "560 / 230",
                borderRadius: 14,
                display: "block",
                cursor: "pointer",
                touchAction: "manipulation",
                background: isDark ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.6)",
                border: `1px solid ${t.border}`,
              }}
            />

            {/* Controls + Architect Reward */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 14,
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div
                style={{
                  fontFamily: "monospace",
                  fontSize: 11,
                  color: t.textMuted,
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                }}
              >
                <span>[SPACE / ↑] Jump</span>
                <span>[↓] Duck</span>
                <button
                  type="button"
                  className="sm:hidden"
                  onPointerDown={() => setDuck(true)}
                  onPointerUp={() => setDuck(false)}
                  onPointerLeave={() => setDuck(false)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 8,
                    border: `1px solid ${t.border}`,
                    background: "transparent",
                    color: t.text,
                    fontSize: 10,
                  }}
                >
                  Hold Duck
                </button>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {unlocked ? (
                  <button
                    onClick={onToggleArchitectMode}
                    style={{
                      padding: "7px 14px",
                      borderRadius: 99,
                      border: "none",
                      background: architectMode ? "#ffd166" : t.accent,
                      color: "#000",
                      fontFamily: "monospace",
                      fontWeight: 800,
                      fontSize: 10,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                    }}
                  >
                    {architectMode ? "Gold 3D Mode: ON ✦" : "Enable Gold 3D Mode"}
                  </button>
                ) : (
                  <span
                    style={{
                      fontFamily: "monospace",
                      fontSize: 10,
                      letterSpacing: "0.12em",
                      color: t.textMuted,
                    }}
                  >
                    Score {UNLOCK_SCORE}+ to unlock Gold 3D Mode
                  </span>
                )}

                {status === "gameover" && (
                  <button
                    onClick={resetAndStart}
                    style={{
                      padding: "7px 14px",
                      borderRadius: 99,
                      border: `1px solid ${t.accent}`,
                      background: `${t.accent}20`,
                      color: t.text,
                      fontFamily: "monospace",
                      fontWeight: 700,
                      fontSize: 10,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                    }}
                  >
                    Restart ↻
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
