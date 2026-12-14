/**
 * Munshi product film (22 s). Six scenes, brand palette from web/DESIGN.md.
 * Works for 16:9 (1920x1080) and 4:5 (1080x1350): sizes derive from the frame width.
 * Numbers on screen are the demo retail dataset, labelled "demo data".
 */
import React from "react";
import {
  AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadTiro } from "@remotion/google-fonts/TiroDevanagariHindi";
import { loadFont as loadKannada } from "@remotion/google-fonts/NotoSerifKannada";

const serif = loadFraunces().fontFamily;
const sans = loadInter().fontFamily;
const mono = loadMono().fontFamily;
const deva = loadTiro().fontFamily;
const kannada = loadKannada().fontFamily;

const C = {
  khadi: "#F6EFE3", khadiDeep: "#EDE2CF", ink: "#1F1A17", inkSoft: "#5B5048", sindoor: "#B3261E",
  haldi: "#E3A018", marigold: "#F28C28", neel: "#23395B", mor: "#0F6E6E", zari: "#C9A227",
};

export const FILM_FRAMES = 660;
const SCENES = [
  { from: 0, dur: 126, C: Ledger },
  { from: 120, dur: 126, C: Ask },
  { from: 240, dur: 126, C: Steps },
  { from: 360, dur: 126, C: Chart },
  { from: 480, dur: 96, C: Proof },
  { from: 570, dur: 90, C: EndCard },
];

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const ramp = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Unit = 1% of frame width, so both aspect ratios scale cleanly. */
const useU = () => {
  const { width, height } = useVideoConfig();
  return { u: width / 100, vertical: height > width };
};

/** Every scene fades/zooms in over 6 frames and out over its last 6 (crossfade with the next). */
const SceneShell: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const opacity = Math.min(ramp(f, 0, 6), 1 - ramp(f, dur - 6, dur));
  const scale = interpolate(f, [0, dur], [1.0, 1.035]);
  return <AbsoluteFill style={{ opacity, transform: `scale(${scale})` }}>{children}</AbsoluteFill>;
};

const Khadi: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.khadi, backgroundImage: `url(${staticFile("khadi-tile.jpg")})`, backgroundSize: "512px" }} />
);

const Eyebrow: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.sindoor }) => {
  const { u } = useU();
  return (
    <div style={{ fontFamily: mono, fontSize: u * 1.05, letterSpacing: u * 0.18, color, textTransform: "uppercase" }}>
      {children}
    </div>
  );
};

