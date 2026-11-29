import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Video } from "@remotion/media";

export const C = {
  bg: "#F1F3FA",
  ink: "#15172B",
  mut: "#6A6E86",
  ruby: "#7A1638",
  rubyDark: "#4E0C22",
  rubySoft: "#F3DCE4",
  white: "#FFFFFF",
  gold: "#FFD45C",
};
export const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", sans-serif';
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

// Tło: jasne albo rubinowe, z wolno płynącymi plamami światła.
export const Bg: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const frame = useCurrentFrame();
  const a = dark ? "rgba(255,120,160,.28)" : "rgba(122,22,56,.16)";
  const b = dark ? "rgba(255,200,120,.16)" : "rgba(90,110,255,.13)";
  return (
    <AbsoluteFill style={{ background: dark ? `linear-gradient(140deg, ${C.rubyDark}, ${C.ruby} 55%, #9A2148)` : `linear-gradient(140deg, #FFFFFF, ${C.bg} 45%, #E6E9F6)` }}>
      <div style={{ position: "absolute", width: 900, height: 900, borderRadius: "50%", background: a, filter: "blur(140px)", left: -200 + Math.sin(frame / 90) * 60, top: -300 + Math.cos(frame / 110) * 50 }} />
      <div style={{ position: "absolute", width: 800, height: 800, borderRadius: "50%", background: b, filter: "blur(150px)", right: -200 + Math.cos(frame / 100) * 70, bottom: -350 + Math.sin(frame / 80) * 50 }} />
    </AbsoluteFill>
  );
};

// Wejście od dołu z zanikaniem; delay w sekundach.
export const Rise: React.FC<{ delay?: number; y?: number; out?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ delay = 0, y = 40, out, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = delay * fps;
  const fadeOut = out === undefined ? 1 : interpolate(frame, [out * fps, out * fps + 10], [1, 0], CLAMP);
  return (
    <div
      style={{
        ...style,
        opacity: interpolate(frame, [start, start + 14], [0, 1], CLAMP) * fadeOut,
        translate: interpolate(frame, [start, start + 24], [`0px ${y}px`, "0px 0px"], { ...CLAMP, easing: OUT }),
      }}
    >
      {children}
    </div>
  );
};

// Ramka telefonu; szerokość w px. Nad ekranem aplikacji (393:852) jest pasek stanu z wyspą.
export const Phone: React.FC<{ w?: number; bar?: string; barInk?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ w = 430, bar = C.bg, barInk = C.ink, style, children }) => {
  const top = Math.round(w * 0.118);
  const h = (w * 852) / 393;
  const bezel = Math.round(w * 0.028);
  return (
    <div style={{ width: w + bezel * 2, height: h + top + bezel * 2, borderRadius: w * 0.155, background: "#0B0B12", padding: bezel, boxShadow: "0 50px 90px -30px rgba(30,10,40,.55), 0 0 0 2px #2A2A36 inset, 0 0 0 1.5px #55556A", ...style }}>
      <div style={{ width: w, height: h + top, borderRadius: w * 0.13, overflow: "hidden", position: "relative", background: bar }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: top, display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${w * 0.02}px ${w * 0.085}px 0`, fontFamily: FONT, fontWeight: 650, fontSize: w * 0.04, color: barInk }}>
          <span>9:41</span>
          <span style={{ display: "flex", gap: w * 0.012, alignItems: "flex-end" }}>
            {[0.35, 0.55, 0.75, 1].map((k) => <span key={k} style={{ width: w * 0.008, height: w * 0.03 * k, background: barInk, borderRadius: 1 }} />)}
            <span style={{ width: w * 0.06, height: w * 0.03, borderRadius: w * 0.008, background: barInk, marginLeft: w * 0.012 }} />
          </span>
        </div>
        <div style={{ position: "absolute", top: w * 0.026, left: "50%", marginLeft: -w * 0.14, width: w * 0.28, height: w * 0.074, borderRadius: w * 0.04, background: "#000" }} />
        <div style={{ position: "absolute", top, left: 0, width: w, height: h }}>{children}</div>
      </div>
    </div>
  );
};

// Nagranie ekranu w telefonie; pod spodem ostatni kadr, gdy klip się skończy.
export const Clip: React.FC<{ name: string; trim?: number; rate?: number; end?: boolean }> = ({ name, trim = 0, rate = 1, end = true }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {end ? <Img src={staticFile(`app/${name}-end.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : null}
      <Video src={staticFile(`app/${name}.mp4`)} muted trimBefore={Math.round(trim * fps)} playbackRate={rate} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </>
  );
};

