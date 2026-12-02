"use client";

import { motion, useScroll, useTransform, useInView } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Canvas3DScene from "./components/Canvas3DScene";
import SkillSphere3D from "./components/SkillSphere3D";
import SvgConstructionIntro from "./components/SvgConstructionIntro";
import DinoRunnerModal from "./components/DinoRunnerModal";
import {
  ScrollReveal3D,
  TiltCard3D,
  VelocityMarquee3D,
  ScrollDepthHUD,
} from "./components/Scroll3DEffects";

/* ─────────────────────────────────────────── DATA ─── */
const projects = [
  {
    title: "FLEXY",
    tag: "Full-Stack Platform",
    year: "2024",
    desc: "Real-time notification expert-client platform with Socket.IO, MERN.",
    image: "/projects/flexy.png",
    accentDark: "#c8f5a0",
    accentLight: "#0ea5e9",
    live: "https://flexy-life.netlify.app/",
    git: "https://github.com/kalviumcommunity/S75_SLakshmi_Shankar_Flexy.git",
  },
  {
    title: "Skill Gap Matcher AI",
    tag: "AI / Career Tech",
    year: "2024",
    desc: "Helps users discover career opportunities using AI-powered matching.",
    image: "/projects/skillgapmatcherai.png",
    accentDark: "#ffd6a5",
    accentLight: "#38bdf8",
    live: "https://skillgapmatcherai.netlify.app",
    git: "https://github.com/Lakshmi-Shankar/Skill-Gap-Matcher-AI.git",
  },
];

const skills = [
  { name: "React", cat: "Frontend" },
  { name: "Next.js", cat: "Frontend" },
  { name: "Tailwind CSS", cat: "Frontend" },
  { name: "Node.js", cat: "Backend" },
  { name: "Express.js", cat: "Backend" },
  { name: "MongoDB", cat: "Database" },
  { name: "SQL", cat: "Database" },
  { name: "Figma", cat: "Design" },
  { name: "Docker", cat: "DevOps" },
  { name: "Git", cat: "DevOps" },
  { name: "Linux", cat: "DevOps" },
  { name: "REST APIs", cat: "Backend" },
  { name: "AI Integration", cat: "AI" },
  { name: "Postman", cat: "Tools" },
];

const catColorsDark = {
  Frontend: "#c8f5a0",
  Backend: "#ffd6a5",
  Database: "#a5d8ff",
  Design: "#ffc9de",
  DevOps: "#d0bfff",
  AI: "#ffe066",
  Tools: "#ffffff",
};
const catColorsLight = {
  Frontend: "#0284c7",
  Backend: "#0369a1",
  Database: "#0891b2",
  Design: "#0c4a6e",
  DevOps: "#075985",
  AI: "#1e40af",
  Tools: "#1e3a5f",
};

/* ─── Build theme tokens ─── */
function makeTheme(isDark) {
  if (isDark) {
    return {
      text: "#ffffff",
      textMuted: "rgba(255,255,255,0.48)",
      textFaint: "rgba(255,255,255,0.16)",
      border: "rgba(255,255,255,0.09)",
      borderHover: "rgba(255,255,255,0.3)",
      navBg: "rgba(8,10,13,0.68)",
      accent: "#c8f5a0",
      accentText: "#000000",
      badgeBg: "#c8f5a0",
      cardBg: "rgba(255,255,255,0.03)",
      statBg: "rgba(255,255,255,0.035)",
      bigText: "rgba(255,255,255,0.035)",
      pill: "rgba(255,255,255,0.035)",
      stripBg: "rgba(255,255,255,0.015)",
      marqueeColor: "rgba(255,255,255,0.28)",
    };
  }
  return {
    text: "#0c2340",
    textMuted: "rgba(12,35,64,0.62)",
    textFaint: "rgba(12,35,64,0.2)",
    border: "rgba(2,132,199,0.2)",
    borderHover: "rgba(2,132,199,0.55)",
    navBg: "rgba(224,242,254,0.68)",
    accent: "#0ea5e9",
    accentText: "#ffffff",
    badgeBg: "#38bdf8",
    cardBg: "rgba(255,255,255,0.52)",
    statBg: "rgba(255,255,255,0.58)",
    bigText: "rgba(14,165,233,0.07)",
    pill: "rgba(14,165,233,0.07)",
    stripBg: "rgba(255,255,255,0.28)",
    marqueeColor: "rgba(2,132,199,0.52)",
  };
}