// ---------- 1. A hundred years of ledgers ----------
function Ledger() {
  const f = useCurrentFrame();
  const { u, vertical } = useU();
  const kb = interpolate(f, [0, 126], [1.14, 1.0], { easing: Easing.out(Easing.quad) });
  return (
    <AbsoluteFill style={{ backgroundColor: "#2a1a12" }}>
      <Img src={staticFile("bahi-khata-desk.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: vertical ? "30% 50%" : "center",
          transform: `scale(${kb}) translateX(${interpolate(f, [0, 126], [-1.5, 0])}%)` }} />
      <AbsoluteFill style={{ background: vertical
        ? "linear-gradient(180deg, rgba(31,26,23,0) 35%, rgba(31,26,23,.82) 75%)"
        : "linear-gradient(90deg, rgba(31,26,23,0) 38%, rgba(31,26,23,.78) 72%)" }} />
      <div style={{ position: "absolute", right: vertical ? u * 7 : u * 6, left: vertical ? u * 7 : "auto",
        bottom: vertical ? u * 14 : "auto", top: vertical ? "auto" : "30%", width: vertical ? "auto" : u * 38, color: C.khadi }}>
        <div style={{ opacity: ramp(f, 12, 30), transform: `translateY(${ramp(f, 12, 30, 20, 0)}px)` }}>
          <Eyebrow color={C.haldi}>सौ साल का भरोसा · a hundred years of trust</Eyebrow>
        </div>
        <div style={{ fontFamily: deva, fontSize: u * (vertical ? 6.4 : 3.6), lineHeight: 1.25, marginTop: u * 1.4,
          opacity: ramp(f, 22, 44), transform: `translateY(${ramp(f, 22, 44, 28, 0)}px)` }}>
          हर दुकान का हिसाब, इसी लाल बही में।
        </div>
        <div style={{ fontFamily: serif, fontSize: u * (vertical ? 4.4 : 2.3), lineHeight: 1.3, marginTop: u * 1.2, color: "#EADFC9",
          opacity: ramp(f, 40, 62), transform: `translateY(${ramp(f, 40, 62, 24, 0)}px)` }}>
          For a hundred years, every Indian shop kept its accounts in a red bahi-khata.
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ---------- 2. Ask in your words ----------
const QUESTION = "Diwali week mein sabse zyada kaunsa shehar bika?";
function Ask() {
  const f = useCurrentFrame();
  const { u, vertical } = useU();
  const typed = QUESTION.slice(0, Math.floor(interpolate(f, [18, 78], [0, QUESTION.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const press = f > 88 ? 1 - 0.06 * Math.sin(Math.min(1, (f - 88) / 8) * Math.PI) : 1;
  const cardIn = spring({ frame: f, fps: 30, config: { damping: 18, mass: 0.8 } });
  return (
    <AbsoluteFill>
      <Khadi />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: u * 2.2 }}>
        <Eyebrow>Ask in your words · Hindi, English, Hinglish</Eyebrow>
        <div style={{ width: vertical ? u * 86 : u * 62, background: "#fff", borderRadius: u * 1.4,
          border: `${u * 0.12}px solid ${C.zari}`, boxShadow: "0 30px 80px rgba(31,26,23,.16)",
          padding: `${u * 1.8}px ${u * 2.2}px`, display: "flex", alignItems: "center", gap: u * 1.6,
          transform: `translateY(${(1 - cardIn) * 60}px) scale(${0.96 + cardIn * 0.04})`, opacity: cardIn }}>
          <div style={{ flex: 1, fontFamily: sans, fontSize: u * (vertical ? 3.6 : 2.05), color: C.ink, minHeight: u * 2.6 }}>
            {typed}
            <span style={{ opacity: Math.floor(f / 8) % 2 ? 0 : 1, color: C.sindoor }}>▍</span>
          </div>
          <div style={{ background: C.sindoor, color: C.khadi, fontFamily: sans, fontWeight: 600,
            fontSize: u * (vertical ? 2.8 : 1.4), padding: `${u * 0.9}px ${u * 1.8}px`, borderRadius: u * 0.8,
            transform: `scale(${press})` }}>
            Pucho
          </div>
        </div>
        <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: u * (vertical ? 3.2 : 1.7), color: C.inkSoft,
          opacity: ramp(f, 80, 96) }}>
          “Which city sold the most in Diwali week?”
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// ---------- 3. Every step, written down ----------
const STEPS: [string, string, number][] = [
  ["Finding the right tables", "schema search", 38],
  ["Writing SQL", "LangGraph agent", 612],
  ["Safety check", "read-only · no personal data", 4],
  ["Running query", "DuckDB", 23],
  ["Drawing chart", "bar", 1],
];
function Steps() {
  const f = useCurrentFrame();
  const { u, vertical } = useU();
  return (
    <AbsoluteFill>
      <Khadi />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: u * 2 }}>
        <Eyebrow>Har kadam likha hua · every step, written down</Eyebrow>
        <div style={{ width: vertical ? u * 86 : u * 54, background: "#FFFDF8", borderRadius: u * 1.4,
          border: `${u * 0.12}px solid ${C.zari}`, padding: u * 2, boxShadow: "0 30px 80px rgba(31,26,23,.14)" }}>
          {STEPS.map(([label, sub, ms], i) => {
            const start = 10 + i * 18;
            const on = ramp(f, start, start + 10);
            const done = f > start + 12;
            const safety = i === 2;
            return (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: u * 1.4, padding: `${u * 0.95}px 0`,
                borderBottom: i < STEPS.length - 1 ? `1px dashed ${C.khadiDeep}` : "none",
                opacity: 0.25 + on * 0.75, transform: `translateX(${(1 - on) * 24}px)` }}>
                <div style={{ width: u * 2.1, height: u * 2.1, borderRadius: "50%", flex: "none",
                  background: done ? (safety ? C.sindoor : C.mor) : "transparent",
                  border: `${u * 0.15}px solid ${done ? "transparent" : C.zari}`, color: C.khadi,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: u * 1.2,
                  transform: `scale(${done ? spring({ frame: f - start - 12, fps: 30, config: { damping: 10 } }) : 1})` }}>
                  {done ? "✓" : ""}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: sans, fontWeight: 600, fontSize: u * (vertical ? 3.2 : 1.55), color: C.ink }}>{label}</div>
                  <div style={{ fontFamily: mono, fontSize: u * (vertical ? 2.2 : 0.95), color: safety ? C.sindoor : C.inkSoft }}>{sub}</div>
                </div>
                <div style={{ fontFamily: mono, fontSize: u * (vertical ? 2.4 : 1.1), color: C.inkSoft }}>
                  {done ? `${Math.round(ms * ramp(f, start + 12, start + 22))} ms` : ""}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// ---------- 4. The answer, with a chart ----------
const BARS: [string, number][] = [["Bengaluru", 3.2], ["Mangaluru", 2.7], ["Kochi", 1.9], ["Udupi", 1.5], ["Mysuru", 1.4]];
function Chart() {
  const f = useCurrentFrame();
  const { u, vertical } = useU();
  const max = 3.4;
  const chartH = vertical ? u * 52 : u * 22;
  return (
    <AbsoluteFill>
      <Khadi />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: u * 2 }}>
        <div style={{ width: vertical ? u * 86 : u * 60, background: "#FFFDF8", borderRadius: u * 1.4,
          border: `${u * 0.12}px solid ${C.zari}`, padding: `${u * 2}px ${u * 2.4}px`, boxShadow: "0 30px 80px rgba(31,26,23,.14)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <Eyebrow color={C.mor}>Revenue by city · Diwali week (₹ lakh)</Eyebrow>
            <div style={{ fontFamily: mono, fontSize: u * (vertical ? 2 : 0.85), color: C.inkSoft }}>demo data</div>
          </div>
          <div style={{ height: chartH, display: "flex", alignItems: "flex-end", gap: u * 2, marginTop: u * 2.2,
            borderBottom: `${u * 0.12}px solid ${C.ink}` }}>
            {BARS.map(([city, v], i) => {
              const g = spring({ frame: f - 8 - i * 5, fps: 30, config: { damping: 16, mass: 0.9 } });
              const top = i === 0;
              return (
                <div key={city} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
                  <div style={{ fontFamily: mono, fontSize: u * (vertical ? 2.4 : 1.1), color: C.ink, marginBottom: u * 0.5, opacity: g }}>
                    ₹{(v * g).toFixed(1)}L
                  </div>
                  <div style={{ width: "100%", height: `${(v / max) * 100 * g}%`, borderRadius: `${u * 0.5}px ${u * 0.5}px 0 0`,
                    background: top ? C.mor : "#8DB8B5" }} />
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: u * 2, marginTop: u * 0.8 }}>
            {BARS.map(([city], i) => (
              <div key={city} style={{ flex: 1, textAlign: "center", fontFamily: sans, fontSize: u * (vertical ? 2.2 : 1.05), color: C.inkSoft, position: "relative" }}>
                {i === 0 && (
                  <div style={{ position: "absolute", inset: `-${u * 0.2}px -${u * 0.4}px`, background: C.haldi, opacity: 0.45, borderRadius: u * 0.3,
                    transformOrigin: "left", transform: `scaleX(${ramp(f, 48, 62)})` }} />
                )}
                <span style={{ position: "relative", fontWeight: i === 0 ? 700 : 400, color: i === 0 ? C.ink : C.inkSoft }}>{city}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ width: vertical ? u * 86 : u * 60, fontFamily: serif, fontSize: u * (vertical ? 3.6 : 1.9), color: C.ink, lineHeight: 1.35,
          opacity: ramp(f, 60, 80), transform: `translateY(${ramp(f, 60, 80, 18, 0)}px)` }}>
          Bengaluru led Diwali week with <b style={{ color: C.mor }}>₹3.2 lakh</b>, ahead of Mangaluru.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// ---------- 5. The proof, and the seal ----------
const SQL = [
  ["SELECT", " st.city, SUM(sa.revenue) AS revenue"],
  ["FROM", " sales sa JOIN stores st USING (store_id)"],
  ["WHERE", " sa.sale_date BETWEEN '2026-10-17' AND '2026-10-24'"],
  ["GROUP BY", " st.city ORDER BY revenue DESC LIMIT 1000"],
];
function Proof() {
  const f = useCurrentFrame();
  const { u, vertical } = useU();
  const panel = spring({ frame: f, fps: 30, config: { damping: 18 } });
  const stamp = spring({ frame: f - 34, fps: 30, config: { damping: 9, mass: 0.7, stiffness: 180 } });
  return (
    <AbsoluteFill>
      <Khadi />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "relative", width: vertical ? u * 86 : u * 60, background: C.ink, borderRadius: u * 1.4,
          padding: `${u * 2.2}px ${u * 2.4}px`, boxShadow: "0 30px 80px rgba(31,26,23,.25)",
          transform: `translateY(${(1 - panel) * 80}px)`, opacity: panel }}>
          <Eyebrow color={C.haldi}>The SQL Munshi ran · you can check it</Eyebrow>
          <div style={{ marginTop: u * 1.6, fontFamily: mono, fontSize: u * (vertical ? 2.5 : 1.3), lineHeight: 1.7, color: "#EADFC9" }}>
            {SQL.map(([k, rest], i) => (
              <div key={k} style={{ opacity: ramp(f, 6 + i * 5, 14 + i * 5) }}>
                <span style={{ color: C.haldi }}>{k}</span>{rest}
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", right: -u * 3, top: -u * 4, width: u * (vertical ? 22 : 12), height: u * (vertical ? 22 : 12),
            borderRadius: "50%", border: `${u * 0.45}px solid ${C.sindoor}`, color: C.sindoor, background: "rgba(246,239,227,.92)",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            transform: `rotate(-14deg) scale(${f < 34 ? 0 : 1.6 - 0.6 * stamp})`, opacity: f < 34 ? 0 : Math.min(1, stamp * 1.5) }}>
            <div style={{ fontFamily: deva, fontSize: u * (vertical ? 6 : 3.2), lineHeight: 1 }}>शुभ</div>
            <div style={{ fontFamily: mono, fontSize: u * (vertical ? 1.6 : 0.8), letterSpacing: u * 0.08, textAlign: "center", marginTop: u * 0.4 }}>
              READ-ONLY<br />NO PII TO AI
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// ---------- 6. End card ----------
const NAMES: [string, string][] = [["Munshi", serif], ["मुंशी", deva], ["ಮುನ್ಷಿ", kannada]];
function EndCard() {
  const f = useCurrentFrame();
  const { u, vertical } = useU();
  const idx = Math.min(2, Math.floor(f / 26));
  const local = f - idx * 26;
  return (
    <AbsoluteFill>
      <Img src={staticFile("marigold-flatlay.webp")} style={{ width: "100%", height: "100%", objectFit: "cover",
        transform: `scale(${interpolate(f, [0, 90], [1.06, 1])})` }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", textAlign: "center", gap: u * 1.2 }}>
        <div style={{ height: u * (vertical ? 16 : 8), display: "flex", alignItems: "center" }}>
          <div style={{ fontFamily: NAMES[idx][1], fontSize: u * (vertical ? 13 : 6.6), color: C.sindoor, lineHeight: 1,
            opacity: idx === 2 ? ramp(local, 0, 8) : Math.min(ramp(local, 0, 8), 1 - ramp(local, 20, 26)),
            filter: `blur(${idx === 2 ? (1 - ramp(local, 0, 8)) * 6 : Math.max((1 - ramp(local, 0, 8)) * 6, ramp(local, 20, 26) * 6)}px)` }}>
            {NAMES[idx][0]}
          </div>
        </div>
        <div style={{ fontFamily: serif, fontSize: u * (vertical ? 5.4 : 3), color: C.ink, opacity: ramp(f, 30, 48) }}>
          Your munshi, now answers back.
        </div>
        <div style={{ fontFamily: deva, fontSize: u * (vertical ? 4.2 : 2.2), color: C.sindoor, opacity: ramp(f, 40, 58) }}>
          हिसाब अब सवाल से।
        </div>
        <div style={{ fontFamily: mono, fontSize: u * (vertical ? 2 : 1), color: C.inkSoft, letterSpacing: u * 0.15, marginTop: u * 1.2, opacity: ramp(f, 52, 68) }}>
          MADE IN MANGALURU · READ-ONLY · PII-SAFE
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export const Film: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.khadi }}>
    {SCENES.map(({ from, dur, C: Scene }) => (
      <Sequence key={from} from={from} durationInFrames={dur}>
        <SceneShell dur={dur}><Scene /></SceneShell>
      </Sequence>
    ))}
  </AbsoluteFill>
);