export const Shot: React.FC<{ name: string }> = ({ name }) => <Img src={staticFile(`app/${name}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;

export const Kicker: React.FC<{ children: React.ReactNode; light?: boolean }> = ({ children, light }) => (
  <div style={{ fontFamily: FONT, fontSize: 26, fontWeight: 700, letterSpacing: 4, textTransform: "uppercase", color: light ? "rgba(255,255,255,.75)" : C.ruby }}>{children}</div>
);
export const H: React.FC<{ children: React.ReactNode; size?: number; light?: boolean }> = ({ children, size = 76, light }) => (
  <div style={{ fontFamily: FONT, fontSize: size, lineHeight: 1.08, fontWeight: 750, letterSpacing: -1.5, color: light ? C.white : C.ink }}>{children}</div>
);
export const P: React.FC<{ children: React.ReactNode; light?: boolean; size?: number }> = ({ children, light, size = 34 }) => (
  <div style={{ fontFamily: FONT, fontSize: size, lineHeight: 1.35, fontWeight: 450, color: light ? "rgba(255,255,255,.85)" : C.mut }}>{children}</div>
);

// Punkt listy z kółkiem; podświetla się od chwili `at` (sekundy).
export const Bullet: React.FC<{ at: number; n?: number | string; children: React.ReactNode }> = ({ at, n, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const on = interpolate(frame, [at * fps, at * fps + 12], [0, 1], CLAMP);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: 0.28 + on * 0.72, translate: `${(1 - on) * -14}px 0px` }}>
      <div style={{ width: 54, height: 54, borderRadius: 27, flexShrink: 0, background: on > 0.5 ? C.ruby : "transparent", border: `3px solid ${C.ruby}`, color: on > 0.5 ? C.white : C.ruby, fontFamily: FONT, fontWeight: 700, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>{n ?? "✓"}</div>
      <div style={{ fontFamily: FONT, fontSize: 36, fontWeight: 600, color: C.ink, lineHeight: 1.2 }}>{children}</div>
    </div>
  );
};

// Napis lektora na dole kadru.
export const Sub: React.FC<{ text: string; light?: boolean }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 34, pointerEvents: "none", opacity: interpolate(frame, [0, 6, durationInFrames - 6, durationInFrames], [0, 1, 1, 0], CLAMP) }}>
      <div style={{ maxWidth: 1500, textAlign: "center", fontFamily: FONT, fontSize: 32, lineHeight: 1.3, fontWeight: 550, color: "#fff", background: "rgba(16,12,28,.8)", padding: "12px 28px", borderRadius: 16 }}>{text}</div>
    </AbsoluteFill>
  );
};

// Zanikanie całej sceny na wejściu i wyjściu.
export const Scene: React.FC<{ children: React.ReactNode; fade?: number }> = ({ children, fade = 10 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return <AbsoluteFill style={{ opacity: interpolate(frame, [0, fade, durationInFrames - fade, durationInFrames], [0, 1, 1, 0], CLAMP) }}>{children}</AbsoluteFill>;
};

export const Logo: React.FC<{ size?: number }> = ({ size = 120 }) => <Img src={staticFile("img/icon.png")} style={{ width: size, height: size, borderRadius: size * 0.23, boxShadow: "0 20px 50px -15px rgba(0,0,0,.45)" }} />;

export { CLAMP, OUT };
