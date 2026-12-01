import React, { useEffect, useRef, useState } from "react";
import {
  SKILL_CATEGORIES,
  SKILL_CATEGORY_COLORS,
  SKILL_CROSS_LINKS,
} from "./skillsGraphData";

type GraphNode = {
  id: string;
  cat: string;
  hub: boolean;
  r: number;
  a?: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

type GraphEdge = {
  a: GraphNode;
  b: GraphNode;
  L: number;
};

/**
 * Static Obsidian-style skills constellation.
 * Layout is force-settled once, then frozen (no continuous physics).
 */
export function SkillsGraph() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [detail, setDetail] = useState(
    "Click a star to see its connections. Drag to rearrange."
  );
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState<string | null>(null);

  const stateRef = useRef({
    W: 0,
    H: 0,
    dpr: 1,
    N: [] as GraphNode[],
    E: [] as GraphEdge[],
    byId: {} as Record<string, GraphNode>,
    hover: null as GraphNode | null,
    drag: null as GraphNode | null,
    sel: null as GraphNode | null,
    cat: null as string | null,
    q: "",
    vis: false,
    col: ["#fff", "rgba(255,255,255,.3)", 0] as [string, string, number],
    moved: false,
    stars: [] as { x: number; y: number; p: number; s: number }[],
    sd: 7,
    drawC: 0,
  });

  useEffect(() => {
    stateRef.current.cat = activeCat;
  }, [activeCat]);

  useEffect(() => {
    stateRef.current.q = query.trim();
  }, [query]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const cx = cv.getContext("2d");
    if (!cx) return;
    const S = stateRef.current;
    const cats = Object.keys(SKILL_CATEGORIES);
    const COL = SKILL_CATEGORY_COLORS;
    const DATA = SKILL_CATEGORIES;

    const rnd = () => {
      S.sd = (S.sd * 16807) % 2147483647;
      return S.sd / 2147483647;
    };

    const hubs = cats.map((c, i) => {
      const a = (i / cats.length) * Math.PI * 2;
      return { id: c, cat: c, hub: true, r: 11, a };
    });

    let alpha = 1;

    const init = () => {
      S.N = [];
      S.E = [];
      S.byId = {};
      hubs.forEach((hb) => {
        const o: GraphNode = {
          ...hb,
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
        };
        S.N.push(o);
        S.byId[o.id] = o;
      });
      cats.forEach((c) =>
        DATA[c].forEach((s) => {
          const o: GraphNode = {
            id: s,
            cat: c,
            hub: false,
            r: 5.5,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
          };
          S.N.push(o);
          S.byId[s] = o;
          S.E.push({ a: S.byId[c], b: o, L: 88 });
        })
      );
      SKILL_CROSS_LINKS.forEach(([a, b]) => {
        if (S.byId[a] && S.byId[b]) {
          S.E.push({ a: S.byId[a], b: S.byId[b], L: 70 });
        }
      });
      size(true);
    };

    const tickSim = () => {
      const n = S.N.length;
      const k = alpha;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const a = S.N[i];
          const b = S.N[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let d2 = dx * dx + dy * dy || 1;
          if (d2 > 110000) continue;
          const f = (6200 / d2) * k;
          const d = Math.sqrt(d2);
          dx /= d;
          dy /= d;
          a.vx -= dx * f;
          a.vy -= dy * f;
          b.vx += dx * f;
          b.vy += dy * f;
        }
      }
      S.E.forEach((e) => {
        const dx = e.b.x - e.a.x;
        const dy = e.b.y - e.a.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const f = (d - e.L) * 0.035 * k;
        const fx = (dx / d) * f;
        const fy = (dy / d) * f;
        e.a.vx += fx;
        e.a.vy += fy;
        e.b.vx -= fx;
        e.b.vy -= fy;
      });
      S.N.forEach((o) => {
        o.vx += (S.W / 2 - o.x) * 0.0022 * k;
        o.vy += (S.H / 2 - o.y) * 0.0026 * k;
        if (o === S.drag) {
          o.vx = o.vy = 0;
          return;
        }
        o.vx *= 0.82;
        o.vy *= 0.82;
        o.x = Math.min(S.W - 50, Math.max(50, o.x + o.vx));
        o.y = Math.min(S.H - 30, Math.max(24, o.y + o.vy));
      });
      alpha = Math.max(0.04, alpha * 0.992);
    };

    const settle = () => {
      alpha = 1;
      for (let i = 0; i < 700; i++) tickSim();
      alpha = 0;
    };

    const size = (first?: boolean) => {
      const r = cv.getBoundingClientRect();
      if (!r.width) return;
      const ow = S.W;
      const oh = S.H;
      S.W = r.width;
      S.H = r.height;
      S.dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = S.W * S.dpr;
      cv.height = S.H * S.dpr;
      cx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      S.N.forEach((o) => {
        if (first || !ow) {
          const hb = S.byId[o.cat];
          const a = hb?.a || 0;
          const R = Math.min(S.W, S.H) * 0.36;
          o.x =
            S.W / 2 +
            Math.cos(a) * R * (o.hub ? 1 : 1.15) +
            (rnd() - 0.5) * 60;
          o.y =
            S.H / 2 +
            Math.sin(a) * R * 0.85 * (o.hub ? 1 : 1.15) +
            (rnd() - 0.5) * 60;
        } else {
          o.x *= S.W / ow;
          o.y *= S.H / oh;
        }
      });
      if (first || !ow) settle();
    };

    const nb = (o: GraphNode) => {
      const s = new Set<GraphNode>([o]);
      S.E.forEach((e) => {
        if (e.a === o) s.add(e.b);
        if (e.b === o) s.add(e.a);
      });
      return s;
    };

    S.stars = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      p: Math.random() * 6,
      s: Math.random() * 1.2 + 0.3,
    }));

    const draw = (t: number) => {
      cx.clearRect(0, 0, S.W, S.H);
      if (!S.drawC || t - S.drawC > 200) {
        const cs = getComputedStyle(document.documentElement);
        S.col = [
          cs.getPropertyValue("--text").trim() || "#fff",
          cs.getPropertyValue("--border").trim() || "rgba(255,255,255,.3)",
          +(cs.getPropertyValue("--glow") || 0),
        ];
        S.drawC = t;
      }
      cx.fillStyle = "#fff";
      S.stars.forEach((s) => {
        cx.globalAlpha = 0.22;
        cx.fillRect(s.x * S.W, s.y * S.H, s.s, s.s);
      });
      const focus = S.sel;
      const fs = focus ? nb(focus) : null;
      const ql = S.q.toLowerCase();
      const on = (o: GraphNode) =>
        (!S.cat || o.cat === S.cat) &&
        (!ql || o.id.toLowerCase().includes(ql)) &&
        (!fs || fs.has(o));

      S.E.forEach((e) => {
        const hot = !!(focus && (e.a === focus || e.b === focus));
        const ok =
          (!S.cat || e.a.cat === S.cat || e.b.cat === S.cat) && (!fs || hot);
        cx.globalAlpha = hot ? 0.95 : ok ? 0.5 : 0.08;
        const colorNode = focus?.hub
          ? focus
          : e.b.hub
          ? e.b
          : e.a.hub
          ? e.a
          : e.a;
        cx.strokeStyle = hot ? COL[colorNode.cat] : S.col[1];
        cx.lineWidth = hot ? 1.6 : 1;
        cx.beginPath();
        cx.moveTo(e.a.x, e.a.y);
        cx.lineTo(e.b.x, e.b.y);
        cx.stroke();
      });

      cx.textAlign = "center";
      S.N.forEach((o) => {
        const ok = on(o);
        const c = COL[o.cat];
        cx.globalAlpha = ok ? 1 : 0.14;
        cx.shadowColor = c;
        cx.shadowBlur = ok ? (o.hub ? 16 : 8) + 14 * S.col[2] : 0;
        cx.fillStyle = c;
        cx.beginPath();
        cx.arc(
          o.x,
          o.y,
          o.r + (o === focus || o === S.hover ? 2.5 : 0),
          0,
          Math.PI * 2
        );
        cx.fill();
        cx.shadowBlur = 0;
        if (o.hub) {
          cx.strokeStyle = c;
          cx.globalAlpha = ok ? 0.5 : 0.1;
          cx.lineWidth = 1;
          cx.beginPath();
          cx.arc(o.x, o.y, o.r + 5, 0, Math.PI * 2);
          cx.stroke();
        }
        cx.globalAlpha = ok ? (o.hub || focus ? 1 : 0.78) : 0.14;
        cx.fillStyle = S.col[0];
        cx.font = `${o.hub ? "700 13px" : "11px"} Inter,system-ui,sans-serif`;
        cx.fillText(o.id, o.x, o.y + o.r + 13);
      });
      cx.globalAlpha = 1;
    };

    let raf = 0;
    const loop = (t: number) => {
      if (S.vis) draw(t);
      raf = requestAnimationFrame(loop);
    };

    const pos = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };

    const hit = (x: number, y: number) => {
      let b: GraphNode | null = null;
      let bd = 1e9;
      S.N.forEach((o) => {
        const d = Math.hypot(o.x - x, o.y - y);
        if (d < o.r + 9 && d < bd) {
          b = o;
          bd = d;
        }
      });
      return b;
    };

    const detailOf = (o: GraphNode | null) => {
      if (!o) {
        setDetail("Click a star to see its connections. Drag to rearrange.");
        return;
      }
      const linked = Array.from(nb(o))
        .filter((x) => x !== o)
        .map((x) => x.id)
        .join(", ");
      if (o.hub) {
        setDetail(
          `${o.id} · category · ${DATA[o.id]?.length ?? 0} skills`
        );
      } else {
        setDetail(`${o.id} · ${o.cat} · linked to: ${linked}`);
      }
    };

    const onMove = (e: PointerEvent) => {
      const [x, y] = pos(e);
      if (S.drag) {
        S.drag.x = Math.min(S.W - 50, Math.max(50, x));
        S.drag.y = Math.min(S.H - 30, Math.max(24, y));
        S.moved = true;
        return;
      }
      S.hover = hit(x, y);
      cv.style.cursor = S.hover ? "pointer" : "default";
    };

    const onDown = (e: PointerEvent) => {
      const [x, y] = pos(e);
      const o = hit(x, y);
      if (o) {
        S.drag = o;
        S.moved = false;
        cv.setPointerCapture(e.pointerId);
        cv.style.cursor = "grabbing";
      }
    };

    const onUp = () => {
      if (S.drag) {
        if (!S.moved) {
          S.sel = S.sel === S.drag ? null : S.drag;
          detailOf(S.sel);
        }
        S.drag = null;
      } else if (S.sel) {
        S.sel = null;
        detailOf(null);
      }
    };

    const onLeave = () => {
      if (!S.drag) S.hover = null;
    };

    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver((es) => {
      S.vis = !!es[0]?.isIntersecting;
      if (S.vis) size();
    });
    io.observe(cv);

    const onResize = () => size();
    window.addEventListener("resize", onResize);

    init();
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const categories = ["All", ...Object.keys(SKILL_CATEGORIES)];

  return (
    <div className="skills-graph" ref={wrapRef}>
      <div className="skills-graph__tools">
        <input
          className="skills-graph__search"
          type="search"
          placeholder="Search a skill"
          aria-label="Search a skill"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="skills-graph__cats">
          {categories.map((c) => {
            const on = (c === "All" && !activeCat) || c === activeCat;
            return (
              <button
                key={c}
                type="button"
                className={on ? "on" : undefined}
                style={
                  c !== "All"
                    ? ({ ["--c" as string]: SKILL_CATEGORY_COLORS[c] } as React.CSSProperties)
                    : undefined
                }
                onClick={() => setActiveCat(c === "All" ? null : c)}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>
      <div className="skills-graph__wrap">
        <canvas ref={canvasRef} id="skills-graph-canvas" />
      </div>
      <p className="skills-graph__detail">{detail}</p>
    </div>
  );
}
