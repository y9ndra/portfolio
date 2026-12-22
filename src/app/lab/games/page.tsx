"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Shuffle, X, Moon, Sun } from "lucide-react";
import "./games.css";

const concepts = [
  [
    "Entertainment unit",
    "Hover over a case to tune the TV. Click the screen for details or the controller to shuffle.",
  ],
  [
    "Gaming setup",
    "Browse the cases above the desk. Select the monitor to bring the game closer.",
  ],
  ["Case cabinet", "Choose a case to open the cover and see the disc inside."],
  [
    "Handheld",
    "Drag the stick, swipe the screen or tap the controls. Press A for details.",
  ],
  [
    "Disc collection",
    "Hover to slide a disc out. Select a sleeve to spin the disc into view.",
  ],
  [
    "Poster wall",
    "Hover to bring back the colour. Click a frame to lift it off the wall.",
  ],
  [
    "Retro TV",
    "Turn the two dials to change channels. Tap a cartridge or the glass to open.",
  ],
  [
    "Combined",
    "Preview on the TV, open a case to reveal the disc, or shuffle with the controller.",
  ],
  [
    "Double shelf",
    "Hover over any of the 16 games to preview it on TV. Select a game for details or tap the controller to shuffle.",
  ],
];
const samples = [
  [
    "Sekiro",
    "48",
    "Isshin",
    "Finally getting the timing right felt incredible.",
  ],
  [
    "Red Dead Redemption 2",
    "81",
    "Arthur Morgan",
    "Sometimes I just ride around and watch the sunset.",
  ],
  ["Minecraft", "126", "The Overworld", "Just one more block before bed."],
  ["Elden Ring", "96", "Limgrave", "Every detour led to another discovery."],
];
const collection = [
  ...samples,
  [
    "Ghost of Tsushima",
    "43",
    "Golden Forest",
    "I kept stopping to watch the leaves.",
  ],
  [
    "God of War",
    "33",
    "Lake of Nine",
    "I never wanted those boat stories to end.",
  ],
  ["Dark Souls III", "69", "Irithyll", "That first view across the bridge."],
  ["Forza Horizon 5", "37", "Mexico", "No races today. Just driving."],
  ["Cyberpunk 2077", "62", "Night City", "Night drives with the radio on."],
  ["Alan Wake", "14", "Bright Falls", "I started checking every shadow."],
  ["Black Flag", "45", "Nassau", "I took the long route for the shanties."],
  [
    "Assassin’s Creed Odyssey",
    "82",
    "Athens",
    "I spent hours exploring the islands.",
  ],
  ["Hollow Knight", "47", "Greenpath", "The music made getting lost worth it."],
  ["The Last of Us", "19", "Bill’s Town", "The quiet moments stayed with me."],
  [
    "Skyrim",
    "120",
    "High Hrothgar",
    "One more mountain before the main quest.",
  ],
  [
    "Red Dead Redemption",
    "35",
    "Armadillo",
    "The frontier feels so lonely at dusk.",
  ],
];
const num = (i: number) => String(i + 1).padStart(2, "0");
function Scene({ i }: { i: number }) {
  if (i >= 4)
    return (
      <span
        aria-hidden="true"
        className="gm-art gm-landscape"
        style={{
          backgroundPosition:
            ((i - 4) % 3) * 50 +
            "% " +
            (Math.floor((i - 4) / 3) * 100) / 3 +
            "%",
        }}
      />
    );
  return <span className={"gm-art art" + i} aria-hidden="true" />;
}
// Break the print at the same points at every shelf size.
const caseTitles = [
  ["Sekiro"], ["Red Dead", "Redemption II"], ["Minecraft"], ["Elden Ring"],
  ["Ghost of", "Tsushima"], ["God of War"], ["Dark Souls III"], ["Forza Horizon 5"],
  ["Cyberpunk", "2077"], ["Alan Wake"], ["Black Flag"], ["Assassin’s Creed", "Odyssey"],
  ["Hollow", "Knight"], ["The Last", "of Us"], ["Skyrim"], ["Red Dead", "Redemption"],
];

const caseLayout = [
  "face", "face", "standing", "standing", "standing", "stack", "stack", "stack",
  "standing", "stack", "stack", "standing", "stack", "standing", "standing", "standing",
];

