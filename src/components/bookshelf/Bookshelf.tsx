"use client";


import Image from "next/image";
import { useRef, useState } from "react";
import {

  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  X,
} from "lucide-react";


import Art from "./Art";
import walnut from "./tall.webp";
import "./rack.css";

// Pixel boundaries of each jacket in the shared artwork.
const edges = [0, 58, 118, 173, 231, 290, 362, 427, 484, 542, 601, 663, 722, 789, 852, 912, 968, 1028, 1092, 1155, 1226, 1289, 1346, 1401, 1461, 1526, 1588, 1647, 1706, 1761, 1819, 1878];
const sheetWidth = edges[edges.length - 1];
const sheetHeight = 294;

const series = [
  ["One Piece", "Adventure"],
  ["Attack on Titan", "Drama"],
  ["Death Note", "Thriller"],
  ["Naruto", "Action"],
  ["Bleach", "Action"],
  ["Naruto Shippuden", "Action"],
  ["Demon Slayer", "Fantasy"],
  ["Hunter × Hunter", "Adventure"],
  ["Jujutsu Kaisen", "Action"],
  ["Chainsaw Man", "Action"],
  ["Solo Leveling", "Fantasy"],
  ["Dr. Stone", "Sci-fi"],
  ["One Punch Man", "Comedy"],
  ["Kaiju No. 8", "Sci-fi"],
  ["Steins;Gate", "Sci-fi"],
  ["Erased", "Mystery"],
  ["The Promised Neverland", "Thriller"],
  ["Classroom of the Elite", "Drama"],
  ["Tokyo Revengers", "Action"],
  ["Vinland Saga", "Historical"],
  ["Haikyu!!", "Sports"],
  ["Blue Lock", "Sports"],
  ["Blue Box", "Romance"],
  ["Spy × Family", "Comedy"],
  ["The Dangers in My Heart", "Romance"],
  ["The Misfit of Demon King Academy", "Fantasy"],
];
const films = [
  ["Your Name", "Romance"],
  ["Suzume", "Adventure"],
  ["Weathering with You", "Fantasy"],
  ["A Silent Voice", "Drama"],
  ["I Want to Eat Your Pancreas", "Drama"],
];
const books = [...series, ...films];
const format = (id: number) => id < series.length ? "Series" : "Film";
// Negative offsets anchor the group to the right wall or divider.
const shelves = [
  [
    [5.7, "upright", 5],
    [64, "stack", 2],
  ],
  [
    [-42.5, "upright", 2],
    [64, "stack", 3],
  ],
  [
    [5.7, "upright", 5],
    [65, "stack", 2],
  ],
  [
    [8, "upright", 1],
    [18.8, "stack", 3],
    [-5.8, "upright", 3],
  ],
  [
    [5.7, "upright", films.length],
  ],
] as const;
let nextBook = 0;
const rows = shelves.map((groups) =>
  groups.map(([left, orientation, count]) => ({
    left,
    orientation,
    ids: Array.from({ length: count }, () => nextBook++),
  })),
);
const num = (id: number) => String(id + 1).padStart(2, "0");
function Cover({ id }: { id: number }) {
  return (
    <div
      className="rack-cover"
      style={{ filter: `hue-rotate(${Math.floor(id / 9) * 53}deg)` }}
    >
      <Art id={id % 9} />
      <small>{format(id)} · {num(id)}</small>
      <strong>{books[id][0]}</strong>
    </div>
  );
}
function Info({ id }: { id: number }) {
  return (
    <div className="rack-info">
      {format(id)} · {books[id][1]}
    </div>
  );
}

