import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  Sequence,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { loadFont } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

// ─── Fonts ────────────────────────────────────────────────────────────────────
const { fontFamily: SERIF } = loadFont("normal", { weights: ["400", "600"] });
const { fontFamily: SANS } = loadInter("normal", { weights: ["300", "400", "700"] });

// ─── Easings ─────────────────────────────────────────────────────────────────
const expo = Easing.bezier(0.16, 1, 0.3, 1);

// ─── Design Tokens ────────────────────────────────────────────────────────────
const CREAM = "#F4ECD7";
const AMBER = "#C8913A";
const DIM   = "rgba(244,236,215,0.52)";
const PAD   = 80;
const TRANS = 22;

// ─── Animation helper ────────────────────────────────────────────────────────
const up = (f: number, delay = 0, dur = 24, dist = 52): React.CSSProperties => {
  const t = Math.max(0, f - delay);
  return {
    opacity: interpolate(t, [0, dur * 0.65], [0, 1], { extrapolateRight: "clamp", extrapolateLeft: "clamp" }),
    transform: `translateY(${interpolate(t, [0, dur], [dist, 0], { extrapolateRight: "clamp", extrapolateLeft: "clamp", easing: expo })}px)`,
  };
};

// ─── Shared text styles ───────────────────────────────────────────────────────
const italic: React.CSSProperties = {
  margin: 0, fontFamily: SERIF, fontWeight: 600, fontStyle: "italic",
  fontSize: 96, lineHeight: 1.1, color: CREAM, letterSpacing: "-0.01em",
};
const bold: React.CSSProperties = {
  margin: 0, fontFamily: SANS, fontWeight: 700,
  fontSize: 86, lineHeight: 1.05, color: CREAM, letterSpacing: "-0.025em",
};
const light: React.CSSProperties = {
  margin: 0, fontFamily: SANS, fontWeight: 300,
  fontSize: 30, lineHeight: 1.65, color: DIM,
};
const label: React.CSSProperties = {
  margin: 0, fontFamily: SANS, fontWeight: 700, fontSize: 18,
  letterSpacing: "0.18em", textTransform: "uppercase" as const, color: AMBER,
};

// ─── Layout ───────────────────────────────────────────────────────────────────
const L: React.FC<{ children: React.ReactNode; center?: boolean }> = ({ children, center }) => (
  <AbsoluteFill style={{
    display: "flex", flexDirection: "column",
    justifyContent: "flex-end",
    alignItems: center ? "center" : "flex-start",
    padding: center ? `0 ${PAD}px ${PAD * 2.5}px` : `0 ${PAD}px ${PAD * 2}px`,
    gap: 14, boxSizing: "border-box",
    textAlign: center ? "center" : "left",
  }}>
    {children}
  </AbsoluteFill>
);

// ─── Amber draw line ──────────────────────────────────────────────────────────
const DrawLine: React.FC<{ frame: number; delay?: number; maxW?: number }> = ({ frame, delay = 0, maxW = 180 }) => {
  const w = interpolate(Math.max(0, frame - delay), [0, 28], [0, maxW], {
    extrapolateRight: "clamp", extrapolateLeft: "clamp", easing: expo,
  });
  return <div style={{ width: w, height: 1.5, background: AMBER, borderRadius: 1 }} />;
};

// ─── Strikethrough ────────────────────────────────────────────────────────────
const Strike: React.FC<{ frame: number; delay: number; maxW: number }> = ({ frame, delay, maxW }) => {
  const w = interpolate(Math.max(0, frame - delay), [0, 20], [0, maxW], {
    extrapolateRight: "clamp", extrapolateLeft: "clamp", easing: expo,
  });
  return <div style={{ position: "absolute", top: "52%", left: 0, width: w, height: 2.5, background: AMBER, borderRadius: 2 }} />;
};

// ─── Cinematic motion graphics background ─────────────────────────────────────
// Simulates bokeh / depth-of-field light orbs — pure CSS + interpolate, no footage

const ORBS = [
  { x: 18, y: 22, r: 280, hue: 32,  delay: 0,   speed: 0.018 },
  { x: 72, y: 15, r: 200, hue: 24,  delay: 20,  speed: 0.012 },
  { x: 55, y: 60, r: 340, hue: 40,  delay: 10,  speed: 0.022 },
  { x: 30, y: 78, r: 160, hue: 20,  delay: 35,  speed: 0.015 },
  { x: 82, y: 55, r: 240, hue: 36,  delay: 5,   speed: 0.020 },
  { x: 10, y: 50, r: 190, hue: 28,  delay: 45,  speed: 0.010 },
  { x: 65, y: 85, r: 210, hue: 44,  delay: 15,  speed: 0.016 },
];

