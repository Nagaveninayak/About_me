import Image from "next/image";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ElementType,
} from "react";
import { ABOUT_SECTIONS } from "@/constants/AboutConstants";

type KineticProps = {
  text: string;
  as?: ElementType;
  className?: string;
  mode?: "chars" | "words";
  replayKey: string | number;
};

function KineticText({
  text,
  as: Tag = "p",
  className = "",
  mode = "words",
  replayKey,
}: KineticProps) {
  const tokens = useMemo(() => {
    if (mode === "chars") {
      return Array.from(text).map((char, index) => ({
        key: `${index}-${char}`,
        value: char === " " ? "\u00A0" : char,
        animate: char !== " ",
        index,
      }));
    }

    let wordIndex = 0;
    return text.split(/(\s+)/).map((token, index) => {
      const isSpace = /^\s+$/.test(token);
      const current = wordIndex;
      if (!isSpace) wordIndex += 1;
      return {
        key: `${index}-${token}`,
        value: token,
        animate: !isSpace,
        index: current,
      };
    });
  }, [mode, text]);

  return (
    <Tag className={`kinetic-line ${className}`} key={`${replayKey}-${text}`}>
      {tokens.map((token) =>
        token.animate ? (
          <span
            key={token.key}
            className="kinetic-unit"
            style={{ ["--i" as string]: token.index }}
          >
            {token.value}
          </span>
        ) : (
          <span key={token.key}>{token.value}</span>
        )
      )}
    </Tag>
  );
}

const SCROLL_DEADBAND = 2;
const AUTO_PATH_DELAY_MS = 5000;

