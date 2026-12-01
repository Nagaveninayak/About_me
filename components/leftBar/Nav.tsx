import { useEffect, useRef } from "react";

export type LeftBarWaypoint = {
  id: string;
  label: string;
  targetId: string;
};

const DEFAULT_WAYPOINTS: LeftBarWaypoint[] = [
  { id: "1", label: "About me", targetId: "about" },
  { id: "2", label: "Projects", targetId: "projects" },
  { id: "3", label: "Skills", targetId: "skills" },
  { id: "4", label: "Contact", targetId: "contact" },
];

type LeftBarNavProps = {
  waypoints?: LeftBarWaypoint[];
};

/**
 * Winding journey trail matching bg-cycle.html structure + lighting.
 * Labels keep About / Projects / Skills / Contact waypoints.
 */
export function Nav({ waypoints = DEFAULT_WAYPOINTS }: LeftBarNavProps) {
  const trailRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const trackRef = useRef<SVGPathElement>(null);
  const progRef = useRef<SVGPathElement>(null);
  const heroRef = useRef<SVGGElement>(null);
  const stopRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const secs = waypoints
      .map((w) => document.getElementById(w.targetId))
      .filter((el): el is HTMLElement => !!el);
    const trail = trailRef.current;
    const svg = svgRef.current;
    const track = trackRef.current;
    const prog = progRef.current;
    const hero = heroRef.current;
    if (!trail || !svg || !track || !prog || !hero || secs.length < 2) return;

    let nodes: { x: number; y: number }[] = [];
    let nl: number[] = [];
    let Lt = 1;
    let raf = 0;

    const build = () => {
      const H = Math.round(Math.min(window.innerHeight * 0.62, 460));
      const Wd = 64;
      const n = secs.length;
      trail.style.setProperty("--h", `${H}px`);
      svg.setAttribute("viewBox", `0 0 ${Wd} ${H}`);
      svg.setAttribute("width", String(Wd));
      svg.setAttribute("height", String(H));

      nodes = secs.map((_, i) => ({
        x: i % 2 ? 44 : 20,
        y: 14 + (i * (H - 28)) / (n - 1),
      }));

      let d = `M${nodes[0].x} ${nodes[0].y}`;
      for (let i = 1; i < n; i++) {
        const a = nodes[i - 1];
        const b = nodes[i];
        const m = (a.y + b.y) / 2;
        d += ` C${a.x} ${m} ${b.x} ${m} ${b.x} ${b.y}`;
      }
      track.setAttribute("d", d);
      prog.setAttribute("d", d);
      Lt = track.getTotalLength();
      prog.style.strokeDasharray = String(Lt);

      nl = [];
      let l = 0;
      nodes.forEach((nd) => {
        while (l < Lt && track.getPointAtLength(l).y < nd.y - 0.5) l += 1;
        nl.push(l);
      });

      stopRefs.current.forEach((li, i) => {
        if (!li || !nodes[i]) return;
        li.style.left = `${nodes[i].x}px`;
        li.style.top = `${nodes[i].y}px`;
        li.style.setProperty("--x", `${nodes[i].x}px`);
      });
      update();
    };

    const update = () => {
      if (!nl.length) return;
      const t = window.scrollY + window.innerHeight * 0.45;
      const tops = secs.map(
        (s) => s.getBoundingClientRect().top + window.scrollY
      );
      let i = 0;
      while (i < tops.length - 1 && t >= tops[i + 1]) i++;
      const f =
        i < tops.length - 1
          ? Math.min(1, Math.max(0, (t - tops[i]) / (tops[i + 1] - tops[i])))
          : 0;
      const len =
        i >= nl.length - 1 ? nl[nl.length - 1] : nl[i] + (nl[i + 1] - nl[i]) * f;
      prog.style.strokeDashoffset = String(Lt - len);
      const pt = track.getPointAtLength(len);
      hero.setAttribute("transform", `translate(${pt.x} ${pt.y})`);

      stopRefs.current.forEach((li, k) => {
        if (!li) return;
        // Toggle on every update so scrolling up dims again
        li.classList.toggle("done", k <= i);
        li.classList.toggle("now", k === i);
      });
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", build);
    build();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", build);
    };
  }, [waypoints]);

  const scrollTo = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const offsetTop =
      el.getBoundingClientRect().top + window.pageYOffset - 50;
    window.scrollTo({ top: offsetTop, behavior: "smooth" });
  };

  return (
    <aside id="trail" ref={trailRef} aria-label="Journey progress">
      <svg id="tsvg" ref={svgRef}>
        <path id="track" ref={trackRef} />
        <path id="prog" ref={progRef} />
        <g id="hero" ref={heroRef}>
          <circle r="13" />
          <circle r="5.5" />
        </g>
      </svg>
      <ol id="stops">
        {waypoints.map((w, index) => (
          <li
            key={w.targetId}
            ref={(el) => {
              stopRefs.current[index] = el;
            }}
          >
            <a
              href={`#${w.targetId}`}
              aria-label={w.label}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(w.targetId);
              }}
            >
              {w.id}
            </a>
            <span>{w.label}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
}

export default Nav;
