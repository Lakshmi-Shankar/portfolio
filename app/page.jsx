"use client";

import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { useRef, useState } from "react";

/* ─────────────────────────────────────────── DATA ─── */
const projects = [
  {
    title: "FLEXY",
    tag: "Full-Stack Platform",
    year: "2024",
    desc: "Real-time notification expert-client platform with Socket.IO, MERN.",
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
  Frontend: "#c8f5a0", Backend: "#ffd6a5", Database: "#a5d8ff",
  Design: "#ffc9de", DevOps: "#d0bfff", AI: "#ffe066", Tools: "#ffffff",
};
const catColorsLight = {
  Frontend: "#0284c7", Backend: "#0369a1", Database: "#0891b2",
  Design: "#0c4a6e", DevOps: "#075985", AI: "#1e40af", Tools: "#1e3a5f",
};

/* ─── Build theme tokens ─── */
function makeTheme(isDark) {
  if (isDark) return {
    text: "#ffffff",
    textMuted: "rgba(255,255,255,0.35)",
    textFaint: "rgba(255,255,255,0.12)",
    border: "rgba(255,255,255,0.08)",
    borderHover: "rgba(255,255,255,0.28)",
    navBg: "rgba(10,10,10,0.7)",
    accent: "#c8f5a0",
    accentText: "#000000",
    badgeBg: "#c8f5a0",
    cardBg: "rgba(255,255,255,0.02)",
    statBg: "rgba(255,255,255,0.03)",
    bigText: "rgba(255,255,255,0.025)",
    pill: "rgba(255,255,255,0.03)",
    stripBg: "rgba(255,255,255,0.01)",
    marqueeColor: "rgba(255,255,255,0.22)",
  };
  return {
    text: "#0c2340",
    textMuted: "rgba(12,35,64,0.5)",
    textFaint: "rgba(12,35,64,0.16)",
    border: "rgba(2,132,199,0.18)",
    borderHover: "rgba(2,132,199,0.5)",
    navBg: "rgba(224,242,254,0.72)",
    accent: "#0ea5e9",
    accentText: "#ffffff",
    badgeBg: "#38bdf8",
    cardBg: "rgba(255,255,255,0.5)",
    statBg: "rgba(255,255,255,0.55)",
    bigText: "rgba(14,165,233,0.05)",
    pill: "rgba(14,165,233,0.05)",
    stripBg: "rgba(255,255,255,0.3)",
    marqueeColor: "rgba(2,132,199,0.4)",
  };
}

/* ─────────────── SKY / WATERFALL BACKGROUND ─── */
const SkyBackground = () => (
  <div style={{ position: "fixed", inset: 0, zIndex: -10, overflow: "hidden", pointerEvents: "none" }}>
    <div style={{
      position: "absolute", inset: 0,
      background: "linear-gradient(175deg, #7dd3fc 0%, #bae6fd 18%, #e0f2fe 40%, #f0f9ff 60%, #ecfeff 78%, #cffafe 90%, #a5f3fc 100%)",
    }} />
    {/* Soft clouds */}
    {[
      { w: 380, h: 100, l: "8%", t: "6%", op: 0.6, d: 0 },
      { w: 280, h: 75, l: "52%", t: "13%", op: 0.45, d: 3 },
      { w: 460, h: 110, l: "22%", t: "23%", op: 0.32, d: 6 },
      { w: 210, h: 60, l: "74%", t: "4%", op: 0.52, d: 2 },
      { w: 330, h: 85, l: "3%", t: "40%", op: 0.22, d: 4.5 },
    ].map((c, i) => (
      <motion.div key={i}
        style={{
          position: "absolute", left: c.l, top: c.t,
          width: c.w, height: c.h, borderRadius: 9999,
          background: "rgba(255,255,255,0.72)",
          filter: "blur(32px)", opacity: c.op,
        }}
        animate={{ x: [0, 28, 0], opacity: [c.op, c.op * 1.25, c.op] }}
        transition={{ duration: 18 + i * 4, repeat: Infinity, delay: c.d, ease: "easeInOut" }}
      />
    ))}
    {/* Waterfall streaks */}
    {[...Array(14)].map((_, i) => (
      <motion.div key={`wf-${i}`}
        style={{
          position: "absolute",
          left: `${4 + i * 7}%`,
          width: i % 3 === 0 ? 2.5 : 1.5,
          borderRadius: 4,
          background: "linear-gradient(180deg, transparent 0%, rgba(125,211,252,0.38) 40%, rgba(186,230,253,0.65) 70%, transparent 100%)",
        }}
        animate={{ height: ["0vh", "55vh", "0vh"], y: ["0vh", "90vh", "180vh"], opacity: [0, 0.65, 0] }}
        transition={{
          duration: 4.5 + (i % 4) * 1.2,
          repeat: Infinity,
          delay: i * 0.75 + (i % 3) * 0.4,
          ease: "easeIn",
        }}
      />
    ))}
    {/* Sun shimmer */}
    <motion.div
      style={{
        position: "absolute", right: "15%", top: "8%",
        width: 320, height: 320, borderRadius: 9999,
        background: "radial-gradient(circle, rgba(255,255,255,0.55) 0%, rgba(186,230,253,0.2) 50%, transparent 75%)",
        filter: "blur(20px)",
      }}
      animate={{ opacity: [0.6, 1, 0.6], scale: [1, 1.06, 1] }}
      transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
    />
    {/* Bottom mist */}
    <div style={{
      position: "absolute", bottom: 0, left: 0, right: 0, height: "30%",
      background: "linear-gradient(0deg, rgba(186,230,253,0.7) 0%, rgba(224,242,254,0.35) 55%, transparent 100%)",
    }} />
  </div>
);

/* ─────────────── DARK BACKGROUND ─── */
const DarkBackground = () => (
  <div style={{ position: "fixed", inset: 0, zIndex: -10, overflow: "hidden", pointerEvents: "none" }}>
    <div style={{ position: "absolute", inset: 0, background: "#0a0a0a" }} />
    <motion.div
      style={{
        position: "absolute", right: -200, top: "5%",
        width: 700, height: 700, borderRadius: 9999,
        background: "radial-gradient(circle, rgba(200,245,160,0.055) 0%, transparent 70%)",
        filter: "blur(40px)",
      }}
      animate={{ scale: [1, 1.08, 1] }}
      transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
    />
    <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.025 }}>
      <defs>
        <pattern id="g" width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#g)" />
    </svg>
  </div>
);

