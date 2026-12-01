import { useEffect, useRef, useState } from "react";

type TimeSkyProps = {
  /** Footer playable clock card only. */
  simulatorOnly?: boolean;
};

const W: number[][] = [
  [0, 0, 0, 1],
  [5, 0, 0, 1],
  [6.3, 0, 1, 0],
  [8, 1, 0, 0],
  [16, 1, 0, 0],
  [17.8, 0, 1, 0],
  [19.2, 0, 0.8, 0.2],
  [20.6, 0, 0, 1],
  [24, 0, 0, 1],
];

// [hour, tint, text, muted, border, card, accent, accent2]
const K: string[][] = [
  ["0", "#0a144620", "#eef1ff", "#b5bcdf", "#ffffff33", "#0a123c55", "#22d3ee", "#6366f1"],
  ["5", "#14145020", "#eef1ff", "#b5bcdf", "#ffffff33", "#0a123c55", "#22d3ee", "#6366f1"],
  ["6.3", "#ff8a3c18", "#fff4e6", "#ffe0c2", "#ffffff66", "#50281455", "#ffb070", "#ff7a5a"],
  ["8.5", "#ffffff00", "#ffffff", "#f2f6ff", "#ffffff66", "#00000033", "#3b82f6", "#22d3ee"],
  ["12.5", "#ffffff00", "#ffffff", "#f2f6ff", "#ffffff66", "#00000033", "#3b82f6", "#22d3ee"],
  ["16", "#ffc86410", "#fffaf0", "#fff0d8", "#ffffff66", "#00000033", "#3b82f6", "#22d3ee"],
  ["17.8", "#ff6a2a14", "#fff1e0", "#ffd2b0", "#ffffff66", "#50200f55", "#ff8a3c", "#e0609a"],
  ["19.2", "#8a2a6a1c", "#ffeef2", "#f0c4d4", "#ffffff55", "#30102a55", "#e0609a", "#6366f1"],
  ["20.6", "#0a144620", "#eef1ff", "#b5bcdf", "#ffffff33", "#0a123c55", "#22d3ee", "#6366f1"],
  ["24", "#0a144620", "#eef1ff", "#b5bcdf", "#ffffff33", "#0a123c55", "#22d3ee", "#6366f1"],
];

const VAR_NAMES = ["tint", "text", "muted", "border", "card", "accent", "accent2"] as const;

type SkyEls = {
  l0: HTMLDivElement;
  l1: HTMLDivElement;
  l2: HTMLDivElement;
  sun: HTMLDivElement;
  moon: HTMLDivElement;
};

let skyEls: SkyEls | null = null;
let manualMode = false;
const clockListeners = new Set<(label: string, minutes: number) => void>();

function hexToRgbaParts(h: string): number[] {
  const raw = h.slice(1);
  const n = parseInt(raw.slice(0, 6), 16);
  return [
    (n >> 16) & 255,
    (n >> 8) & 255,
    n & 255,
    raw.length >= 8 ? parseInt(raw.slice(6, 8), 16) / 255 : 1,
  ];
}

function mix(a: string, b: string, t: number): string {
  const x = hexToRgbaParts(a);
  const y = hexToRgbaParts(b);
  const r = x.map((v, i) => v + (y[i] - v) * t);
  return `rgba(${r[0] | 0},${r[1] | 0},${r[2] | 0},${r[3].toFixed(2)})`;
}

function ease(t: number) {
  return t * t * (3 - 2 * t);
}

function seg(table: (number | string)[][], h: number) {
  const i = table.findIndex(
    (k, j) => h >= +k[0] && h < +(table[j + 1] as (number | string)[])[0]
  );
  const a = table[i];
  const b = table[i + 1];
  const t = ease((h - +a[0]) / (+b[0] - +a[0]));
  return [a, b, t] as const;
}

function istHour() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const hour = +(parts.find((p) => p.type === "hour")?.value || 0) % 24;
  const minute = +(parts.find((p) => p.type === "minute")?.value || 0);
  return hour + minute / 60;
}

