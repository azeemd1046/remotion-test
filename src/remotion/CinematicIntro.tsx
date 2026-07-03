import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  Sequence,
} from "remotion";

// ─── Easing presets ──────────────────────────────────────────────────────────
const expo = Easing.bezier(0.16, 1, 0.3, 1);      // fast out, settles smoothly
const inOut = Easing.bezier(0.87, 0, 0.13, 1);    // sharp in, sharp out

// ─── Colour tokens ────────────────────────────────────────────────────────────
const BG = "#0a0a0b";          // near-black, slightly warm
const GOLD = "#c5a76eff";          // muted warm gold — not neon
const WHITE = "#f0ede8";          // off-white, warmer than pure #fff
const RULE = "rgba(200,169,110,0.35)"; // translucent gold for lines

// ─── Background ──────────────────────────────────────────────────────────────
const Background: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 130% 90% at 50% 42%, #13120f 0%, ${BG} 65%)`,
    }}
  >
    {/* Letterbox bars */}
    {["top", "bottom"].map((side) => (
      <div
        key={side}
        style={{
          position: "absolute",
          [side]: 0,
          left: 0,
          right: 0,
          height: "9.5%",
          background: "#000",
        }}
      />
    ))}

    {/* Soft centre vignette */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(ellipse 90% 90% at 50% 50%, transparent 38%, rgba(0,0,0,0.6) 100%)",
      }}
    />
  </AbsoluteFill>
);

// ─── Horizontal rule (draws in from centre) ───────────────────────────────────
const DrawRule: React.FC<{ progress: number; maxWidth?: number; color?: string }> = ({
  progress,
  maxWidth = 520,
  color = RULE,
}) => {
  const half = (progress * maxWidth) / 2;
  return (
    <div
      style={{
        position: "relative",
        width: maxWidth,
        height: 1,
        overflow: "visible",
      }}
    >
      {/* Left arm */}
      <div
        style={{
          position: "absolute",
          right: "50%",
          top: 0,
          width: half,
          height: 1,
          background: `linear-gradient(90deg, transparent, ${color})`,
        }}
      />
      {/* Right arm */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 0,
          width: half,
          height: 1,
          background: `linear-gradient(90deg, ${color}, transparent)`,
        }}
      />
    </div>
  );
};

// ─── Name ─────────────────────────────────────────────────────────────────────
// Reveal: each letter clips up from below (staggered per character)
const NAME = "Abdul Azeem".split("");

const NameReveal: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const revealWindow = fps * 1.1; // total stagger window
  const staggerStep = revealWindow / NAME.length;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        overflow: "hidden",   // clip any overflowing letters
        letterSpacing: "0.14em",
        lineHeight: 1,
      }}
    >
      {NAME.map((char, i) => {
        const t = frame - startFrame - i * staggerStep;

        const y = interpolate(t, [0, fps * 0.55], [80, 0], {
          extrapolateRight: "clamp",
          extrapolateLeft: "clamp",
          easing: expo,
        });
        const opacity = interpolate(t, [0, fps * 0.25], [0, 1], {
          extrapolateRight: "clamp",
          extrapolateLeft: "clamp",
        });

        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              transform: `translateY(${y}px)`,
              opacity,
              fontFamily: "'Cormorant Garamond', 'Garamond', 'Georgia', serif",
              fontWeight: 600,
              fontStyle: "italic",
              fontSize: 118,
              color: WHITE,
              // Space characters still need width
              whiteSpace: "pre",
            }}
          >
            {char}
          </span>
        );
      })}
    </div>
  );
};

// ─── Gold accent rule + subtitle ──────────────────────────────────────────────
const SubtitleGroup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = interpolate(frame, [0, fps * 0.7], [0, 1], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
    easing: inOut,
  });

  const opacity = interpolate(frame, [0, fps * 0.5], [0, 1], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
    easing: expo,
  });

  const translateY = interpolate(frame, [0, fps * 0.6], [18, 0], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
    easing: expo,
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 20,
        opacity,
        transform: `translateY(${translateY}px)`,
      }}
    >
      {/* Gold rule draws in from centre */}
      <DrawRule progress={progress} />

      {/* Subtitle text */}
      <p
        style={{
          margin: 0,
          fontFamily: "'Raleway', 'Helvetica Neue', sans-serif",
          fontWeight: 300,
          fontSize: 16,
          letterSpacing: "0.6em",
          textTransform: "uppercase",
          color: GOLD,
        }}
      >
        Creative Agency
      </p>
    </div>
  );
};

// ─── Light wash (subtle — not a streaking laser) ──────────────────────────────
// A gentle horizontal bloom that sweeps once and fades, not a sci-fi beam.
const LightWash: React.FC<{ startFrame: number; durationFrames: number }> = ({
  startFrame,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const t = frame - startFrame;

  const progress = interpolate(t, [0, durationFrames], [0, 1], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
    easing: inOut,
  });

  const x = interpolate(progress, [0, 1], [-30, 130]); // % across screen

  const opacity = interpolate(
    progress,
    [0, 0.08, 0.7, 1],
    [0, 0.55, 0.55, 0],
    { extrapolateRight: "clamp", extrapolateLeft: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "30%",
          left: `${x}%`,
          transform: "translateY(-50%)",
          width: "22%",
          height: "35%",
          opacity,
          background:
            "linear-gradient(90deg, transparent 0%, rgba(200,169,110,0.12) 30%, rgba(240,220,180,0.35) 50%, rgba(200,169,110,0.12) 70%, transparent 100%)",
          filter: "blur(6px)",
        }}
      />
    </div>
  );
};

// ─── Composition ──────────────────────────────────────────────────────────────
export const CinematicIntro: React.FC = () => {
  const { fps } = useVideoConfig();

  // Timeline (all in frames)
  const WASH_START = Math.round(fps * 0.4);
  const WASH_DUR = Math.round(fps * 1.6);
  const NAME_START = Math.round(fps * 0.7);
  const SUBTITLE_START = Math.round(fps * 2.5);

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Background />

      {/* Light wash sweeps through during name reveal */}
      <Sequence from={WASH_START}>
        <LightWash startFrame={0} durationFrames={WASH_DUR} />
      </Sequence>

      {/* Centre-stage layout */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          paddingBottom: 20,
        }}
      >
        {/* Name reveal */}
        <Sequence from={NAME_START} layout="none">
          <NameReveal startFrame={0} />
        </Sequence>

        {/* Rule + subtitle */}
        <Sequence from={SUBTITLE_START} layout="none">
          <SubtitleGroup />
        </Sequence>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
