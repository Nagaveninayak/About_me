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
  glow: HTMLDivElement;
};

let skyEls: SkyEls | null = null;
let manualMode = false;
const clockListeners = new Set<(label: string, minutes: number) => void>();

const DAWN_COLORS = [
  { bg: "#ffd7b0", glow: "rgba(255, 200, 150, .8)", halo: "rgba(243, 196, 163, .4)" },
  { bg: "#f3c4c0", glow: "rgba(244, 170, 176, .8)", halo: "rgba(232, 160, 168, .4)" },
  { bg: "#ffe7c2", glow: "rgba(255, 230, 180, .85)", halo: "rgba(246, 226, 168, .4)" },
  { bg: "#f4b8b0", glow: "rgba(244, 184, 176, .8)", halo: "rgba(232, 160, 168, .35)" },
  { bg: "#f6e2a8", glow: "rgba(246, 226, 168, .85)", halo: "rgba(196, 153, 82, .3)" },
] as const;

const SUNSET_COLORS = [
  { bg: "#f4b05a", glow: "rgba(244, 176, 90, .9)", halo: "rgba(224, 112, 58, .4)" },
  { bg: "#e0703a", glow: "rgba(224, 112, 58, .85)", halo: "rgba(224, 112, 58, .4)" },
  { bg: "#ff8a6a", glow: "rgba(255, 138, 106, .9)", halo: "rgba(255, 138, 106, .4)" },
  { bg: "#c49952", glow: "rgba(196, 153, 82, .9)", halo: "rgba(196, 153, 82, .4)" },
  { bg: "#ffd08a", glow: "rgba(255, 208, 138, .9)", halo: "rgba(244, 176, 90, .35)" },
] as const;

function spawnGlowParticle(
  parent: HTMLElement,
  className: string,
  style: Record<string, string>
) {
  const node = document.createElement("div");
  node.className = className;
  Object.assign(node.style, style);
  parent.appendChild(node);
  return node;
}

function populateSkyGlow(root: HTMLElement) {
  if (root.dataset.ready === "1") return;
  root.dataset.ready = "1";

  const night = root.querySelector<HTMLElement>('[data-mood="night"]');
  const dawn = root.querySelector<HTMLElement>('[data-mood="dawn"]');
  const noon = root.querySelector<HTMLElement>('[data-mood="noon"]');
  const sunset = root.querySelector<HTMLElement>('[data-mood="sunset"]');
  const rays = root.querySelector<HTMLElement>("[data-rays]");

  if (night) {
    for (let i = 0; i < 48; i += 1) {
      const s = 3 + Math.random() * 5;
      spawnGlowParticle(night, "sky-glow__firefly", {
        width: `${s}px`,
        height: `${s}px`,
        left: `${2 + Math.random() * 96}%`,
        top: `${4 + Math.random() * 88}%`,
        animationDuration: `${6 + Math.random() * 6}s, ${2.2 + Math.random() * 2.4}s`,
        animationDelay: `${-Math.random() * 8}s, ${-Math.random() * 3}s`,
      });
    }
  }

  if (dawn) {
    for (let i = 0; i < 42; i += 1) {
      const s = 4 + Math.random() * 4.5;
      const c = DAWN_COLORS[i % DAWN_COLORS.length];
      spawnGlowParticle(dawn, "sky-glow__dawn-fly", {
        width: `${s}px`,
        height: `${s}px`,
        left: `${2 + Math.random() * 96}%`,
        top: `${6 + Math.random() * 84}%`,
        background: c.bg,
        boxShadow: `0 0 12px 4px ${c.glow}, 0 0 26px 9px ${c.halo}`,
        animationDuration: `${11 + Math.random() * 5}s, ${3.6 + Math.random() * 2}s`,
        animationDelay: `${-Math.random() * 12}s, ${-Math.random() * 4}s`,
      });
    }
  }

  if (noon) {
    for (let i = 0; i < 36; i += 1) {
      const s = 3.5 + Math.random() * 3;
      spawnGlowParticle(noon, "sky-glow__sparkle", {
        width: `${s}px`,
        height: `${s}px`,
        left: `${2 + Math.random() * 96}%`,
        top: `${4 + Math.random() * 80}%`,
        animationDelay: `${-Math.random() * 3.2}s`,
        animationDuration: `${2.4 + Math.random() * 1.6}s`,
      });
    }
  }

  if (sunset) {
    for (let i = 0; i < 42; i += 1) {
      const s = 3 + Math.random() * 4.5;
      const c = SUNSET_COLORS[i % SUNSET_COLORS.length];
      spawnGlowParticle(sunset, "sky-glow__ember", {
        width: `${s}px`,
        height: `${s}px`,
        left: `${2 + Math.random() * 96}%`,
        top: `${10 + Math.random() * 80}%`,
        background: c.bg,
        boxShadow: `0 0 10px 3px ${c.glow}, 0 0 22px 7px ${c.halo}`,
        animationDuration: `${7 + Math.random() * 5}s, ${2.4 + Math.random() * 2.2}s`,
        animationDelay: `${-Math.random() * 9}s, ${-Math.random() * 3}s`,
      });
    }
  }

  if (rays) {
    for (let i = 0; i < 8; i += 1) {
      const r = -18 + i * 5.5;
      const ray = spawnGlowParticle(rays, "sky-glow__ray", {
        left: `${4 + i * 12}%`,
        animationDelay: `${-i * 1.1}s`,
        transform: `rotate(${r}deg)`,
      });
      ray.style.setProperty("--r", `${r}deg`);
    }
  }
}

