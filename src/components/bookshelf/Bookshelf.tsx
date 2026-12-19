"use client";


import { books, films, series } from "@/data/animeCollection";
import Image from "next/image";
import { useRef, useState } from "react";
import {

  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  X,
} from "lucide-react";


import Poster from "./Poster";
import { preload } from "react-dom";
import previews from "./previews.webp";
import walnut from "./tall.webp";
import "./rack.css";
import "./poster.css";

// Pixel boundaries of each jacket in the shared artwork.
const edges = [0, 58, 118, 173, 231, 290, 362, 427, 484, 542, 601, 663, 722, 789, 852, 912, 968, 1028, 1092, 1155, 1226, 1289, 1346, 1401, 1461, 1526, 1588, 1647, 1706, 1761, 1819, 1878];
const sheetWidth = edges[edges.length - 1];
const sheetHeight = 294;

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
function renderPoster(id: number, enlarged: boolean) {
  return <Poster key={id} id={id} enlarged={enlarged} />;
}

export default function Bookshelf({
  mode = "Site",
  base = 2,
  selected = -1,
  renderCard = renderPoster,
}: { mode?: string; base?: number; selected?: number; renderCard?: (id: number, enlarged: boolean) => React.ReactNode }) {
  if (renderCard === renderPoster) preload(previews.src, { as: "image" });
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
    const peek = !close && modal.parentElement?.querySelector(".rack-peek");
    const source = (peek || target || book).getBoundingClientRect();
    const box = card.getBoundingClientRect();
    const x = source.left + source.width / 2 - box.left - box.width / 2;
    const y = source.top + source.height / 2 - box.top - box.height / 2;
    const animation = card.animate(
      [
        { transform: `translate(${x}px, ${y}px) scale(${Math.min(1, source.width / box.width)})`, opacity: peek ? 1 : 0 },
        { transform: "none", opacity: 1 },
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
  function peek(id: number, theme: string, button: HTMLButtonElement) {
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
      className="poster-lab"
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
            {mode !== "Site" && <div className="rack-heading">
              <h2>My anime collection</h2>
              <small>{books.length} titles</small>
            </div>}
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
            {mode !== "Site" && <footer>
              <span>{series.length} series · {films.length} films</span>
              <span>{theme} edition</span>
            </footer>}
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
          {renderCard(preview.id, false)}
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
          {renderCard(id, true)}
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