function applyHour(h: number) {
  if (!skyEls) return;
  const { l0, l1, l2, sun, moon } = skyEls;
  const [a, b, t] = seg(W, h);
  const w = [1, 2, 3].map((i) => +a[i] + (+b[i] - +a[i]) * t);
  l0.style.opacity = "1";
  l1.style.opacity = w[0] + w[1] > 0 ? (w[1] / (w[0] + w[1])).toFixed(3) : "0";
  l2.style.opacity = w[2].toFixed(3);

  const [c, d, u] = seg(K as unknown as (number | string)[][], h);
  const root = document.documentElement.style;
  VAR_NAMES.forEach((name, j) => {
    root.setProperty(`--${name}`, mix(String(c[j + 1]), String(d[j + 1]), u));
  });
  root.setProperty("--glow", Math.min(1, w[2] + 0.6 * w[1]).toFixed(2));
  root.setProperty(
    "--heading-shadow",
    w[0] > 0.4
      ? "0 2px 18px rgba(0,0,0,.55), 0 1px 2px rgba(0,0,0,.4)"
      : "0 2px 18px rgba(0,0,0,.2)"
  );

  const placeOrb = (el: HTMLDivElement, p: number) => {
    const q = Math.min(Math.max(p, 0), 1);
    const e = Math.sin(Math.PI * q);
    el.style.left = `${6 + 88 * p}%`;
    el.style.top = `${40 - e * 28}%`;
    el.style.opacity = p < 0 || p > 1 ? "0" : Math.min(1, e * 5).toFixed(2);
    return e;
  };

  const e = placeOrb(sun, (h - 6) / 12.5);
  const k = Math.min(1, e * 1.7);
  const c1 = [255, 122, 48];
  const c2 = [255, 246, 208];
  sun.style.setProperty(
    "--sunc",
    `rgb(${c1.map((v, i) => Math.round(v + (c2[i] - v) * k)).join(",")})`
  );
  sun.style.transform = `translate(-50%,-50%) scale(${(1 + (1 - k) * 0.45).toFixed(2)})`;
  placeOrb(moon, (h >= 18.5 ? h - 18.5 : h + 5.5) / 11.5);

  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  const label = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")} IST`;
  const minutes = Math.round(h * 60) % 1440;
  clockListeners.forEach((fn) => fn(label, minutes));
}

/**
 * Fixed day/sunset/night sky + IST-driven theme.
 * Mount once for layers; mount with simulatorOnly for the footer control card.
 */
export function TimeSky({ simulatorOnly = false }: TimeSkyProps) {
  const l0 = useRef<HTMLDivElement>(null);
  const l1 = useRef<HTMLDivElement>(null);
  const l2 = useRef<HTMLDivElement>(null);
  const sun = useRef<HTMLDivElement>(null);
  const moon = useRef<HTMLDivElement>(null);
  const [slider, setSlider] = useState(0);
  const [clockLabel, setClockLabel] = useState("00:00 IST");
  const [playing, setPlaying] = useState(false);
  const playRef = useRef<number | null>(null);

  useEffect(() => {
    if (simulatorOnly) return;
    if (
      !l0.current ||
      !l1.current ||
      !l2.current ||
      !sun.current ||
      !moon.current
    )
      return;
    skyEls = {
      l0: l0.current,
      l1: l1.current,
      l2: l2.current,
      sun: sun.current,
      moon: moon.current,
    };
    const tick = () => {
      if (!manualMode) applyHour(istHour());
    };
    const boot = requestAnimationFrame(tick);
    const id = window.setInterval(tick, 30000);
    return () => {
      cancelAnimationFrame(boot);
      window.clearInterval(id);
      skyEls = null;
    };
  }, [simulatorOnly]);

  useEffect(() => {
    if (!simulatorOnly) return;
    const onClock = (label: string, minutes: number) => {
      setClockLabel(label);
      if (!manualMode) setSlider(minutes);
    };
    clockListeners.add(onClock);
    applyHour(istHour());
    return () => {
      clockListeners.delete(onClock);
    };
  }, [simulatorOnly]);

  useEffect(() => {
    if (!simulatorOnly || !playing) {
      if (playRef.current) window.clearInterval(playRef.current);
      playRef.current = null;
      return;
    }
    manualMode = true;
    playRef.current = window.setInterval(() => {
      setSlider((prev) => {
        const next = (prev + 1.2 + 1440) % 1440;
        applyHour(next / 60);
        return next;
      });
    }, 50);
    return () => {
      if (playRef.current) window.clearInterval(playRef.current);
    };
  }, [playing, simulatorOnly]);

  if (simulatorOnly) {
    return (
      <section id="sim" className="sky-sim">
        <div className="glass-card">
          <p className="eyebrow">Playable sky</p>
          <h2>Try any time of day</h2>
          <p className="sky-sim__hint">
            Drag the slider to see the sky, sun, moon, fonts and borders change.
            “Live” returns to real IST.
          </p>
          <div id="clock" className="sky-sim__clock">
            <span id="t">{clockLabel}</span>
            <input
              id="s"
              type="range"
              min={0}
              max={1439}
              value={slider}
              onChange={(e) => {
                setPlaying(false);
                manualMode = true;
                const v = +e.target.value;
                setSlider(v);
                applyHour(v / 60);
              }}
            />
            <button
              type="button"
              id="play"
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              id="live"
              onClick={() => {
                setPlaying(false);
                manualMode = false;
                applyHour(istHour());
              }}
            >
              Live
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <div className="sky-layer" id="l0" ref={l0} aria-hidden />
      <div className="sky-layer" id="l1" ref={l1} aria-hidden />
      <div className="sky-layer" id="l2" ref={l2} aria-hidden />
      <div id="sun" className="sky-orb" ref={sun} aria-hidden />
      <div id="moon" className="sky-orb" ref={moon} aria-hidden />
      <div id="tint" aria-hidden />
      <div id="vig" aria-hidden />
    </>
  );
}