export default function Bookshelf({
  mode = "Site",
  base = 2,
  selected = -1,
}: { mode?: string; base?: number; selected?: number }) {
  const [preview, show] = useState<{
    id: number;
    x: number;
    y: number;
    theme: string;
  } | null>(null);
  const [id, select] = useState(0);
  const [tone, setTone] = useState("Light");
  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<HTMLButtonElement | null>(null);
  const touch = useRef(0);
  const shift = (n: number) =>
    select((v) => (v + n + books.length) % books.length);
  function animateCard(close = false) {
    const modal = dialog.current!;
    const card = modal.querySelector("section")!;
    const book = origin.current!;
    const target = close
      ? book.closest("article")?.querySelector(`[data-book="${id}"]`)
      : book;
    const source = (target ?? book).getBoundingClientRect();
    const box = card.getBoundingClientRect();
    const x = source.left + source.width / 2 - box.left - box.width / 2;
    const y = source.top + source.height / 2 - box.top - box.height / 2;
    const animation = card.animate(
      [
        {
          transform: `translate(${x}px,${y}px) perspective(850px) rotateY(-72deg) scale(.17)`,
          opacity: 0,
        },
        {
          transform: `translate(${x * 0.52}px,${y * 0.52 - 24}px) perspective(850px) rotateY(-32deg) scale(.58)`,
          opacity: 1,
          offset: 0.42,
        },
        {
          transform: "translate(0,0) perspective(850px) rotateY(0deg) scale(1)",
          opacity: 1,
        },
      ],
      {
        duration: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : close
            ? 330
            : 550,
        direction: close ? "reverse" : "normal",
        easing: close ? "ease-in" : "cubic-bezier(.2,.7,.24,1)",
      },
    );
    if (close) animation.onfinish = () => modal.close();
  }
  function inspect(i: number, theme: string, button: HTMLButtonElement) {
    origin.current = button;
    show(null);
    select(i);
    setTone(theme);
    dialog.current!.showModal();
    animateCard();
  }
  function peek(id: number, theme: string, button: HTMLElement) {
    if (dialog.current?.open) return;
    const b = button.getBoundingClientRect();
    const x = b.right + 225 < innerWidth ? b.right + 14 : b.left - 222;
    show({
      id,
      theme,
      x: Math.max(6, Math.min(innerWidth - 216, x)),
      y: Math.max(6, Math.min(innerHeight - 302, b.top + b.height / 2 - 143)),
    });
  }
  return (
    <div
      onWheel={() => show(null)}
      onTouchStart={() => show(null)}
    >
      <div className="rack-pair">
        {(mode === "Both" ? ["Light", "Dark"] : [mode]).map((theme) => (
          <article
            className="rack-theme"
            key={theme}
            data-theme={theme.toLowerCase()}
          >
            <div className="rack-heading">
              <h2>My anime collection</h2>
              <small>{books.length} titles</small>
            </div>
            <div className="rack" data-base={base}>
              <span className="rack-foot" aria-hidden="true" />
              <Image
                className="rack-frame"
                src={walnut}
                alt="Walnut bookcase with a trailing plant"
                unoptimized
                priority
              />
              {rows.map((row, r) => (
                <div
                  className={"rack-row row-" + r}
                  key={r}
                  onPointerLeave={() => show(null)}
                >
                  {row.map(({ left, orientation, ids }) => (
                    <div
                      key={left}
                      className={"rack-group " + orientation}
                      style={left < 0 ? { right: -left + "%" } : { left: left + "%" }}
                    >
                      {ids.map((i) => {
                        const title = books[i][0];
                        const width = edges[i + 1] - edges[i];
                        return (
                          <button
                            className="rack-spine"
                            key={title}
                            aria-current={i === selected ? "true" : undefined}
                            data-book={i}
                            aria-label={title}
                            aria-haspopup="dialog"
                            style={
                              orientation === "upright"
                                ? { height: `${79 + ((i * 7) % 15)}%`, aspectRatio: width / sheetHeight }
                                : { aspectRatio: sheetHeight / width }
                            }
                            onPointerEnter={(e) => {
                              if (e.pointerType === "mouse")
                                peek(i, theme, e.currentTarget);
                            }}
                            onPointerLeave={() => show(null)}
                            onFocus={(e) => {
                              if (e.currentTarget.matches(":focus-visible"))
                                peek(i, theme, e.currentTarget);
                            }}
                            onBlur={() => show(null)}
                            onClick={(e) => inspect(i, theme, e.currentTarget)}
                          >
                            <span
                              aria-hidden="true"
                              className="printed-spine"
                              style={{
                                backgroundPositionX: `${100 * edges[i] / (sheetWidth - width)}%`,
                                backgroundSize: `${100 * sheetWidth / width}% 100%`,
                              }}
                            />
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <footer>
              <span>{series.length} series · {films.length} films</span>
              <span>{theme === "Site" ? "Select a book" : theme + " edition"}</span>
            </footer>
          </article>
        ))}
      </div>
      {preview && (
        <aside
          key={preview.id}
          aria-hidden="true"
          className="rack-theme rack-peek"
          data-theme={preview.theme.toLowerCase()}
          style={{ left: preview.x, top: preview.y }}
        >
          <Cover id={preview.id} />
          <Info id={preview.id} />
        </aside>
      )}
      <dialog
        ref={dialog}
        className="rack-theme rack-modal"
        aria-label="Anime details"
        data-theme={tone.toLowerCase()}
        onCancel={(e) => {
          e.preventDefault();
          animateCard(true);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) animateCard(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") shift(-1);
          if (e.key === "ArrowRight") shift(1);
        }}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const d = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(d) > 45) shift(d < 0 ? 1 : -1);
        }}
      >
        <section>
          <header>
            <small>Anime / {num(id)} of {books.length}</small>
            {mode !== "Site" && <button
              aria-label="Switch preview theme"
              onClick={() => setTone(tone === "Dark" ? "Light" : "Dark")}
            >
              {tone === "Dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>}
            <button aria-label="Close" onClick={() => animateCard(true)}>
              <X size={19} />
            </button>
          </header>
          <div className="rack-detail" key={id} aria-live="polite">
            <Cover id={id} />
            <div>
              <small>
                Personal collection
              </small>
              <h2>{books[id][0]}</h2>
              <Info id={id} />

            </div>
          </div>
          <footer>
            <button onClick={() => shift(-1)}>
              <ChevronLeft size={16} /> Previous
            </button>
            <button onClick={() => shift(1)}>
              Next <ChevronRight size={16} />
            </button>
          </footer>
        </section>
      </dialog>
    </div>
  );
}
