"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, Maximize2, Minimize2 } from "lucide-react";
import { attachWaterRipples, localSceneHour } from "./waterRipples";
import { inletLighting } from "./inletLighting";
import pocketInlet from "./inlet-pocket.webp";
import wideInlet from "./inlet-wide.webp";
import WelcomeEntry from "./WelcomeEntry";
import { HOME_POSITION_KEY, isHomeReturnNavigation, readHomePosition, type HomePosition } from "@/lib/homeReturn";

// This module stays loaded during client-side navigation, but resets on a reload.
let homeVisitedInDocument = false;
let lastHomePosition: HomePosition | null = null;

// A cached home route can retain an earlier fragment before the latest destination.
function homeSection() {
  return window.location.hash.split("#").at(-1) ?? "";
}

function saveHomePosition() {
  try { if (lastHomePosition) sessionStorage.setItem(HOME_POSITION_KEY, JSON.stringify(lastHomePosition)); } catch { /* Storage is optional. */ }
}

export default function Ocean() {
  const stage = useRef<HTMLElement>(null);
  const wheelUntil = useRef(-Infinity);
  const still = useRef<HTMLImageElement>(null);
  const ripples = useRef<HTMLCanvasElement>(null);
  const waterScene = useRef<ReturnType<typeof attachWaterRipples> | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [introFinished, setIntroFinished] = useState(false);
  const [welcomeReady, setWelcomeReady] = useState(false);
  const [intro, setIntro] = useState<"pending" | "playing" | "leaving" | "done">("pending");
  const [phase, setPhase] = useState<"open" | "settling" | "settled">("open");
  const [restoring, setRestoring] = useState(false);
  const [returnVisit, setReturnVisit] = useState(false);
  const expanded = phase === "open";

  const sectionReturn = useRef<(() => void) | null>(null);

  // The expanded banner hides the rest of the document. Mount the settled
  // layout before paint so the browser never displays the top on return.
  useLayoutEffect(() => {
    const hash = homeSection();
    if (hash !== "about" && !homeVisitedInDocument && !isHomeReturnNavigation()) return;
    // About always starts at the top, even when a previous section was saved.
    const saved: HomePosition | null = hash === "about"
      ? { section: "about", top: 0 }
      : lastHomePosition ?? readHomePosition();
    if (!saved || !saved.section ||
        (hash !== "about" && saved.section !== "beyond-code" && saved.section !== "blog") ||
        (hash && hash !== saved.section)) return;

    const section = document.getElementById(saved.section);
    const main = stage.current?.closest("main");
    if (!section || !main) return;

    const offset = saved.viewportTop;

    homeVisitedInDocument = true;
    setReturnVisit(true);
    setIntro("done");
    setPhase("settled");
    setRestoring(true);

    // ResizeObserver runs after layout and before paint, including the first
    // layout and any size changes from sections mounting above the target section.
    const alignSection = () => {
      const delta = typeof offset === "number"
        ? section.getBoundingClientRect().top - offset
        : saved.top - window.scrollY;
      if (Math.abs(delta) > .5) window.scrollBy({ top: delta, behavior: "instant" });
    };
    sectionReturn.current = alignSection;
    if (hash === "about") {
      const frame = requestAnimationFrame(() => setRestoring(false));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new ResizeObserver(alignSection);
    observer.observe(main);
    // A section above the target can resize while the total page height stays fixed.
    for (const sibling of main.children) {
      if (sibling === section) break;
      observer.observe(sibling);
    }
    // Re-align in the same task when async content changes above the origin.
    const changes = new MutationObserver(alignSection);
    const stats = main.querySelector("#open-source");
    if (stats) changes.observe(stats, { childList: true, subtree: true });
    if (saved.section === "beyond-code") {
      const skills = main.querySelector("#skills");
      if (skills) changes.observe(skills, { childList: true, subtree: true });
    }
    const events = new AbortController();
    // History navigation can reset the scroll after layout without resizing main.
    window.addEventListener("scroll", alignSection, { passive: true, signal: events.signal });
    const stop = () => {
      observer.disconnect();
      changes.disconnect();
      events.abort();
      clearTimeout(timer);
    };
    const finish = () => {
      stop();
      setRestoring(false);
    };
    const timer = window.setTimeout(finish, 950);
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
      window.addEventListener(event, finish, { passive: true, signal: events.signal });
    }
    return stop;
  }, []);

  useLayoutEffect(() => {
    if (restoring && phase === "settled") sectionReturn.current?.();
  }, [restoring, phase]);

  useEffect(() => {
    if (sectionReturn.current) return;
    let restoreFrame = 0;
    let restoreTimer = 0;
    let finalRestoreTimer = 0;
    const cancelRestore = () => {
      clearTimeout(restoreTimer);
      clearTimeout(finalRestoreTimer);
      setRestoring(false);
    };
    const frame = requestAnimationFrame(() => {
      const hash = homeSection();
      const returning = homeVisitedInDocument || isHomeReturnNavigation();
      homeVisitedInDocument = true;
      if (returning && !lastHomePosition) lastHomePosition = readHomePosition();
      if (!returning) {
        lastHomePosition = null;
        try { sessionStorage.removeItem(HOME_POSITION_KEY); } catch { /* Storage is optional. */ }
      }
      if (returning) setReturnVisit(true);
      if (returning || window.location.hash || window.matchMedia("(prefers-reduced-motion: reduce)").matches) setIntro("done");
      else setIntro("playing");

      const saved = returning && lastHomePosition && (!hash || hash === lastHomePosition.section) ? lastHomePosition : null;
      if (saved) {
        setRestoring(true);
        setPhase("settled");
        restoreFrame = requestAnimationFrame(() => {
          window.scrollTo({ top: saved.top, behavior: "instant" });
          // Next can apply its own hash scroll after the home page mounts.
          restoreTimer = window.setTimeout(() => window.scrollTo({ top: saved.top, behavior: "instant" }), 200);
          finalRestoreTimer = window.setTimeout(() => {
            window.scrollTo({ top: saved.top, behavior: "instant" });
            setRestoring(false);
          }, 950);
          window.addEventListener("wheel", cancelRestore, { once: true, passive: true });
          window.addEventListener("touchstart", cancelRestore, { once: true, passive: true });
          window.addEventListener("pointerdown", cancelRestore, { once: true, passive: true });
          window.addEventListener("keydown", cancelRestore, { once: true });
        });
      } else if (hash) {
        setPhase("settled");
        restoreFrame = requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ behavior: "instant" }));
      } else if (returning) {
        // A direct visit to a detail page has no saved home position. The
        // portfolio must still open so its sections can render on return.
        setRestoring(true);
        setPhase("settled");
        restoreTimer = window.setTimeout(() => setRestoring(false), 200);
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    });
    return () => {
      cancelAnimationFrame(frame); cancelAnimationFrame(restoreFrame); clearTimeout(restoreTimer); clearTimeout(finalRestoreTimer);
      window.removeEventListener("wheel", cancelRestore); window.removeEventListener("touchstart", cancelRestore);
      window.removeEventListener("pointerdown", cancelRestore); window.removeEventListener("keydown", cancelRestore);
    };
  }, []);

  useEffect(() => {
    if (intro !== "playing" || !welcomeReady) return;
    const timer = window.setTimeout(() => setIntroFinished(true), 6200);
    return () => clearTimeout(timer);
  }, [intro, welcomeReady]);

  useEffect(() => {
    if (intro !== "playing" || !introFinished || !sceneReady) return;
    const frame = requestAnimationFrame(() => setIntro("leaving"));
    return () => cancelAnimationFrame(frame);
  }, [intro, introFinished, sceneReady]);

  useEffect(() => {
    if (intro !== "leaving") return;
    const timer = window.setTimeout(() => setIntro("done"), 800);
    return () => clearTimeout(timer);
  }, [intro]);

  function change(open: boolean) {
    window.scrollTo({ top: 0, behavior: "instant" });
    setPhase(open ? "open" : "settling");
  }

  useEffect(() => {
    if (phase !== "settling" || !stage.current) return;
    const banner = stage.current;
    let active = true;
    async function finish() {
      // Reading animations flushes pending styles, including reduced-motion rules.
      while (active) {
        const transitions = [...banner.getAnimations(), ...banner.querySelector(".water-frame")!.getAnimations()]
          .filter(animation => animation.pending || animation.playState === "running");
        if (!transitions.length) break;
        await Promise.allSettled(transitions.map(animation => animation.finished));
      }
      if (active) setPhase("settled");
    }
    const frame = requestAnimationFrame(finish);
    return () => { active = false; cancelAnimationFrame(frame); };
  }, [phase]);

  useEffect(() => {
    if (!still.current || !ripples.current) return;
    let mounted = true;
    const image = still.current;
    const fallback = () => {
      void image.decode().catch(() => {}).then(() => { if (mounted) setSceneReady(true); });
    };
    const water = attachWaterRipples(image, ripples.current, (active, available) => {
      if (active) setSceneReady(true);
      else if (!available) fallback();
    }, localSceneHour, true, { lighting: inletLighting, extendedPoster: true });
    waterScene.current = water;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || connection?.saveData) fallback();
    const fallbackTimer = window.setTimeout(fallback, 12000);
    const limitTimer = window.setTimeout(() => setSceneReady(true), 18000);
    const refresh = () => { if (!document.hidden) water?.refresh(); };
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      mounted = false;
      clearTimeout(fallbackTimer);
      clearTimeout(limitTimer);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      waterScene.current = null;
      water.dispose();
    };
  }, []);

  useEffect(() => {
    waterScene.current?.setPaused(intro === "pending" || intro === "playing");
  }, [intro]);

  useEffect(() => {
    if (phase !== "settled" || intro !== "done") return;
    let navigating = false;
    let navigationTimer = 0;
    let saveTimer = 0;
    const remember = () => {
      if (restoring || navigating || window.location.pathname !== "/") return;
      const focusLine = window.innerHeight * .35;
      const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
      const section = sections.find(element => {
        const rect = element.getBoundingClientRect();
        return rect.top <= focusLine && rect.bottom > focusLine;
      });
      lastHomePosition = { top: window.scrollY, section: section?.id ?? null };
      clearTimeout(saveTimer);
      saveTimer = window.setTimeout(saveHomePosition, 150);
    };
    const rememberDeparture = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href^="/projects"], a[href^="/blog/"], a[href^="/beyond-code"]');
      const card = event.target.closest(".project-circle-card.front");
      if ((!link || link.target === "_blank") && (!card || event.target.closest("a, button"))) return;
      remember();
      const section = event.target.closest<HTMLElement>("section[id]");
      lastHomePosition = {
        top: window.scrollY,
        section: section?.id ?? lastHomePosition?.section ?? null,
        viewportTop: section?.getBoundingClientRect().top,
      };
      clearTimeout(saveTimer);
      saveHomePosition();
      navigating = true;
      navigationTimer = window.setTimeout(() => { navigating = false; }, 1500);
    };
    remember();
    window.addEventListener("scroll", remember, { passive: true });
    document.addEventListener("click", rememberDeparture, true);
    return () => { clearTimeout(navigationTimer); clearTimeout(saveTimer); saveHomePosition(); window.removeEventListener("scroll", remember); document.removeEventListener("click", rememberDeparture, true); };
  }, [phase, intro, restoring]);

  useEffect(() => {
    if (phase === "settling" || intro !== "done") return;
    let lastWheel = -Infinity;
    let beganAtTop = false;
    let upwardDistance = 0;
    let consumed = false;
    let touchY = 0;
    let touchAtTop = false;

    function wheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (event.timeStamp - lastWheel > 260) {
        beganAtTop = window.scrollY <= 0;
        upwardDistance = 0;
        consumed = false;
      }
      lastWheel = event.timeStamp;
      const open = event.deltaY < 0;
      if (!expanded && open && beganAtTop && window.scrollY <= 0) {
        event.preventDefault();
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
        upwardDistance += Math.min(100, -event.deltaY * unit);
      } else {
        upwardDistance = 0;
        if (window.scrollY > 0) beganAtTop = false;
      }
      if (event.timeStamp >= wheelUntil.current && !consumed && expanded !== open && (expanded || upwardDistance >= 160)) {
        event.preventDefault();
        consumed = true;
        wheelUntil.current = event.timeStamp + 180;
        change(open);
      } else if (consumed || event.timeStamp < wheelUntil.current) {
        event.preventDefault();
        wheelUntil.current = event.timeStamp + 180;
      }
    }
    function touchStart(event: TouchEvent) {
      touchY = event.touches[0].clientY;
      touchAtTop = window.scrollY <= 0;
    }
    function touchMove(event: TouchEvent) {
      if (event.touches.length !== 1) return;
      const dy = event.touches[0].clientY - touchY;
      if (expanded && dy < 0 && event.cancelable) event.preventDefault();
      if (!expanded && touchAtTop && dy > 0 && event.cancelable) event.preventDefault();
      if ((expanded && dy < -20) || (!expanded && touchAtTop && dy >= 90 && window.scrollY <= 0)) {
        if (event.cancelable) event.preventDefault();
        change(dy > 0);
      }
    }
    function key(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
          (event.target as Element).closest("button, input, textarea, select, [contenteditable=true]")) return;
      const down = ["ArrowDown", "PageDown", " "].includes(event.key);
      const up = ["ArrowUp", "PageUp", "Home"].includes(event.key);
      if ((expanded && down) || (!expanded && up && !event.repeat && window.scrollY <= 0)) {
        event.preventDefault();
        change(up);
      }
    }
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchstart", touchStart, { passive: true });
    window.addEventListener("touchmove", touchMove, { passive: false });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", touchStart);
      window.removeEventListener("touchmove", touchMove);
      window.removeEventListener("keydown", key);
    };
  }, [expanded, phase, intro]);

  return (
    <section ref={stage} data-phase={phase} className={`water-stage${expanded ? " water-expanded" : ""}${restoring ? " water-returning" : ""}${returnVisit ? " water-revisited" : ""}`} aria-label="Tidal inlet with interactive waves">
      {intro === "pending" ? <div className="welcome-entry" aria-hidden="true" /> : intro !== "done" && <WelcomeEntry leaving={intro === "leaving"} onSkip={() => setIntro("leaving")} onReady={setWelcomeReady} />}
      <div
        className="water-frame"
        onContextMenu={(event) => event.preventDefault()}
        onDragStart={(event) => event.preventDefault()}
      >
        <div className="water-scene">
          <picture>
          <source media="(max-width: 600px)" srcSet={pocketInlet.src} />
          <Image
            ref={still}
            className="water-image"
            draggable={false}
            src={wideInlet}
            alt="Gulls fly past wind-bent pines and a lighthouse. Beneath the waves, a school of silver fish swims between stands of kelp."
            preload
            unoptimized
          />
          </picture>
          <canvas ref={ripples} className="water-ripples" aria-hidden="true" />
        </div>
        <div className="water-controls">
          <div>
            <button disabled={phase === "settling"} onClick={() => change(!expanded)} aria-label={expanded ? "Enter portfolio" : "Expand ocean banner"}>{expanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}</button>
          </div>
        </div>
      </div>
      {expanded && intro === "done" && (
        <span className="water-entry-cue">
          <span>Scroll to explore</span>
          <ArrowDown size={18} strokeWidth={1.8} aria-hidden="true" />
        </span>
      )}
    </section>
  );
}
