"use client";
import { useRef, useState } from "react";
import previews from "./previews.webp";
import { flushSync, preload } from "react-dom";
import { X } from "lucide-react";
import { pcGames as games } from "./pcGames";
import { GameCard, GameSpine } from "./GameCard";
import { arrange, box, wallUnit as design } from "./layout";
import "../bookshelf/poster.css";
import "./rack.css";

const positions = arrange(design);
const num = (i: number) => String(i + 1).padStart(2, "0");

export default function GamesRack() {
  preload(previews.src, { as: "image" });
  const [id, pick] = useState(0);
  const title = games[id].name;
  const start = useRef<number | null>(null);
  const [showCard, setShowCard] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const step = (n: number) => {
    pick((i) => (i + n + games.length) % games.length);
  };
  const shuffle = () =>
    step(1 + Math.floor(Math.random() * (games.length - 1)));
  function open(i: number) {
    // Mount the cover before measuring the dialog for the opening animation.
    flushSync(() => {
      pick(i);
      setShowCard(true);

    });
    dialog.current!.showModal();
  }
  return (
    <div className="games-collection">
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
                      start.current = e.clientX;
                      e.currentTarget.setPointerCapture(e.pointerId);
                    }}
                    onPointerCancel={() => (start.current = null)}
                    onClick={(e) => {
                      const dx =
                        e.detail && start.current !== null
                          ? e.clientX - start.current
                          : 0;
                      start.current = null;
                      if (Math.abs(dx) > 14) step(dx > 0 ? -1 : 1);
                      else open(id);
                    }}
                  >
                    <span key={id} aria-hidden="true" className="gm-art gm-pc-art"
                      style={{ backgroundImage: "url(" + games[id].art + ")" }} />
                  </button>
                <div className="gm-cases">
                  {games.map(({name, kind, art}, i) => (
                    <button key={name} data-case={kind} style={positions[i]}
                      aria-label={name} aria-pressed={id === i}
                      onPointerEnter={e => { if (e.pointerType === "mouse") pick(i); }}
                      onFocus={() => pick(i)}
                      onClick={() => open(i)}>
                      <span className="gm-cover">
                        {kind === "face" ? <>
                          <span className="gm-art gm-pc-cover" aria-hidden="true"
                            style={{ backgroundImage: "url(" + art.replace("header.jpg", "library_600x900.jpg") + ")" }} />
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
        onCancel={(e) => {
          e.preventDefault();
          dialog.current?.close();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <section>
          <header>
            <small>
              Game / {num(id)} of {games.length}
            </small>
            <button aria-label="Close" onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </header>
          {showCard && <GameCard id={id} />}
        </section>
      </dialog>
    </div>
  );
}