/* ─────────────── THEME TOGGLE ─── */
const ThemeToggle = ({ isDark, toggle, t }) => (
  <motion.button
    onClick={toggle}
    aria-label="Toggle theme"
    style={{
      position: "relative", width: 56, height: 28, borderRadius: 99,
      display: "flex", alignItems: "center", padding: "0 4px",
      background: isDark ? "rgba(255,255,255,0.08)" : "rgba(14,165,233,0.18)",
      border: `1px solid ${t.border}`,
      cursor: "pointer", outline: "none",
    }}
    whileTap={{ scale: 0.92 }}
  >
    <motion.div
      style={{
        width: 20, height: 20, borderRadius: 9999,
        background: t.accent,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 11,
      }}
      animate={{ x: isDark ? 0 : 26 }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
    >
      {isDark ? "🌙" : "☀️"}
    </motion.div>
  </motion.button>
);

/* ─────────────── MARQUEE ─── */
const Marquee = ({ t }) => {
  const items = ["React", "Next.js", "Node.js", "MongoDB", "Docker", "Figma", "REST APIs", "AI Integration", "Full-Stack", "MERN"];
  return (
    <div style={{ overflow: "hidden", whiteSpace: "nowrap", borderTop: `1px solid ${t.border}`, borderBottom: `1px solid ${t.border}`, padding: "12px 0" }}>
      <motion.div
        style={{ display: "inline-flex", gap: 48, fontSize: 12, letterSpacing: "0.22em", textTransform: "uppercase", fontFamily: "monospace", color: t.marqueeColor }}
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
      >
        {[...items, ...items].map((item, i) => (
          <span key={i}>{item} <span style={{ opacity: 0.3, margin: "0 16px" }}>◆</span></span>
        ))}
      </motion.div>
    </div>
  );
};

/* ─────────────── SECTION LABEL ─── */
const SectionLabel = ({ children, index, t }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
    <span style={{ fontFamily: "monospace", fontSize: 11, color: t.textMuted }}>{String(index).padStart(2, "0")}</span>
    <span style={{ flex: 1, height: 1, background: t.border }} />
    <span style={{ fontFamily: "monospace", fontSize: 11, letterSpacing: "0.28em", textTransform: "uppercase", color: t.textMuted }}>{children}</span>
  </div>
);

/* ═══════════════════════════════════ PAGE ═══ */
export default function Page() {
  const [isDark, setIsDark] = useState(true);
  const t = makeTheme(isDark);

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  return (
    <div style={{ color: t.text, overflowX: "hidden" }}>
      {isDark ? <DarkBackground /> : <SkyBackground />}

      {/* ═══ NAVBAR ═══ */}
      <motion.header
        initial={{ y: -70, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "18px 48px",
          backdropFilter: "blur(18px)",
          background: t.navBg,
          borderBottom: `1px solid ${t.border}`,
        }}
      >
        <a href="#home" style={{ fontWeight: 900, fontSize: 13, letterSpacing: "0.2em", textTransform: "uppercase", color: t.text, textDecoration: "none" }}>LS</a>

        <nav style={{ display: "flex", gap: 36 }}>
          {["Projects", "Skills", "Contact"].map((item) => (
            <motion.a
              key={item}
              href={`#${item.toLowerCase()}`}
              style={{ fontSize: 11, letterSpacing: "0.22em", textTransform: "uppercase", color: t.textMuted, textDecoration: "none", position: "relative" }}
              whileHover={{ color: t.text }}
            >
              {item}
              <motion.span
                style={{ position: "absolute", bottom: -2, left: 0, height: 1, background: t.accent }}
                initial={{ width: 0 }}
                whileHover={{ width: "100%" }}
                transition={{ duration: 0.3 }}
              />
            </motion.a>
          ))}
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <ThemeToggle isDark={isDark} toggle={() => setIsDark(d => !d)} t={t} />
          <motion.a
            href="#contact"
            style={{
              fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase",
              fontWeight: 700, padding: "9px 20px", borderRadius: 99,
              background: t.accent, color: t.accentText, textDecoration: "none",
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
        style={{
          minHeight: "100vh",
          display: "flex", flexDirection: "column", justifyContent: "flex-end",
          padding: "0 48px 96px",
          position: "relative", overflow: "hidden",
        }}
      >
        {/* Vertical line accent */}
        <motion.div
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: "absolute", left: "55%", top: 0, bottom: 0, width: 1,
            background: isDark ? "rgba(255,255,255,0.04)" : "rgba(2,132,199,0.12)",
            transformOrigin: "top",
          }}
        />

        {/* Ambient glow */}
        <motion.div
          style={{
            position: "absolute", right: -180, top: "20%",
            width: 560, height: 560, borderRadius: 9999, pointerEvents: "none",
            background: isDark
              ? "radial-gradient(circle, rgba(200,245,160,0.06) 0%, transparent 70%)"
              : "radial-gradient(circle, rgba(14,165,233,0.1) 0%, transparent 70%)",
            filter: "blur(30px)",
          }}
          animate={{ scale: [1, 1.07, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />

        <motion.div style={{ y: heroY, opacity: heroOpacity }}>
          {/* Status pill */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32 }}
          >
            <motion.span
              style={{ width: 8, height: 8, borderRadius: 99, background: t.accent, display: "inline-block" }}
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span style={{ fontFamily: "monospace", fontSize: 11, color: t.textMuted, letterSpacing: "0.24em", textTransform: "uppercase" }}>
              Available for Internships & Collabs
            </span>
          </motion.div>

          {/* Name line 1 */}
          <div style={{ overflow: "hidden" }}>
            <motion.h1
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
              style={{
                fontSize: "clamp(3rem,11vw,9.5rem)",
                fontWeight: 900, lineHeight: 0.88,
                letterSpacing: "-0.02em", textTransform: "uppercase",
                color: t.text, margin: 0,
              }}
            >
              Lakshmi
            </motion.h1>
          </div>

          {/* Name line 2 + badge */}
          <div style={{ overflow: "hidden", display: "flex", alignItems: "flex-end", gap: 18, flexWrap: "wrap" }}>
            <motion.h1
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
              style={{
                fontSize: "clamp(3rem,11vw,9.5rem)",
                fontWeight: 900, lineHeight: 0.88,
                letterSpacing: "-0.02em", textTransform: "uppercase",
                color: t.textFaint, margin: 0,
              }}
            >
              Shankar
            </motion.h1>
            <motion.div
              initial={{ opacity: 0, rotate: -8, scale: 0.8 }}
              animate={{ opacity: 1, rotate: -4, scale: 1 }}
              transition={{ delay: 1.1, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
              style={{
                marginBottom: 14, padding: "6px 16px", borderRadius: 5,
                background: t.badgeBg, color: t.accentText,
                fontWeight: 800, fontSize: 13, letterSpacing: "0.02em",
                boxShadow: isDark ? "3px 4px 0 rgba(0,0,0,0.5)" : "3px 4px 0 rgba(14,165,233,0.25)",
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
            style={{ marginTop: 28, maxWidth: 360, color: t.textMuted, fontSize: 14, lineHeight: 1.75, letterSpacing: "0.02em" }}
          >
            I engineer digital experiences that are fast, intentional, and alive.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.8 }}
            style={{ marginTop: 36, display: "flex", gap: 20, alignItems: "center" }}
          >
            <motion.a
              href="#projects"
              style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                background: t.text, color: isDark ? "#000" : "#fff",
                padding: "14px 30px", borderRadius: 99,
                fontWeight: 700, fontSize: 13, letterSpacing: "0.05em", textDecoration: "none",
              }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
            >
              View Work ↗
            </motion.a>
            <motion.a
              href="https://github.com/Lakshmi-Shankar"
              target="_blank"
              style={{ color: t.textMuted, fontSize: 13, letterSpacing: "0.05em", textDecoration: "none" }}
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
          style={{ position: "absolute", bottom: 40, right: 48, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}
        >
          <span style={{ fontFamily: "monospace", fontSize: 9, color: t.textMuted, letterSpacing: "0.25em", textTransform: "uppercase", writingMode: "vertical-rl" }}>Scroll</span>
          <motion.div
            style={{ width: 1, height: 48, background: `linear-gradient(180deg, ${t.accent}, transparent)` }}
            animate={{ scaleY: [0, 1, 0], transformOrigin: "top" }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
      </section>

      {/* ═══ MARQUEE ═══ */}
      <Marquee t={t} />

      {/* ═══ PROJECTS ═══ */}
      <section id="projects" style={{ padding: "7rem 48px" }}>
        <SectionLabel index={1} t={t}>Selected Work</SectionLabel>
        <motion.h2
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{ fontSize: "clamp(2rem,6vw,5rem)", fontWeight: 900, textTransform: "uppercase", lineHeight: 1.05, marginBottom: "4.5rem", color: t.text }}
        >
          Projects I'm<br /><span style={{ color: t.textFaint }}>Proud Of</span>
        </motion.h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {projects.map((p, i) => <ProjectRow key={i} project={p} index={i} isDark={isDark} t={t} />)}
        </div>
      </section>

      {/* ═══ ABOUT ═══ */}
      <AboutStrip isDark={isDark} t={t} />

      {/* ═══ SKILLS ═══ */}
      <section id="skills" style={{ padding: "7rem 48px" }}>
        <SectionLabel index={2} t={t}>Capabilities</SectionLabel>
        <motion.h2
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{ fontSize: "clamp(2rem,6vw,5rem)", fontWeight: 900, textTransform: "uppercase", lineHeight: 1.05, marginBottom: "3.5rem", color: t.text }}
        >
          Tech<br /><span style={{ color: t.textFaint }}>Arsenal</span>
        </motion.h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {skills.map((s, i) => <SkillPill key={s.name} skill={s} index={i} isDark={isDark} t={t} />)}
        </div>
      </section>

      {/* ═══ CONTACT ═══ */}
      <section id="contact" style={{ padding: "7rem 48px" }}>
        <SectionLabel index={3} t={t}>Get in Touch</SectionLabel>
        <ContactSection isDark={isDark} t={t} />
      </section>

      {/* Footer */}
      <footer style={{ padding: "1.8rem 48px", borderTop: `1px solid ${t.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: "monospace", fontSize: 11, color: t.textMuted }}>© 2024 Lakshmi Shankar</span>
        <span style={{ fontFamily: "monospace", fontSize: 11, color: t.textMuted }}>Built with Next.js</span>
      </footer>
    </div>
  );
}

/* ═══ PROJECT ROW ═══ */
const ProjectRow = ({ project, index, isDark, t }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const [hovered, setHovered] = useState(false);
  const accent = isDark ? project.accentDark : project.accentLight;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 48 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.75, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{
        position: "relative", overflow: "hidden",
        border: `1px solid ${hovered ? accent + "50" : t.border}`,
        borderRadius: 20,
        background: hovered ? t.cardBg : "transparent",
        transition: "background 0.3s, border-color 0.3s",
      }}
    >
      <motion.div
        style={{ position: "absolute", inset: 0, background: accent, pointerEvents: "none" }}
        animate={{ opacity: hovered ? 0.055 : 0 }}
        transition={{ duration: 0.35 }}
      />
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", padding: "2rem 2.2rem", gap: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 24 }}>
          <span style={{ fontFamily: "monospace", fontSize: 11, color: t.textMuted, paddingTop: 4 }}>{String(index + 1).padStart(2, "0")}</span>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 7 }}>
              <motion.span
                style={{ display: "inline-block", width: 6, height: 6, borderRadius: 99, background: accent }}
                animate={{ scale: hovered ? 1.6 : 1 }}
              />
              <span style={{ fontFamily: "monospace", fontSize: 10, letterSpacing: "0.24em", textTransform: "uppercase", color: t.textMuted }}>{project.tag}</span>
              <span style={{ fontFamily: "monospace", fontSize: 10, color: t.textFaint }}>{project.year}</span>
            </div>
            <motion.h3
              animate={{ x: hovered ? 6 : 0 }}
              transition={{ duration: 0.3 }}
              style={{ fontSize: "clamp(1.4rem,3vw,2.8rem)", fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.01em", color: t.text, margin: 0 }}
            >
              {project.title}
            </motion.h3>
            <p style={{ color: t.textMuted, fontSize: 13, marginTop: 8, maxWidth: 420, lineHeight: 1.65 }}>{project.desc}</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12, flexShrink: 0 }}>
          <motion.a
            href={project.git} target="_blank"
            style={{
              border: `1px solid ${t.border}`, padding: "10px 20px", borderRadius: 99,
              fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase",
              color: t.textMuted, textDecoration: "none",
            }}
            whileHover={{ scale: 1.05, borderColor: t.borderHover, color: t.text }}
            whileTap={{ scale: 0.96 }}
          >
            Code ↗
          </motion.a>
          <motion.a
            href={project.live} target="_blank"
            style={{
              background: accent, color: isDark ? "#000" : "#fff",
              padding: "10px 20px", borderRadius: 99,
              fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase",
              fontWeight: 700, textDecoration: "none",
            }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.96 }}
          >
            Live ↗
          </motion.a>
        </div>
      </div>
    </motion.div>
  );
};

/* ═══ ABOUT STRIP ═══ */
const AboutStrip = ({ isDark, t }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);

  return (
    <div
      ref={ref}
      style={{
        padding: "6rem 0",
        borderTop: `1px solid ${t.border}`,
        borderBottom: `1px solid ${t.border}`,
        background: t.stripBg,
        overflow: "hidden",
      }}
    >
      <div style={{ padding: "0 48px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3rem", alignItems: "center" }}>
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <span style={{ fontFamily: "monospace", fontSize: 10, letterSpacing: "0.26em", textTransform: "uppercase", color: t.textMuted, display: "block", marginBottom: 16 }}>About</span>
          <h2 style={{ fontSize: "clamp(1.8rem,4vw,3.5rem)", fontWeight: 900, textTransform: "uppercase", lineHeight: 1.1, marginBottom: 20, color: t.text }}>
            I engineer<br /><span style={{ color: t.textFaint }}>not just code</span>
          </h2>
          <p style={{ color: t.textMuted, lineHeight: 1.78, fontSize: 13, maxWidth: 400 }}>
            A full-stack developer who obsesses over the intersection of engineering and design. I build systems that feel alive — fast, intentional, and crafted with purpose. Currently open to internships and ambitious collaborations.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}
        >
          {[
            { num: "2+", label: "Projects Shipped" },
            { num: "14+", label: "Technologies" },
            { num: "∞", label: "Curiosity" },
            { num: "01", label: "Goal: Get Hired" },
          ].map((stat, i) => (
            <motion.div
              key={i}
              style={{ border: `1px solid ${t.border}`, borderRadius: 16, padding: "1.4rem", background: t.statBg }}
              whileHover={{ borderColor: t.accent + "55", scale: 1.03 }}
              transition={{ duration: 0.3 }}
            >
              <div style={{ fontSize: "2.4rem", fontWeight: 900, color: t.text, marginBottom: 5 }}>{stat.num}</div>
              <div style={{ fontFamily: "monospace", fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: t.textMuted }}>{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Parallax text */}
      <div style={{ marginTop: 60, overflow: "hidden" }}>
        <motion.div style={{
          x,
          whiteSpace: "nowrap", fontSize: 110, fontWeight: 900,
          color: t.bigText, lineHeight: 1, textTransform: "uppercase", userSelect: "none",
        }}>
          MERN · Next.js · Docker · Figma · REST · Socket.IO · AI ·&nbsp;
        </motion.div>
      </div>
    </div>
  );
};

/* ═══ SKILL PILL ═══ */
const SkillPill = ({ skill, index, isDark, t }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [hovered, setHovered] = useState(false);
  const color = isDark ? (catColorsDark[skill.cat] || "#fff") : (catColorsLight[skill.cat] || "#0c2340");

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.82, y: 14 }}
      animate={isInView ? { opacity: 1, scale: 1, y: 0 } : {}}
      transition={{ delay: index * 0.035, duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ y: -4 }}
      style={{
        border: `1px solid ${hovered ? color + "65" : t.border}`,
        borderRadius: 99, padding: "10px 20px",
        background: hovered ? color + "14" : t.pill,
        cursor: "default",
        transition: "border-color 0.2s, background 0.2s",
      }}
    >
      <span style={{
        fontFamily: "monospace", fontSize: 11,
        letterSpacing: "0.2em", textTransform: "uppercase",
        color: hovered ? color : t.textMuted,
        transition: "color 0.2s",
      }}>
        {skill.name}
      </span>
    </motion.div>
  );
};

/* ═══ CONTACT ═══ */
const ContactSection = ({ isDark, t }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <div ref={ref} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3rem", alignItems: "flex-start" }}>
      <motion.div
        initial={{ opacity: 0, y: 56 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <h2 style={{ fontSize: "clamp(2rem,6vw,5.5rem)", fontWeight: 900, textTransform: "uppercase", lineHeight: 1.0, color: t.text, margin: 0 }}>
          Let's Build<br />
          <span style={{ color: t.textFaint }}>Something</span><br />
          Great.
        </h2>
        <p style={{ marginTop: 20, color: t.textMuted, fontSize: 13, lineHeight: 1.75, maxWidth: 340 }}>
          Open to internships, freelance projects, and ambitious ideas that push boundaries.
        </p>
        <motion.a
          href="mailto:lakshmi7708671565@gmail.com"
          initial={{ opacity: 0, y: 14 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.3, duration: 0.7 }}
          style={{
            marginTop: 32, display: "inline-flex", alignItems: "center", gap: 10,
            background: t.accent, color: t.accentText,
            fontWeight: 800, fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase",
            padding: "16px 32px", borderRadius: 99, textDecoration: "none",
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
        >
          Send a Mail ↗
        </motion.a>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 56 }}
        animate={isInView ? { opacity: 1, x: 0 } : {}}
        transition={{ delay: 0.2, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{ marginTop: "3.5rem", display: "flex", flexDirection: "column", gap: 12 }}
      >
        {[
          { label: "Email", value: "lakshmi7708671565@gmail.com", href: "mailto:lakshmi7708671565@gmail.com" },
          { label: "GitHub", value: "github.com/Lakshmi-Shankar", href: "https://github.com/Lakshmi-Shankar" },
          { label: "LinkedIn", value: "linkedin.com/in/lakshmi-shankar", href: "https://www.linkedin.com/in/lakshmi-shankar-013296361/" },
        ].map((item, i) => (
          <motion.a
            key={i}
            href={item.href}
            target={item.href.startsWith("http") ? "_blank" : undefined}
            initial={{ opacity: 0, y: 14 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.3 + i * 0.1, duration: 0.6 }}
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              border: `1px solid ${t.border}`, borderRadius: 16,
              padding: "1.1rem 1.4rem", textDecoration: "none", background: t.cardBg,
              transition: "border-color 0.2s",
            }}
            whileHover={{ x: 4, borderColor: t.borderHover }}
          >
            <div>
              <div style={{ fontFamily: "monospace", fontSize: 10, letterSpacing: "0.24em", textTransform: "uppercase", color: t.textMuted, marginBottom: 5 }}>{item.label}</div>
              <div style={{ fontSize: 13, color: t.textMuted }}>{item.value}</div>
            </div>
            <motion.span style={{ color: t.textMuted, fontSize: 18 }} whileHover={{ rotate: 45 }}>↗</motion.span>
          </motion.a>
        ))}
      </motion.div>
    </div>
  );
};