function CasePrint({ i }: { i: number }) {
  const lines = caseTitles[i];
  if (caseLayout[i] !== "face") {
    return (
      <span className="gm-binding" aria-hidden="true">
        <span className="gm-detail"><Scene i={i} /></span>
        <svg viewBox="0 0 120 29" preserveAspectRatio="none">
          <text x="13" y="19" fontSize="14">{num(i)}</text>
          <path d="M24 5v19" stroke="currentColor" opacity=".4" />
          <text x="60" y="19" fontSize="14" textLength="63" lengthAdjust="spacingAndGlyphs">
            {lines.join(" ")}
          </text>
        </svg>
      </span>
    );
  }
  return (
    <svg className="gm-print" viewBox="0 0 100 120" aria-hidden="true">
      <path fill="#eeeae1" d="M8 0h92v14H8z" />
      <path fill="#161616" d="M14 3h4l-4 8h-4zm6 0h4l-4 8h-4zm6 0h4l-4 8h-4z" />
      <text x="87" y="11" fontSize="12" fill="#111">{num(i)}</text>
      {lines.map((line, index) => (
        <text
          key={line}
          x="54"
          y={110 - (lines.length - index - 1) * 18}
          fontSize={line.length > 10 ? 14 : 20}
          textLength={line.length < 6 ? 59 : 80}
          lengthAdjust="spacingAndGlyphs"
        >
          {line}
        </text>
      ))}
    </svg>
  );
}