function setGlowMoods(h: number, day: number, dusk: number, night: number) {
  if (!skyEls?.glow) return;
  const boost = (v: number) => Math.min(1, Math.pow(Math.max(0, v), 0.65) * 1.15);
  const dawn = h < 12 ? dusk : 0;
  const sunset = h >= 12 ? dusk : 0;
  const root = skyEls.glow.style;
  root.setProperty("--fx-night", boost(night).toFixed(3));
  root.setProperty("--fx-dawn", boost(dawn).toFixed(3));
  root.setProperty("--fx-noon", boost(day).toFixed(3));
  root.setProperty("--fx-sunset", boost(sunset).toFixed(3));
}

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

  // Portrait glow: darker teal at midday, dark orange at dusk, deep navy at night
  const dayA = [34, 98, 95]; // darker #3E9E99
  const dayB = [18, 58, 56];
  const duskA = [156, 72, 28];
  const duskB = [98, 40, 36];
  const nightA = [28, 36, 58];
  const nightB = [8, 12, 24];
  const mix3 = (a: number[], b: number[], c: number[]) =>
    [0, 1, 2].map((i) =>
      Math.round(a[i] * w[0] + b[i] * w[1] + c[i] * w[2])
    );
  const g1 = mix3(dayA, duskA, nightA);
  const g2 = mix3(dayB, duskB, nightB);
  root.setProperty("--about-glow", `rgb(${g1.join(",")})`);
  root.setProperty("--about-glow-2", `rgb(${g2.join(",")})`);
  root.setProperty(
    "--about-glow-strength",
    (0.82 + 0.14 * (w[0] + w[1])).toFixed(2)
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
  setGlowMoods(h, w[0], w[1], w[2]);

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
  const glow = useRef<HTMLDivElement>(null);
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
      !moon.current ||
      !glow.current
    )
      return;
    populateSkyGlow(glow.current);
    skyEls = {
      l0: l0.current,
      l1: l1.current,
      l2: l2.current,
      sun: sun.current,
      moon: moon.current,
      glow: glow.current,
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
        <div className="sky-sim__card glass-card">
          <div className="sky-sim__meta">
            <p className="eyebrow sky-sim__eyebrow">Sky</p>
            <span id="t" className="sky-sim__time">
              {clockLabel}
            </span>
          </div>

          <div id="clock" className="sky-sim__clock">
            <input
              id="s"
              className="sky-sim__slider"
              type="range"
              min={0}
              max={1439}
              value={slider}
              aria-label="Time of day"
              onChange={(e) => {
                setPlaying(false);
                manualMode = true;
                const v = +e.target.value;
                setSlider(v);
                applyHour(v / 60);
              }}
            />
          </div>

          <div className="sky-sim__actions">
            <button
              type="button"
              id="play"
              className="sky-sim__btn"
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              id="live"
              className="sky-sim__btn"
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
      <div className="sky-glow" ref={glow} aria-hidden>
        <div className="sky-glow__mood" data-mood="night" />
        <div className="sky-glow__mood" data-mood="dawn" />
        <div className="sky-glow__rays" data-rays />
        <div className="sky-glow__mood" data-mood="noon" />
        <div className="sky-glow__mood" data-mood="sunset" />
      </div>
      <div id="tint" aria-hidden />
      <div id="vig" aria-hidden />
    </>
  );
}