export function About_Me() {
  const sections = ABOUT_SECTIONS;
  const lastIndex = sections.length - 1;
  const pathIndex = Math.max(
    0,
    sections.findIndex((section) => section.id === "path")
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [replayTick, setReplayTick] = useState(0);
  const [passThrough, setPassThrough] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);
  const syncingFromClick = useRef(false);
  const lastScrollTop = useRef(0);
  const scrollDirection = useRef<"up" | "down">("down");
  const reachedSecond = useRef(false);
  const passThroughRef = useRef(false);
  const activeIndexRef = useRef(0);
  const autoPathConsumed = useRef(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    if (activeIndex >= lastIndex) reachedSecond.current = true;
    if (activeIndex === 0) {
      reachedSecond.current = false;
      if (passThroughRef.current) {
        passThroughRef.current = false;
        setPassThrough(false);
      }
    }
  }, [activeIndex, lastIndex]);

  const setPass = useCallback((next: boolean) => {
    if (passThroughRef.current === next) return;
    passThroughRef.current = next;
    setPassThrough(next);
  }, []);

  const syncPanelHeights = useCallback(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const height = scroller.clientHeight;
    panelRefs.current.forEach((panel) => {
      if (!panel) return;
      panel.style.height = `${height}px`;
      panel.style.minHeight = `${height}px`;
    });
  }, []);

  const goTo = useCallback(
    (index: number, options?: { fromAuto?: boolean }) => {
      if (!options?.fromAuto) autoPathConsumed.current = true;
      const next = Math.max(0, Math.min(lastIndex, index));
      setPass(false);
      setActiveIndex(next);
      setReplayTick((tick) => tick + 1);
      const scroller = scrollRef.current;
      if (!scroller) return;
      syncPanelHeights();
      const top = next * scroller.clientHeight;
      syncingFromClick.current = true;
      scroller.scrollTo({
        top,
        behavior: reduceMotion ? "auto" : "smooth",
      });
      window.setTimeout(() => {
        // Hard-snap so neighboring panels never peek through.
        scroller.scrollTo({
          top: next * scroller.clientHeight,
          behavior: "auto",
        });
        syncingFromClick.current = false;
      }, reduceMotion ? 0 : 420);
    },
    [lastIndex, reduceMotion, setPass, syncPanelHeights]
  );

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    syncPanelHeights();
    const observer = new ResizeObserver(() => {
      const index = activeIndexRef.current;
      syncPanelHeights();
      scroller.scrollTo({
        top: index * scroller.clientHeight,
        behavior: "auto",
      });
    });
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [sections.length, syncPanelHeights]);

  // First page load only: auto-advance to PATH after 5s if About wasn't scrolled.
  useEffect(() => {
    if (autoPathConsumed.current || pathIndex <= 0) return;

    const scroller = scrollRef.current;
    let timer = 0;

    const cancelAutoPath = () => {
      autoPathConsumed.current = true;
      window.clearTimeout(timer);
    };

    timer = window.setTimeout(() => {
      if (autoPathConsumed.current) return;
      if (activeIndexRef.current !== 0) {
        autoPathConsumed.current = true;
        return;
      }
      autoPathConsumed.current = true;
      goTo(pathIndex, { fromAuto: true });
    }, AUTO_PATH_DELAY_MS);

    const onScroll = () => {
      if (!scroller || scroller.scrollTop <= SCROLL_DEADBAND) return;
      cancelAutoPath();
    };

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < SCROLL_DEADBAND) return;
      cancelAutoPath();
    };

    scroller?.addEventListener("scroll", onScroll, { passive: true });
    scroller?.addEventListener("wheel", onWheel, { passive: true });

    return () => {
      window.clearTimeout(timer);
      scroller?.removeEventListener("scroll", onScroll);
      scroller?.removeEventListener("wheel", onWheel);
    };
  }, [goTo, pathIndex]);

  useEffect(() => {
    const scroller = scrollRef.current;
    const section = sectionRef.current;
    if (!scroller) return;

    const syncActiveFromScroll = () => {
      if (syncingFromClick.current) return;
      const page = Math.max(scroller.clientHeight, 1);
      const closest = Math.max(
        0,
        Math.min(lastIndex, Math.round(scroller.scrollTop / page))
      );
      setActiveIndex((prev) => {
        if (prev === closest) return prev;
        queueMicrotask(() => setReplayTick((tick) => tick + 1));
        return closest;
      });
    };

    // Direction from consecutive scroll positions (same idea as the snippet).
    const onScroll = () => {
      const currentY = scroller.scrollTop;
      const delta = currentY - lastScrollTop.current;
      if (Math.abs(delta) >= SCROLL_DEADBAND) {
        const nextDirection = delta > 0 ? "down" : "up";
        if (nextDirection !== scrollDirection.current) {
          scrollDirection.current = nextDirection;
        }
        lastScrollTop.current = currentY;
        if (nextDirection === "up") setPass(false);
      }
      syncActiveFromScroll();
    };

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < SCROLL_DEADBAND) return;

      const goingDown = event.deltaY > 0;
      scrollDirection.current = goingDown ? "down" : "up";

      // After the second panel, a mouse move unlocks page scroll.
      // Scrolling up reclaims the card so users can return to panel 1.
      if (passThroughRef.current) {
        if (!goingDown) {
          setPass(false);
          event.preventDefault();
          scroller.scrollBy({ top: event.deltaY });
        }
        return;
      }

      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      const atTop = scroller.scrollTop <= SCROLL_DEADBAND;
      const atBottom = scroller.scrollTop >= maxScroll - SCROLL_DEADBAND;

      if ((atBottom && goingDown) || (atTop && !goingDown)) {
        event.preventDefault();
        window.scrollBy({ top: event.deltaY, left: 0 });
      }
    };

    const onMouseMove = () => {
      if (reachedSecond.current || activeIndexRef.current >= lastIndex) {
        setPass(true);
      }
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });
    scroller.addEventListener("wheel", onWheel, { passive: false });
    section?.addEventListener("mousemove", onMouseMove, { passive: true });

    return () => {
      scroller.removeEventListener("scroll", onScroll);
      scroller.removeEventListener("wheel", onWheel);
      section?.removeEventListener("mousemove", onMouseMove);
    };
  }, [lastIndex, setPass]);

  // Keep wheel paging aligned to full panel heights.
  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;

    const onScrollEnd = () => {
      if (syncingFromClick.current || passThroughRef.current) return;
      const page = Math.max(scroller.clientHeight, 1);
      const closest = Math.max(
        0,
        Math.min(lastIndex, Math.round(scroller.scrollTop / page))
      );
      const top = closest * page;
      if (Math.abs(scroller.scrollTop - top) > 1) {
        scroller.scrollTo({ top, behavior: "auto" });
      }
    };

    scroller.addEventListener("scrollend", onScrollEnd);
    return () => scroller.removeEventListener("scrollend", onScrollEnd);
  }, [lastIndex]);

  return (
    <section
      ref={sectionRef}
      className="about-me glass-card my-5"
      aria-label="About me"
    >
      <div
        className="about-me__switcher"
        role="tablist"
        aria-label="About sections"
      >
        {sections.map((section, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={section.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`about-me__tab ${isActive ? "is-active" : ""}`}
              onClick={() => goTo(index)}
            >
              {section.label}
            </button>
          );
        })}
        <div className="about-me__arrows">
          <button
            type="button"
            className="about-me__arrow"
            aria-label="Previous section"
            disabled={activeIndex === 0}
            onClick={() => goTo(activeIndex - 1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="about-me__arrow"
            aria-label="Next section"
            disabled={activeIndex === lastIndex}
            onClick={() => goTo(activeIndex + 1)}
          >
            ›
          </button>
        </div>
      </div>

      <div
        className={`about-me__flow${passThrough ? " is-pass-through" : ""}`}
        ref={scrollRef}
      >
        {sections.map((section, index) => {
          const isActive = index === activeIndex;
          const replayKey = isActive
            ? `${section.id}-${replayTick}`
            : section.id;

          return (
            <article
              key={section.id}
              className={`about-me__panel ${isActive ? "is-active" : ""}`}
              ref={(node) => {
                panelRefs.current[index] = node;
              }}
            >
              <div className="about-me__stage">
                <figure
                  className={`about-me__float about-me__float--${section.float}`}
                  style={{
                    ["--about-mask" as string]: `url(${section.image.src})`,
                  }}
                >
                  <span className="about-me__float-tone" aria-hidden="true" />
                  <Image
                    src={section.image}
                    alt={section.imageAlt}
                    className="about-me__float-img"
                    sizes="(max-width: 768px) 48vw, 300px"
                    priority={index === 0}
                  />
                </figure>

                <div className="about-me__copy">
                  <KineticText
                    as="p"
                    className="about-me__eyebrow tod-muted"
                    text={section.eyebrow}
                    mode="words"
                    replayKey={replayKey}
                  />
                  <KineticText
                    as="h2"
                    className="about-me__title tod-heading"
                    text={section.title}
                    mode="chars"
                    replayKey={replayKey}
                  />
                  {section.paragraphs.map((paragraph) => (
                    <KineticText
                      key={paragraph}
                      as="p"
                      className="about-me__body tod-muted"
                      text={paragraph}
                      mode="words"
                      replayKey={replayKey}
                    />
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