const CinematicBG: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Very slow overall brightness breathe
  const breathe = interpolate(
    Math.sin(frame * 0.008) * 0.5 + 0.5,
    [0, 1], [0.88, 1.0]
  );

  return (
    <AbsoluteFill style={{ background: "#0A0805", overflow: "hidden" }}>

      {/* Warm tone base gradient — shifts very slowly */}
      <AbsoluteFill style={{
        background: `radial-gradient(ellipse 120% 80% at ${50 + Math.sin(frame * 0.004) * 8}% ${40 + Math.cos(frame * 0.003) * 6}%,
          rgba(48,32,12,${0.9 * breathe}) 0%,
          rgba(18,12,5,${breathe}) 55%,
          rgba(8,5,2,1) 100%)`,
      }} />

      {/* Bokeh orbs */}
      {ORBS.map((orb, i) => {
        const t = frame - orb.delay;
        const fadeIn = interpolate(Math.max(0, t), [0, 40], [0, 1], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
        const driftX = Math.sin(t * orb.speed + i * 1.3) * 3.5;
        const driftY = Math.cos(t * orb.speed * 0.8 + i * 0.9) * 4;
        const pulse  = interpolate(Math.sin(t * orb.speed * 1.5 + i) * 0.5 + 0.5, [0, 1], [0.85, 1.0]);

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${orb.x + driftX}%`,
              top: `${orb.y + driftY}%`,
              transform: "translate(-50%, -50%)",
              width: orb.r * pulse,
              height: orb.r * pulse,
              borderRadius: "50%",
              background: `radial-gradient(circle, hsla(${orb.hue}, 60%, 32%, 0.22) 0%, transparent 70%)`,
              filter: "blur(28px)",
              opacity: fadeIn * 0.85,
            }}
          />
        );
      })}

      {/* Subtle horizontal light band across mid-frame */}
      <div style={{
        position: "absolute",
        top: "42%",
        left: 0, right: 0,
        height: "25%",
        background: `linear-gradient(to bottom, transparent, rgba(60,38,12,${0.12 * breathe}), transparent)`,
        filter: "blur(40px)",
      }} />

      {/* Bottom fade to black — keeps text area clean */}
      <AbsoluteFill style={{
        background: "linear-gradient(to bottom, transparent 30%, rgba(6,4,2,0.55) 65%, rgba(6,4,2,0.95) 100%)",
      }} />

      {/* Top letterbox */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "10%", background: "#000" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "10%", background: "#000" }} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCENES
// ═══════════════════════════════════════════════════════════════════════════════

const S1: React.FC = () => {
  const f = useCurrentFrame();
  return <L>
    <div style={up(f, 0, 18, 30)}><p style={label}>hey, i'm</p></div>
    <div style={up(f, 12, 26, 68)}><h1 style={{ ...italic, fontSize: 124 }}>Abdul.</h1></div>
    <DrawLine frame={f} delay={38} />
    <div style={up(f, 44, 20, 30)}><p style={light}>17 · First-year CS Student</p></div>
  </L>;
};

const S2: React.FC = () => {
  const f = useCurrentFrame();
  return <L>
    <div style={up(f, 0, 20, 40)}><p style={light}>For years, I've been trying to</p></div>
    <div style={up(f, 16, 26, 65)}><h1 style={italic}>build something</h1></div>
    <div style={up(f, 30, 26, 65)}><h1 style={italic}>of my own.</h1></div>
    <div style={up(f, 58, 20, 30)}><p style={{ ...light, fontSize: 26 }}>pages · projects · ideas · all of it</p></div>
  </L>;
};

const S3: React.FC = () => {
  const f = useCurrentFrame();
  return <L>
    <div style={up(f, 0, 26, 65)}><h1 style={italic}>Failed in</h1></div>
    <div style={up(f, 18, 26, 65)}><h1 style={italic}>almost all of them.</h1></div>
    <div style={up(f, 52, 20, 30)}><p style={light}>Not because they were bad…</p></div>
  </L>;
};

const S4: React.FC = () => {
  const f = useCurrentFrame();
  return <L>
    <div style={up(f, 0, 20, 35)}><p style={light}>Because I wasn't</p></div>
    <div style={up(f, 16, 28, 72)}>
      <h1 style={{ ...bold, fontSize: 108, color: AMBER }}>consistent.</h1>
    </div>
  </L>;
};

const CYCLE = ["Grind hard.", "Lose focus.", "Leave it halfway.", "Repeat."];
const S5: React.FC = () => {
  const f = useCurrentFrame();
  return <L>
    <div style={up(f, 0, 18, 30)}><p style={label}>The cycle</p></div>
    {CYCLE.map((item, i) => (
      <div key={i} style={up(f, 20 + i * 26, 22, 50)}>
        <h1 style={{ ...bold, fontSize: 66, color: i === 3 ? AMBER : CREAM }}>{item}</h1>
      </div>
    ))}
  </L>;
};

const S6: React.FC = () => {
  const f = useCurrentFrame();
  return <L>
    <div style={up(f, 0, 26, 60)}><h1 style={italic}>Nobody's coming</h1></div>
    <div style={up(f, 20, 26, 60)}><h1 style={italic}>to save me.</h1></div>
    <div style={up(f, 50, 20, 30)}><p style={light}>No motivation video. No perfect timing.</p></div>
  </L>;
};

const S7: React.FC = () => {
  const f = useCurrentFrame();
  return <L center>
    <div style={up(f, 0, 30, 80)}>
      <h1 style={{ ...italic, fontSize: 112, textAlign: "center" }}>
        It's all<br /><span style={{ color: AMBER }}>on me.</span>
      </h1>
    </div>
  </L>;
};

const S8: React.FC = () => {
  const f = useCurrentFrame();
  return <L>
    <div style={{ borderLeft: `3px solid ${AMBER}`, paddingLeft: 28, display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={up(f, 0, 24, 50)}><h1 style={italic}>Discipline builds</h1></div>
      <div style={up(f, 22, 24, 50)}><h1 style={italic}>what motivation</h1></div>
      <div style={up(f, 44, 24, 50)}><h1 style={{ ...italic, color: AMBER }}>can't.</h1></div>
    </div>
  </L>;
};

const DONE = ["Done waiting.", "Done quitting.", "Done watching."];
const S9: React.FC = () => {
  const f = useCurrentFrame();
  return <L>
    <div style={up(f, 0, 18, 30)}><p style={label}>I'm done.</p></div>
    {DONE.map((line, i) => (
      <div key={i} style={{ ...up(f, 18 + i * 30, 22, 50), position: "relative", display: "inline-block" }}>
        <h1 style={{ ...bold, fontSize: 70 }}>{line}</h1>
        <Strike frame={f} delay={36 + i * 30} maxW={line.length * 33} />
      </div>
    ))}
  </L>;
};

const S10: React.FC = () => {
  const f = useCurrentFrame();
  return <L>
    <div style={up(f, 0, 24, 60)}><h1 style={italic}>This time,</h1></div>
    <div style={up(f, 18, 24, 60)}><h1 style={italic}>I'm showing up</h1></div>
    <div style={up(f, 34, 24, 60)}><h1 style={{ ...italic, color: AMBER }}>for real.</h1></div>
    <div style={up(f, 58, 20, 30)}>
      <p style={{ ...light, fontSize: 26 }}>Documenting everything — the process,<br />the failures, the late nights, the wins.</p>
    </div>
  </L>;
};

const S11: React.FC = () => {
  const f = useCurrentFrame();
  return <L>
    <div style={up(f, 0, 22, 40)}>
      <p style={light}>If you've ever felt stuck,<br />unmotivated, or tired of letting yourself down…</p>
    </div>
    <div style={up(f, 32, 26, 60)}><h1 style={{ ...italic, fontSize: 90 }}>this page</h1></div>
    <div style={up(f, 48, 26, 60)}>
      <h1 style={{ ...italic, fontSize: 90 }}>is <span style={{ color: AMBER }}>for you.</span></h1>
    </div>
  </L>;
};

const S12: React.FC = () => {
  const f = useCurrentFrame();
  return <L center>
    <div style={up(f, 0, 26, 60)}><h1 style={{ ...italic, fontSize: 90, textAlign: "center" }}>Let's stop talking.</h1></div>
    <div style={up(f, 22, 26, 60)}><h1 style={{ ...italic, fontSize: 90, textAlign: "center" }}>Start building.</h1></div>
    <div style={up(f, 46, 28, 65)}>
      <h1 style={{ ...bold, fontSize: 100, color: AMBER, textAlign: "center" }}>Today. Together.</h1>
    </div>
  </L>;
};

const S13: React.FC = () => {
  const f = useCurrentFrame();
  const lineW = interpolate(f, [12, 42], [0, 200], { extrapolateRight: "clamp", extrapolateLeft: "clamp", easing: expo });
  return <L center>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={up(f, 0, 24, 50)}><h1 style={{ ...italic, fontSize: 80, textAlign: "center" }}>Abdul Azeem</h1></div>
      <div style={{ width: lineW, height: 1.5, background: AMBER, borderRadius: 1 }} />
      <div style={up(f, 24, 20, 30)}><p style={label}>follow the journey</p></div>
    </div>
  </L>;
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPOSITION
// ═══════════════════════════════════════════════════════════════════════════════

// Sequence durations: sum = 2040 → after 12×22 transitions = 1776 ≈ 60s
const SCENES: [React.FC, number][] = [
  [S1, 105], [S2, 172], [S3, 162], [S4, 112],
  [S5, 178], [S6, 122], [S7, 112], [S8, 232],
  [S9, 212], [S10, 172], [S11, 162], [S12, 178],
  [S13, 141],
];

export const SocialReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0A0805" }}>

    {/* ── Cinematic motion graphics background — always visible ── */}
    <CinematicBG />

    {/* ── Text scenes with smooth fade transitions ── */}
    <TransitionSeries>
      {SCENES.map(([Scene, dur], i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <TransitionSeries.Transition
              presentation={fade()}
              timing={linearTiming({ durationInFrames: TRANS })}
            />
          )}
          <TransitionSeries.Sequence durationInFrames={dur}>
            <Scene />
          </TransitionSeries.Sequence>
        </React.Fragment>
      ))}
    </TransitionSeries>

    {/* ── Music: drop music.mp3 in /public and uncomment ── */}
    {/* <Audio src={staticFile("music.mp3")} volume={0.6} /> */}

  </AbsoluteFill>
);