/* ─────────────── THEME TOGGLE ─── */
const ThemeToggle = ({ isDark, toggle, t }) => (
  <motion.button
    onClick={toggle}
    aria-label="Toggle theme"
    style={{
      position: "relative",
      width: 56,
      height: 28,
      borderRadius: 99,
      display: "flex",
      alignItems: "center",
      padding: "0 4px",
      background: isDark ? "rgba(255,255,255,0.08)" : "rgba(14,165,233,0.18)",
      border: `1px solid ${t.border}`,
      cursor: "pointer",
      outline: "none",
    }}
    whileTap={{ scale: 0.92 }}
  >
    <motion.div
      style={{
        width: 20,
        height: 20,
        borderRadius: 9999,
        background: t.accent,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 11,
      }}
      animate={{ x: isDark ? 0 : 26 }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
    >
      {isDark ? "🌙" : "☀️"}
    </motion.div>
  </motion.button>
);

/* ─────────────── SECTION LABEL ─── */
const SectionLabel = ({ children, index, t }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 16,
      marginBottom: 12,
    }}
  >
    <span style={{ fontFamily: "monospace", fontSize: 11, color: t.textMuted }}>
      {String(index).padStart(2, "0")}
    </span>
    <span style={{ flex: 1, height: 1, background: t.border }} />
    <span
      style={{
        fontFamily: "monospace",
        fontSize: 11,
        letterSpacing: "0.28em",
        textTransform: "uppercase",
        color: t.textMuted,
      }}
    >
      {children}
    </span>
  </div>
);

