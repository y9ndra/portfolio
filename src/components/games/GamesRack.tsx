"use client";
import { useRef, useState } from "react";
import cabinet from "./walnut-unit.webp";
import previews from "./previews.webp";
import { slidePoster } from "../bookshelf/slidePoster";
import { flushSync, preload } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { pcGames as games } from "./pcGames";
import { GameCard, GameSpine } from "./GameCard";
import { arrange, box, wallUnit as design } from "./layout";
import "../bookshelf/poster.css";
import "./rack.css";

const positions = arrange(design);
const num = (i: number) => String(i + 1).padStart(2, "0");

export default function GamesRack() {
  preload(cabinet.src, { as: "image", fetchPriority: "high" });
  preload(previews.src, { as: "image", fetchPriority: "low" });
  const [id, pick] = useState(0);
  const title = games[id].name;
  const start = useRef<number | null>(null);
  const swiped = useRef(false);
  const [showCard, setShowCard] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const source = useRef<HTMLElement | null>(null);
  const step = (n: number) => {
    pick((i) => (i + n + games.length) % games.length);
  };
  const browse = (n: number) => {
    if (showCard) slidePoster(dialog.current, n);
    step(n);
  };
  const shuffle = () =>
    step(1 + Math.floor(Math.random() * (games.length - 1)));
  function open(i: number, el: HTMLElement) {
    // Mount the cover before measuring the dialog for the opening animation.
    flushSync(() => {
      pick(i);
      setShowCard(true);

    });
    source.current = el;
    dialog.current!.showModal();
    animate(false);
  }
  function animate(reverse: boolean) {
    const panel = dialog.current!.querySelector("section")!;
    const a = source.current!.getBoundingClientRect(),
      b = panel.getBoundingClientRect();
    const x = a.left + a.width / 2 - b.left - b.width / 2,
      y = a.top + a.height / 2 - b.top - b.height / 2;
    const motion = panel.animate(
      [
        {
          transform: `translate(${x}px,${y}px) scale(${Math.min(0.8, a.width / b.width)})`,
          opacity: 0.25,
        },
        { transform: "none", opacity: 1 },
      ],
      {
        duration: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : reverse
            ? 260
            : 490,
        direction: reverse ? "reverse" : "normal",
        easing: reverse ? "ease-in" : "cubic-bezier(.2,.8,.25,1)",
      },
    );
    if (reverse) motion.onfinish = () => dialog.current?.close();
  }
  return (
    <div className="games-collection"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") browse(-1);
        if (e.key === "ArrowRight") browse(1);
      }}
    >
        <div className="gm-stage v8 living studio studio-19 spacious">
              <div className="gm-room" style={{
                "--unit": (design.caseSize?.[1] ?? 2.55) + "cqw",
                "--length": (design.caseSize?.[0] ?? 10.2) + "cqw",
                "--phones": design.props[0] + "cqw",
                "--pad": design.props[1] + "cqw",
                "--plant": design.props[2] + "cqw",
                "--surface": design.props[3] + "cqw",
              } as React.CSSProperties}>
                  <div className="gm-walnut-unit" aria-hidden="true">
                    <div className="gm-rail" />
                    <div className="gm-bookends" />
                    <div className="gm-side-panel"><span /><span /><span /></div>
                    <div className="gm-cubbies"><span /><span /><span /></div>
                  </div>
                  <button
                    className="gm-dock"
                    aria-label="Shuffle with controller"
                    onClick={shuffle}
                  />
                  <button
                    className="gm-screen pc-screen"
                    style={box(design.screen)}
                    aria-label={"Open " + title}
                    onPointerDown={(e) => {
                      swiped.current = false;
                      start.current = e.clientX;
                      e.currentTarget.setPointerCapture(e.pointerId);
                    }}
                    onPointerCancel={() => (start.current = null)}
                    onPointerUp={(e) => {
                      if (start.current === null) return;
                      const dx = e.clientX - start.current;
                      start.current = null;
                      swiped.current = Math.abs(dx) > 14;
                      if (swiped.current) step(dx > 0 ? -1 : 1);
                    }}
                    onClick={(e) => {
                      if (!e.detail || !swiped.current) open(id, e.currentTarget);
                    }}
                  >
                    <span key={id} aria-hidden="true" className="gm-art gm-pc-art"
                      style={{ backgroundImage: "url(" + (games[id].screen ?? games[id].art) + ")" }} />
                  </button>
                <div className="gm-cases">
                  {games.map(({name, kind, art, caseArt}, i) => (
                    <button key={name} data-case={kind} style={positions[i]}
                      aria-label={name} aria-pressed={id === i}
                      onPointerEnter={e => { if (e.pointerType === "mouse") pick(i); }}
                      onFocus={() => pick(i)}
                      onClick={e => open(i, e.currentTarget)}>
                      <span className="gm-cover">
                        {kind === "face" ? <>
                          <span className="gm-art gm-pc-cover" aria-hidden="true"
                            style={{ backgroundImage: "url(" + (caseArt ?? art.replace("header.jpg", "library_600x900.jpg")) + ")" }} />
                          <svg className="gm-print" viewBox="0 0 100 120" aria-hidden="true">
                            <path fill="#eeeae1" d="M8 0h92v14H8z" />
                            <text x="19" y="11" fontSize="11" fill="#111">PC</text>
                          </svg>
                        </> : <GameSpine i={i} />}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
      <dialog className="gm-modal game-poster" aria-label={title}
        onClose={() => setShowCard(false)}
        ref={dialog}
        onTouchStart={e => { start.current = e.touches[0].clientX; }}
        onTouchEnd={e => {
          if (start.current === null) return;
          const dx = e.changedTouches[0].clientX - start.current;
          start.current = null;
          if (Math.abs(dx) > 45) {
            e.preventDefault();
            browse(dx < 0 ? 1 : -1);
          }
        }}
        onCancel={(e) => {
          e.preventDefault();
          animate(true);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) animate(true);
        }}
      >
        <section>
          <header>
            <small>
              Game / {num(id)} of {games.length}
            </small>
            <button aria-label="Close" onClick={() => animate(true)}>
              <X />
            </button>
          </header>
          {showCard && <GameCard id={id} />}
          <footer>
            <button aria-label="Previous" onClick={() => browse(-1)}>
              <ChevronLeft size={16} /> Previous
            </button>
            <button aria-label="Next" onClick={() => browse(1)}>
              Next <ChevronRight size={16} />
            </button>
          </footer>
        </section>
      </dialog>
    </div>
  );
}