function Disc({ i }: { i: number }) {
  return (
    <span className="gm-disc">
      <Scene i={i} />
    </span>
  );
}
export default function GamesLab() {
  const [variant, choose] = useState(8);
  const games = variant === 8 ? collection : samples;
  const [theme, setTheme] = useState("Both");
  const [tone, setTone] = useState("Light");
  const [id, pick] = useState(0);
  const [stick, move] = useState(0);
  const start = useRef<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const source = useRef<HTMLElement | null>(null);
  const tv = variant === 0 || variant === 7;
  const cases = variant === 2 || variant === 7;
  const step = (n: number) =>
    pick((i) => (i + n + games.length) % games.length);
  const shuffle = () =>
    step(1 + Math.floor(Math.random() * (games.length - 1)));
  const [title, hours, favourite, note] = games[id];
  function open(i: number, t: string, el: HTMLElement) {
    pick(i);
    setTone(t);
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
          transform: `translate(${x}px,${y}px) scale(${Math.min(0.8, a.width / b.width)}) rotate(${variant === 5 ? -5 : 0}deg)`,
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
  function swipe(dx: number) {
    if (Math.abs(dx) > 14) step(dx > 0 ? -1 : 1);
  }
  return (
    <main
      className="gm-lab"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      }}
    >
      <header>
        <Link href="/lab/bookshelf">← Anime bookshelf</Link>
        <Link href="/lab/beyond-code">All concepts</Link>
        <div>
          {["Both", "Light", "Dark"].map((t) => (
            <button
              key={t}
              aria-pressed={theme === t}
              onClick={() => setTheme(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </header>
      <nav aria-label="Gaming designs">
        {concepts.map(([name], i) => (
          <button
            key={name}
            aria-pressed={variant === i}
            onClick={() => {
              choose(i);
              if (i !== 8 && id >= 4) pick(0);
            }}
          >
            {num(i)} {name}
          </button>
        ))}
      </nav>
      <p>{concepts[variant][1]}</p>
      <div className="gm-pair">
        {(theme === "Both" ? ["Light", "Dark"] : [theme]).map((t) => (
          <article className="gm-theme" data-theme={t.toLowerCase()} key={t}>
            <header>
              <small>
                {num(variant)} / {concepts[variant][0]}
              </small>
              <small>{t}</small>
            </header>
            <h1>Games I’ve played</h1>
            <div key={variant} className={"gm-stage v" + variant}>
              <div className="gm-room">
                {variant !== 3 && (
                  <div className="gm-photo" aria-hidden="true" />
                )}
                {variant === 8 && (
                  <button
                    className="gm-dock"
                    aria-label="Shuffle with controller"
                    onClick={shuffle}
                  />
                )}
                {tv && (
                  <button
                    className="gm-pad"
                    aria-label="Shuffle with controller"
                    onClick={shuffle}
                  >
                    <Image
                      src="/assets/shelf/controller.webp"
                      alt=""
                      width={400}
                      height={226}
                      unoptimized
                    />
                  </button>
                )}
                {variant === 3 && (
                  <>
                    <Image
                      className="gm-device"
                      src="/assets/shelf/sekiro.webp"
                      alt=""
                      width={780}
                      height={391}
                      unoptimized
                    />
                    <button
                      aria-label="Drag analogue stick"
                      className="gm-stick"
                      style={{ transform: `translateX(${stick}px)` }}
                      onPointerDown={(e) => {
                        start.current = e.clientX;
                        e.currentTarget.setPointerCapture(e.pointerId);
                      }}
                      onPointerMove={(e) => {
                        if (
                          e.currentTarget.hasPointerCapture(e.pointerId) &&
                          start.current !== null
                        )
                          move(
                            Math.max(
                              -8,
                              Math.min(8, e.clientX - start.current),
                            ),
                          );
                      }}
                      onPointerUp={() => {
                        step(stick < 0 ? -1 : 1);
                        start.current = null;
                        move(0);
                      }}
                      onPointerCancel={() => {
                        start.current = null;
                        move(0);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") step(1);
                      }}
                    />
                    <button
                      className="gm-action"
                      aria-label="A button"
                      onClick={(e) => open(id, t, e.currentTarget)}
                    >
                      A
                    </button>
                  </>
                )}
                {(tv || [1, 3, 6, 8].includes(variant)) && (
                  <button
                    className="gm-screen"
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
                      if (Math.abs(dx) > 14) swipe(dx);
                      else open(id, t, e.currentTarget);
                    }}
                  >
                    <Scene i={id} key={id} />
                    <span key={title}>
                      {variant === 6 ? "CH " + num(id) : title}
                    </span>
                  </button>
                )}
                {[3, 6].includes(variant) &&
                  [-1, 1].map((n) => (
                    <button
                      key={n}
                      className={"gm-dial " + (n < 0 ? "prev" : "next")}
                      aria-label={n < 0 ? "Previous channel" : "Next channel"}
                      onClick={() => step(n)}
                    />
                  ))}
                <div className="gm-cases">
                  {games.map(([name], i) => (
                    <button
                      key={name}
                      data-case={variant === 8 ? caseLayout[i] : undefined}
                      aria-label={name}
                      aria-pressed={id === i}
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") pick(i);
                      }}
                      onFocus={() => pick(i)}
                      onClick={(e) => {
                        if ([1, 3, 6].includes(variant)) pick(i);
                        else open(i, t, e.currentTarget);
                      }}
                    >
                      {(variant === 4 || variant === 7) && <Disc i={i} />}
                      <span className="gm-cover">
                        {(variant !== 8 || caseLayout[i] === "face") && <Scene i={i} />}
                        {variant === 8 ? <CasePrint i={i} /> : <b>{name}</b>}
                      </span>
                    </button>
                  ))}
                </div>
                {variant === 2 && (
                  <div className="gm-display">
                    <Scene i={id} key={id} />
                    <strong>{title}</strong>
                  </div>
                )}
              </div>
            </div>
            <footer>
              <button aria-label="Previous game" onClick={() => step(-1)}>
                <ChevronLeft />
              </button>
              <button
                className="gm-title"
                onClick={(e) => open(id, t, e.currentTarget)}
              >
                <small>
                  {num(id)} / {String(games.length).padStart(2, "0")}
                </small>
                {title} ↗
              </button>
              <button aria-label="Next game" onClick={() => step(1)}>
                <ChevronRight />
              </button>
              <button aria-label="Shuffle" onClick={shuffle}>
                <Shuffle />
              </button>
            </footer>
          </article>
        ))}
      </div>
      <p>Sample games, playtime and notes · Use the arrow keys to browse</p>
      <dialog
        className="gm-theme gm-modal"
        data-theme={tone.toLowerCase()}
        ref={dialog}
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
              Game {num(id)} / {String(games.length).padStart(2, "0")}
            </small>
            <button
              aria-label="Switch theme"
              onClick={() => setTone(tone === "Dark" ? "Light" : "Dark")}
            >
              {tone === "Dark" ? <Sun /> : <Moon />}
            </button>
            <button aria-label="Close" onClick={() => animate(true)}>
              <X />
            </button>
          </header>
          <div
            className={
              "gm-expanded " +
              (cases ? "gm-open" : variant === 4 ? "gm-spin" : "")
            }
            key={id}
          >
            <Scene i={id} />
            {(cases || variant === 4) && <Disc i={id} />}
            {cases && (
              <div className="gm-lid">
                <Scene i={id} />
              </div>
            )}
          </div>
          <h2>{title}</h2>
          <small>
            PC · {hours} hours · {id === 2 ? "Playing" : "Completed"}
          </small>
          <p>“{note}”</p>
          <footer>
            <button aria-label="Previous" onClick={() => step(-1)}>
              <ChevronLeft />
            </button>
            <span>
              Favourite{" "}
              {["boss", "character", "world", "location"][id] ?? "location"} ·{" "}
              {favourite}
            </span>
            <button aria-label="Next" onClick={() => step(1)}>
              <ChevronRight />
            </button>
          </footer>
        </section>
      </dialog>
      <svg width="0" height="0" aria-hidden="true">
        <filter id="gm-paper" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -2 -3 -1 5.68 0"
          />
        </filter>
      </svg>
    </main>
  );
}