/* ═══════════════════════════════════ PAGE ═══ */
export default function Page() {
  const [isDark, setIsDark] = useState(true);
  const [activeSkill, setActiveSkill] = useState(null);
  const [introKey, setIntroKey] = useState(0);
  const [mysteryOpen, setMysteryOpen] = useState(false);
  const [mysterySolved, setMysterySolved] = useState(false);
  const [architectMode, setArchitectMode] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);
  const t = makeTheme(isDark);

  useEffect(() => {
    console.info(
      "%c[EASTER EGG] Cyber Dino Arcade hidden inside! Press Shift+M, triple-click LS, or click the footer Dino button.",
      "color: #c8f5a0; font-family: monospace; font-size: 11px;"
    );

    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.shiftKey && (e.key.toLowerCase() === "m" || e.key.toLowerCase() === "d")) {
        e.preventDefault();
        setMysteryOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleLogoClick = (e) => {
    const next = logoClicks + 1;
    if (next >= 3) {
      e.preventDefault();
      setLogoClicks(0);
      setMysteryOpen(true);
    } else {
      setLogoClicks(next);
    }
  };

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.88]);
  const heroRotateX = useTransform(scrollYProgress, [0, 1], [0, 16]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0]);
  const line1X = useTransform(scrollYProgress, [0, 1], ["0%", "-6%"]);
  const line2X = useTransform(scrollYProgress, [0, 1], ["0%", "7%"]);

  return (
    <div style={{ color: t.text, overflowX: "hidden", position: "relative" }}>
      {/* SVG Vector Blueprint Construction Intro */}
      <SvgConstructionIntro key={introKey} isDark={isDark} />

      {/* Interactive HTML5 3D Canvas Scene */}
      <Canvas3DScene isDark={isDark} architectMode={architectMode} />

      {/* Easter Egg Dino Runner Game Modal */}
      <DinoRunnerModal
        open={mysteryOpen}
        onClose={() => setMysteryOpen(false)}
        isDark={isDark}
        t={t}
        architectMode={architectMode}
        onToggleArchitectMode={() => setArchitectMode((a) => !a)}
        unlocked={mysterySolved}
        onUnlock={() => {
          setMysterySolved(true);
          setArchitectMode(true);
        }}
      />

      {/* Scroll Depth Telemetry & Progress Beam */}
      <ScrollDepthHUD t={t} />

      {/* ═══ NAVBAR ═══ */}
      <motion.header
        initial={{ y: -70, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="px-6 md:px-12 py-4"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backdropFilter: "blur(18px)",
          background: t.navBg,
          borderBottom: `1px solid ${t.border}`,
        }}
      >
        <a
          href="#home"
          onClick={handleLogoClick}
          title="LS"
          style={{
            fontWeight: 900,
            fontSize: 13,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: architectMode ? "#ffd166" : t.text,
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          LS
          {logoClicks > 0 && (
            <span
              style={{
                width: 5,
                height: 5,
                borderRadius: 99,
                background: t.accent,
                display: "inline-block",
              }}
            />
          )}
        </a>

        <nav className="hidden sm:flex" style={{ gap: 36 }}>
          {["Projects", "About", "Skills", "Contact"].map((item) => (
            <motion.a
              key={item}
              href={`#${item.toLowerCase()}`}
              style={{
                fontSize: 11,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: t.textMuted,
                textDecoration: "none",
                position: "relative",
              }}
              whileHover={{ color: t.text }}
            >
              {item}
              <motion.span
                style={{
                  position: "absolute",
                  bottom: -2,
                  left: 0,
                  height: 1,
                  background: t.accent,
                }}
                initial={{ width: 0 }}
                whileHover={{ width: "100%" }}
                transition={{ duration: 0.3 }}
              />
            </motion.a>
          ))}
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <ThemeToggle
            isDark={isDark}
            toggle={() => setIsDark((d) => !d)}
            t={t}
          />
          <motion.a
            href="#contact"
            style={{
              fontSize: 11,
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              fontWeight: 700,
              padding: "9px 20px",
              borderRadius: 99,
              background: t.accent,
              color: t.accentText,
              textDecoration: "none",
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
          >
            Hire Me
          </motion.a>
        </div>
      </motion.header>

      {/* ═══ HERO ═══ */}
      <section
        id="home"
        ref={heroRef}
        className="px-6 md:px-12 pb-24"
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          position: "relative",
          overflow: "hidden",
          perspective: 1200,
        }}
      >
        {/* Vertical line accent */}
        <motion.div
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: "absolute",
            left: "55%",
            top: 0,
            bottom: 0,
            width: 1,
            background: isDark
              ? "rgba(255,255,255,0.05)"
              : "rgba(2,132,199,0.14)",
            transformOrigin: "top",
          }}
        />

        <motion.div
          style={{
            y: heroY,
            scale: heroScale,
            rotateX: heroRotateX,
            opacity: heroOpacity,
            transformOrigin: "bottom center",
            transformStyle: "preserve-3d",
            willChange: "transform, opacity",
          }}
        >
          {/* Status pill */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 32,
            }}
          >
            <motion.span
              style={{
                width: 8,
                height: 8,
                borderRadius: 99,
                background: t.accent,
                display: "inline-block",
              }}
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span
              style={{
                fontFamily: "monospace",
                fontSize: 11,
                color: t.textMuted,
                letterSpacing: "0.24em",
                textTransform: "uppercase",
              }}
            >
              Available for Internships & Collabs
            </span>
          </motion.div>

          {/* Name line 1 */}
          <div style={{ overflow: "hidden" }}>
            <motion.h1
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{
                duration: 1.1,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.2,
              }}
              style={{
                x: line1X,
                fontSize: "clamp(3rem,11vw,9.5rem)",
                fontWeight: 900,
                lineHeight: 0.88,
                letterSpacing: "-0.02em",
                textTransform: "uppercase",
                color: t.text,
                margin: 0,
              }}
            >
              Lakshmi
            </motion.h1>
          </div>

          {/* Name line 2 + badge */}
          <div
            style={{
              overflow: "hidden",
              display: "flex",
              alignItems: "flex-end",
              gap: 18,
              flexWrap: "wrap",
            }}
          >
            <motion.h1
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{
                duration: 1.1,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.35,
              }}
              style={{
                x: line2X,
                fontSize: "clamp(3rem,11vw,9.5rem)",
                fontWeight: 900,
                lineHeight: 0.88,
                letterSpacing: "-0.02em",
                textTransform: "uppercase",
                color: t.textFaint,
                margin: 0,
              }}
            >
              Shankar
            </motion.h1>
            <motion.div
              initial={{ opacity: 0, rotate: -8, scale: 0.8 }}
              animate={{ opacity: 1, rotate: -4, scale: 1 }}
              transition={{
                delay: 1.1,
                duration: 0.6,
                ease: [0.34, 1.56, 0.64, 1],
              }}
              style={{
                marginBottom: 14,
                padding: "6px 16px",
                borderRadius: 5,
                background: t.badgeBg,
                color: t.accentText,
                fontWeight: 800,
                fontSize: 13,
                letterSpacing: "0.02em",
                boxShadow: isDark
                  ? "3px 4px 0 rgba(0,0,0,0.5)"
                  : "3px 4px 0 rgba(14,165,233,0.25)",
                flexShrink: 0,
              }}
            >
              Full-Stack Dev
            </motion.div>
          </div>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            style={{
              marginTop: 28,
              maxWidth: 380,
              color: t.textMuted,
              fontSize: 14,
              lineHeight: 1.75,
              letterSpacing: "0.02em",
            }}
          >
            I engineer digital experiences that are fast, intentional, and
            alive. Move, scroll, or click to warp the 3D space.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.8 }}
            style={{
              marginTop: 36,
              display: "flex",
              gap: 20,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <motion.a
              href="#projects"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: t.text,
                color: isDark ? "#000" : "#fff",
                padding: "14px 30px",
                borderRadius: 99,
                fontWeight: 700,
                fontSize: 13,
                letterSpacing: "0.05em",
                textDecoration: "none",
              }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
            >
              View Work ↗
            </motion.a>
            <motion.a
              href="https://github.com/Lakshmi-Shankar"
              target="_blank"
              style={{
                color: t.textMuted,
                fontSize: 13,
                letterSpacing: "0.05em",
                textDecoration: "none",
              }}
              whileHover={{ color: t.text }}
            >
              GitHub ↗
            </motion.a>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          style={{
            position: "absolute",
            bottom: 40,
            right: 48,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span
            style={{
              fontFamily: "monospace",
              fontSize: 9,
              color: t.textMuted,
              letterSpacing: "0.25em",
              textTransform: "uppercase",
              writingMode: "vertical-rl",
            }}
          >
            Scroll
          </span>
          <motion.div
            style={{
              width: 1,
              height: 48,
              background: `linear-gradient(180deg, ${t.accent}, transparent)`,
            }}
            animate={{ scaleY: [0, 1, 0], transformOrigin: "top" }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
      </section>

      {/* ═══ SCROLL-VELOCITY 3D MARQUEE ═══ */}
      <VelocityMarquee3D t={t} />

      {/* ═══ PROJECTS ═══ */}
      <section id="projects" className="px-6 md:px-12 py-28">
        <SectionLabel index={1} t={t}>
          Selected Work
        </SectionLabel>
        <ScrollReveal3D>
          <h2
            style={{
              fontSize: "clamp(2rem,6vw,5rem)",
              fontWeight: 900,
              textTransform: "uppercase",
              lineHeight: 1.05,
              marginBottom: "4.5rem",
              color: t.text,
            }}
          >
            Projects I&apos;m
            <br />
            <span style={{ color: t.textFaint }}>Proud Of</span>
          </h2>
        </ScrollReveal3D>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {projects.map((p, i) => (
            <ProjectRow key={p.title} project={p} index={i} isDark={isDark} t={t} />
          ))}
        </div>
      </section>

      {/* ═══ ABOUT ═══ */}
      <AboutStrip isDark={isDark} t={t} />

      {/* ═══ SKILLS + 3D CANVAS SPHERE ═══ */}
      <section id="skills" className="px-6 md:px-12 py-28">
        <SectionLabel index={3} t={t}>
          Capabilities
        </SectionLabel>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <ScrollReveal3D>
              <h2
                style={{
                  fontSize: "clamp(2rem,6vw,5rem)",
                  fontWeight: 900,
                  textTransform: "uppercase",
                  lineHeight: 1.05,
                  marginBottom: "2.5rem",
                  color: t.text,
                }}
              >
                Tech
                <br />
                <span style={{ color: t.textFaint }}>Arsenal</span>
              </h2>
            </ScrollReveal3D>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {skills.map((s, i) => (
                <SkillPill
                  key={s.name}
                  skill={s}
                  index={i}
                  isDark={isDark}
                  t={t}
                  isHighlighted={activeSkill === s.name}
                  onHoverChange={(isOver) =>
                    setActiveSkill(isOver ? s.name : null)
                  }
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <ScrollReveal3D delayOffset={1}>
              <SkillSphere3D
                skills={skills}
                isDark={isDark}
                catColorsDark={catColorsDark}
                catColorsLight={catColorsLight}
                activeSkill={activeSkill}
                onHoverSkill={setActiveSkill}
              />
            </ScrollReveal3D>
          </div>
        </div>
      </section>

      {/* ═══ CONTACT ═══ */}
      <section id="contact" className="px-6 md:px-12 py-28">
        <SectionLabel index={4} t={t}>
          Get in Touch
        </SectionLabel>
        <ContactSection isDark={isDark} t={t} />
      </section>

      {/* Footer */}
      <footer
        className="px-6 md:px-12 py-7"
        style={{
          borderTop: `1px solid ${t.border}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <span
          style={{ fontFamily: "monospace", fontSize: 11, color: t.textMuted }}
        >
          © 2024 Lakshmi Shankar
        </span>

        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <button
            onClick={() => setIntroKey((k) => k + 1)}
            style={{
              fontFamily: "monospace",
              fontSize: 10,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: t.textMuted,
              background: "transparent",
              border: `1px solid ${t.border}`,
              borderRadius: 99,
              padding: "5px 12px",
              cursor: "pointer",
            }}
          >
            Replay SVG Intro
          </button>

          <motion.button
            onClick={() => setMysteryOpen(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            title="Play Cyber Dino (Shift + D)"
            style={{
              fontFamily: "monospace",
              fontSize: 10,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: architectMode ? "#ffd166" : t.accent,
              background: architectMode ? "rgba(255, 209, 102, 0.1)" : `${t.accent}12`,
              border: `1px solid ${architectMode ? "#ffd16670" : t.border}`,
              borderRadius: 99,
              padding: "5px 12px",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <motion.span
              animate={{ opacity: [1, 0.25, 1] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            >
              ◆
            </motion.span>
            {mysterySolved ? "Cyber Dino ★" : "Play Dino ?"}
          </motion.button>

          <span
            style={{ fontFamily: "monospace", fontSize: 11, color: t.textMuted }}
          >
            Built with Next.js &amp; HTML5 3D Canvas API
          </span>
        </div>
      </footer>
    </div>
  );
}

/* ═══ PROJECT ROW ═══ */
const ProjectRow = ({ project, index, isDark, t }) => {
  const [hovered, setHovered] = useState(false);
  const accent = isDark ? project.accentDark : project.accentLight;

  return (
    <ScrollReveal3D delayOffset={index * 0.5}>
      <TiltCard3D
        accent={accent}
        maxTilt={6}
        onHoverChange={setHovered}
        style={{
          overflow: "hidden",
          border: `1px solid ${hovered ? accent + "65" : t.border}`,
          borderRadius: 20,
          background: hovered ? t.cardBg : t.stripBg,
          backdropFilter: "blur(12px)",
          transition: "background 0.3s, border-color 0.3s",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "2rem 2.2rem",
            gap: 24,
            transformStyle: "preserve-3d",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              flexWrap: "wrap",
              transform: hovered ? "translateZ(20px)" : "translateZ(0px)",
              transition: "transform 0.35s ease",
            }}
          >
            <span
              style={{
                fontFamily: "monospace",
                fontSize: 11,
                color: t.textMuted,
              }}
            >
              {String(index + 1).padStart(2, "0")}
            </span>

            {/* 3D popping project preview */}
            {project.image && (
              <div
                className="hidden sm:block"
                style={{
                  width: 112,
                  height: 68,
                  borderRadius: 12,
                  overflow: "hidden",
                  border: `1px solid ${hovered ? accent + "80" : t.border}`,
                  transform: hovered ? "translateZ(18px) scale(1.04)" : "translateZ(0)",
                  transition: "transform 0.35s ease, border-color 0.3s",
                  flexShrink: 0,
                }}
              >
                <Image
                  src={project.image}
                  alt={project.title}
                  width={112}
                  height={68}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </div>
            )}

            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 7,
                }}
              >
                <motion.span
                  style={{
                    display: "inline-block",
                    width: 6,
                    height: 6,
                    borderRadius: 99,
                    background: accent,
                  }}
                  animate={{ scale: hovered ? 1.6 : 1 }}
                />
                <span
                  style={{
                    fontFamily: "monospace",
                    fontSize: 10,
                    letterSpacing: "0.24em",
                    textTransform: "uppercase",
                    color: t.textMuted,
                  }}
                >
                  {project.tag}
                </span>
                <span
                  style={{
                    fontFamily: "monospace",
                    fontSize: 10,
                    color: t.textFaint,
                  }}
                >
                  {project.year}
                </span>
              </div>
              <motion.h3
                animate={{ x: hovered ? 6 : 0 }}
                transition={{ duration: 0.3 }}
                style={{
                  fontSize: "clamp(1.4rem,3vw,2.6rem)",
                  fontWeight: 900,
                  textTransform: "uppercase",
                  letterSpacing: "-0.01em",
                  color: t.text,
                  margin: 0,
                }}
              >
                {project.title}
              </motion.h3>
              <p
                style={{
                  color: t.textMuted,
                  fontSize: 13,
                  marginTop: 8,
                  maxWidth: 420,
                  lineHeight: 1.65,
                }}
              >
                {project.desc}
              </p>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: 12,
              flexShrink: 0,
              transform: hovered ? "translateZ(26px)" : "translateZ(0px)",
              transition: "transform 0.35s ease",
            }}
          >
            <motion.a
              href={project.git}
              target="_blank"
              style={{
                border: `1px solid ${t.border}`,
                padding: "10px 20px",
                borderRadius: 99,
                fontSize: 11,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: t.textMuted,
                textDecoration: "none",
              }}
              whileHover={{
                scale: 1.05,
                borderColor: t.borderHover,
                color: t.text,
              }}
              whileTap={{ scale: 0.96 }}
            >
              Code ↗
            </motion.a>
            <motion.a
              href={project.live}
              target="_blank"
              style={{
                background: accent,
                color: isDark ? "#000" : "#fff",
                padding: "10px 20px",
                borderRadius: 99,
                fontSize: 11,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                fontWeight: 700,
                textDecoration: "none",
              }}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.96 }}
            >
              Live ↗
            </motion.a>
          </div>
        </div>
      </TiltCard3D>
    </ScrollReveal3D>
  );
};

/* ═══ ABOUT STRIP ═══ */
const AboutStrip = ({ t }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const x = useTransform(scrollYProgress, [0, 1], ["-8%", "6%"]);
  const textRotateX = useTransform(scrollYProgress, [0, 0.5, 1], [24, 0, -24]);
  const textScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.92, 1.04, 0.92]);

  return (
    <section
      id="about"
      ref={ref}
      style={{
        padding: "6rem 0",
        borderTop: `1px solid ${t.border}`,
        borderBottom: `1px solid ${t.border}`,
        background: t.stripBg,
        backdropFilter: "blur(8px)",
        overflow: "hidden",
      }}
    >
      <div className="px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <ScrollReveal3D>
          <div>
            <SectionLabel index={2} t={t}>
              About
            </SectionLabel>
            <h2
              style={{
                fontSize: "clamp(1.8rem,4vw,3.5rem)",
                fontWeight: 900,
                textTransform: "uppercase",
                lineHeight: 1.1,
                marginBottom: 20,
                color: t.text,
              }}
            >
              I engineer
              <br />
              <span style={{ color: t.textFaint }}>not just code</span>
            </h2>
            <p
              style={{
                color: t.textMuted,
                lineHeight: 1.78,
                fontSize: 13,
                maxWidth: 420,
              }}
            >
              A full-stack developer who obsesses over the intersection of
              engineering and design. I build systems that feel alive — fast,
              intentional, and crafted with purpose. Currently open to
              internships and ambitious collaborations.
            </p>
          </div>
        </ScrollReveal3D>

        <ScrollReveal3D delayOffset={0.6}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 14,
            }}
          >
            {[
              { num: "2+", label: "Projects Shipped" },
              { num: "14+", label: "Technologies" },
              { num: "∞", label: "Curiosity" },
              { num: "01", label: "Goal: Get Hired" },
            ].map((stat, i) => (
              <TiltCard3D
                key={i}
                accent={t.accent}
                maxTilt={10}
                style={{
                  border: `1px solid ${t.border}`,
                  borderRadius: 16,
                  padding: "1.4rem",
                  background: t.statBg,
                  backdropFilter: "blur(10px)",
                }}
              >
                <div
                  style={{
                    fontSize: "2.4rem",
                    fontWeight: 900,
                    color: t.text,
                    marginBottom: 5,
                    transform: "translateZ(18px)",
                  }}
                >
                  {stat.num}
                </div>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: 10,
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    color: t.textMuted,
                  }}
                >
                  {stat.label}
                </div>
              </TiltCard3D>
            ))}
          </div>
        </ScrollReveal3D>
      </div>

      {/* 3D Perspective Parallax text */}
      <div style={{ marginTop: 60, overflow: "hidden", perspective: 700 }}>
        <motion.div
          style={{
            x,
            rotateX: textRotateX,
            scale: textScale,
            whiteSpace: "nowrap",
            fontSize: "clamp(3.2rem, 8vw, 6.8rem)",
            fontWeight: 900,
            color: t.bigText,
            lineHeight: 1,
            textTransform: "uppercase",
            userSelect: "none",
          }}
        >
          MERN · Next.js · Docker · Figma · REST · Socket.IO · AI ·&nbsp;
        </motion.div>
      </div>
    </section>
  );
};

/* ═══ SKILL PILL ═══ */
const SkillPill = ({
  skill,
  index,
  isDark,
  t,
  isHighlighted,
  onHoverChange,
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [hovered, setHovered] = useState(false);
  const active = hovered || isHighlighted;
  const color = isDark
    ? catColorsDark[skill.cat] || "#fff"
    : catColorsLight[skill.cat] || "#0c2340";

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.82, y: 14, rotateX: 25 }}
      animate={isInView ? { opacity: 1, scale: 1, y: 0, rotateX: 0 } : {}}
      transition={{
        delay: index * 0.035,
        duration: 0.45,
        ease: [0.34, 1.56, 0.64, 1],
      }}
      onHoverStart={() => {
        setHovered(true);
        onHoverChange?.(true);
      }}
      onHoverEnd={() => {
        setHovered(false);
        onHoverChange?.(false);
      }}
      whileHover={{ y: -5, scale: 1.05 }}
      style={{
        border: `1px solid ${active ? color + "80" : t.border}`,
        borderRadius: 99,
        padding: "10px 20px",
        background: active ? color + "18" : t.pill,
        boxShadow: active ? `0 8px 24px ${color}20` : "none",
        cursor: "default",
        transition: "border-color 0.2s, background 0.2s, box-shadow 0.2s",
      }}
    >
      <span
        style={{
          fontFamily: "monospace",
          fontSize: 11,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: active ? color : t.textMuted,
          transition: "color 0.2s",
        }}
      >
        {skill.name}
      </span>
    </motion.div>
  );
};

/* ═══ CONTACT ═══ */
const ContactSection = ({ t }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
      <ScrollReveal3D>
        <div>
          <h2
            style={{
              fontSize: "clamp(2rem,6vw,5.5rem)",
              fontWeight: 900,
              textTransform: "uppercase",
              lineHeight: 1.0,
              color: t.text,
              margin: 0,
            }}
          >
            Let&apos;s Build
            <br />
            <span style={{ color: t.textFaint }}>Something</span>
            <br />
            Great.
          </h2>
          <p
            style={{
              marginTop: 20,
              color: t.textMuted,
              fontSize: 13,
              lineHeight: 1.75,
              maxWidth: 340,
            }}
          >
            Open to internships, freelance projects, and ambitious ideas that
            push boundaries.
          </p>
          <motion.a
            href="mailto:lakshmi7708671565@gmail.com"
            style={{
              marginTop: 32,
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              background: t.accent,
              color: t.accentText,
              fontWeight: 800,
              fontSize: 12,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              padding: "16px 32px",
              borderRadius: 99,
              textDecoration: "none",
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
          >
            Send a Mail ↗
          </motion.a>
        </div>
      </ScrollReveal3D>

      <ScrollReveal3D delayOffset={0.6}>
        <div
          style={{
            marginTop: "1rem",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {[
            {
              label: "Email",
              value: "lakshmi7708671565@gmail.com",
              href: "mailto:lakshmi7708671565@gmail.com",
            },
            {
              label: "GitHub",
              value: "github.com/Lakshmi-Shankar",
              href: "https://github.com/Lakshmi-Shankar",
            },
            {
              label: "LinkedIn",
              value: "linkedin.com/in/lakshmi-shankar",
              href: "https://www.linkedin.com/in/lakshmi-shankar-013296361/",
            },
          ].map((item, i) => (
            <TiltCard3D
              key={i}
              accent={t.accent}
              maxTilt={6}
              style={{
                border: `1px solid ${t.border}`,
                borderRadius: 16,
                background: t.cardBg,
                backdropFilter: "blur(10px)",
              }}
            >
              <motion.a
                href={item.href}
                target={item.href.startsWith("http") ? "_blank" : undefined}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "1.1rem 1.4rem",
                  textDecoration: "none",
                }}
                whileHover={{ x: 4 }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontSize: 10,
                      letterSpacing: "0.24em",
                      textTransform: "uppercase",
                      color: t.textMuted,
                      marginBottom: 5,
                    }}
                  >
                    {item.label}
                  </div>
                  <div style={{ fontSize: 13, color: t.textMuted }}>
                    {item.value}
                  </div>
                </div>
                <motion.span
                  style={{ color: t.textMuted, fontSize: 18 }}
                  whileHover={{ rotate: 45 }}
                >
                  ↗
                </motion.span>
              </motion.a>
            </TiltCard3D>
          ))}
        </div>
      </ScrollReveal3D>
    </div>
  );
};
