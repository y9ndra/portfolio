"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  X,
  Star,
} from "lucide-react";
import { manga } from "@/data/anime";
import Art from "@/components/bookshelf/Art";
import walnut from "@/components/bookshelf/tall.webp";
import "./rack.css";

const books = [
  [
    "One Piece",
    "Adventure",
    "Luffy",
    "Started for the adventure. Stayed for the crew.",
  ],
  ["Attack on Titan", "Drama", "Levi", "The basement was worth the wait."],
  [
    "Death Note",
    "Thriller",
    "L",
    "Never thought a tennis match could get that intense.",
  ],
  ["Naruto", "Action", "Kakashi", "I still have the soundtrack on repeat."],
  ["Bleach", "Action", "Ichigo", "The sword releases never get old."],
  [
    "Vinland Saga",
    "Historical",
    "Thorfinn",
    "The quietest season hit the hardest.",
  ],
  ["Frieren", "Fantasy", "Fern", "A long walk that I never wanted to end."],
  ["Cowboy Bebop", "Sci-fi", "Spike", "Space, jazz and a very good dog."],
  [
    "Steins;Gate",
    "Sci-fi",
    "Kurisu",
    "The second half made me rethink the first.",
  ],
  ["Monster", "Mystery", "Tenma", "A slow burn that earned every episode."],
  ["Haikyu!!", "Sports", "Hinata", "Somehow I care about volleyball now."],
  ["Blue Lock", "Sports", "Isagi", "Every goal feels like a boss fight."],
  ["Berserk", "Fantasy", "Guts", "That ending stayed with me."],
  ["Spy × Family", "Comedy", "Anya", "My go-to after a long day."],
  ["Demon Slayer", "Action", "Tanjiro", "Those water effects are gorgeous."],
  [
    "Mob Psycho 100",
    "Comedy",
    "Reigen",
    "Came for the fights, stayed for the life advice.",
  ],
  [
    "Jujutsu Kaisen",
    "Action",
    "Gojo",
    "Could watch those fights frame by frame.",
  ],
  [
    "Your Name",
    "Romance",
    "Mitsuha",
    "I hear the opening chords and I am right back there.",
  ],
  ["Erased", "Mystery", "Satoru", "One episode turned into an entire night."],
  ["Violet Evergarden", "Drama", "Violet", "Episode ten. That’s all I’ll say."],
  [
    "Hunter × Hunter",
    "Adventure",
    "Killua",
    "I’d happily get lost in Greed Island.",
  ],
  ["Pluto", "Sci-fi", "Gesicht", "A surprisingly human story about robots."],
  ["Dorohedoro", "Fantasy", "Nikaido", "Made me hungry for dumplings."],
  [
    "Samurai Champloo",
    "Adventure",
    "Mugen",
    "The best soundtrack for a late walk.",
  ],
  ["Chainsaw Man", "Action", "Power", "That chaotic trio sold me."],
  ["Tokyo Ghoul", "Horror", "Kaneki", "That opening is still on my playlist."],
  ["Dr. Stone", "Sci-fi", "Senku", "The science experiments are half the fun."],
  ["Solo Leveling", "Action", "Jinwoo", "Just one more dungeon."],
  ["Akira", "Sci-fi", "Kaneda", "The city lights alone are worth a rewatch."],
  ["Death Parade", "Drama", "Decim", "The opening fooled me completely."],
];
// Each group lists its position, orientation and volume count.
const shelves = [
  [
    [7, "upright", 5],
    [64, "stack", 2],
  ],
  [
    [21, "upright", 4],
    [64, "stack", 3],
  ],
  [
    [9, "face", 1],
    [37, "upright", 7],
  ],
  [
    [8, "stack", 3],
    [61, "upright", 3],
  ],
  [
    [9, "face", 1],
    [33.5, "upright", 1],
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
const watching = (id: number) => [0, 13, 16, 27].includes(id);
const score = (id: number) =>
  (9.8 - ((id * 7) % 10) / 10 - (id >= 10 ? 1 : 0)).toFixed(1);

function Cover({ id }: { id: number }) {
  return (
    <div
      className="rack-cover"
      style={{ filter: `hue-rotate(${Math.floor(id / 9) * 53}deg)` }}
    >
      <Art id={id % 9} />
      <small>VOL. {num(id)}</small>
      <strong>{books[id][0]}</strong>
    </div>
  );
}
function Info({ id }: { id: number }) {
  return (
    <div className="rack-info">
      <Star size={13} fill="currentColor" /> {score(id)} ·{" "}
      {watching(id) ? "Watching" : "Completed"} · {books[id][1]}
    </div>
  );
}

export default function Bookshelf() {
  const [base, setBase] = useState(2);
  const [mode, setMode] = useState("Both");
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
      ? book.closest("article")?.querySelectorAll(".rack-spine")[id]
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
    <main
      className="rack-lab"
      onWheel={() => show(null)}
      onTouchStart={() => show(null)}
    >
      <header>
        <Link href="/lab/tabletops">
          <ArrowLeft size={15} /> Shelf lab
        </Link>
        <div>
          {["Both", "Light", "Dark"].map((m) => (
            <button
              key={m}
              aria-pressed={mode === m}
              onClick={() => {
                setMode(m);
                show(null);
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </header>
      <p>
        Hover to preview · Select a book to open · Sample titles, ratings and
        notes
      </p>
      <div className="base-picker" role="group" aria-label="Bookcase base">
        {["Recessed wood", "Short wooden feet", "Floor-standing", "Floating base", "Metal feet", "Framed plinth", "Original"].map((label, i) => (
          <button key={label} aria-pressed={base === i + 1} onClick={() => setBase(i + 1)}>
            <span className="base-sample" data-base={i + 1} aria-hidden="true">
              <Image src={walnut} alt="" unoptimized />
              <span className="rack-foot" />
            </span>
            {label}
          </button>
        ))}
      </div>
      <div className="rack-pair">
        {(mode === "Both" ? ["Light", "Dark"] : [mode]).map((theme) => (
          <article
            className="rack-theme"
            key={theme}
            data-theme={theme.toLowerCase()}
          >
            <div className="rack-heading">
              <h1>My anime collection</h1>
              <small>30 titles</small>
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
                      style={{ left: left + "%" }}
                    >
                      {ids.map((i) => {
                        const title = books[i][0];
                        return (
                          <button
                            className="rack-spine"
                            key={title}
                            aria-label={title}
                            aria-haspopup="dialog"
                            style={
                              orientation === "upright"
                                ? { height: `${79 + ((i * 7) % 15)}%` }
                                : undefined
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
                            {orientation === "face" ? (
                              <Cover id={i} />
                            ) : i < 5 ? (
                              <Image
                                src={`/assets/shelf/${manga[i][0]}.webp`}
                                width={55}
                                height={245}
                                alt=""
                                unoptimized
                              />
                            ) : (
                              <>
                                <span>{["✤", "✦", "◈", "✺", "♠"][i % 5]}</span>
                                <b>{title}</b>
                                <small>{num(i)}</small>
                              </>
                            )}
                            {watching(i) && <i />}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <footer>
              <span>04 watching</span>
              <span>{theme} edition</span>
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
            <small>Anime / {num(id)} of 30</small>
            <button
              aria-label="Switch preview theme"
              onClick={() => setTone(tone === "Dark" ? "Light" : "Dark")}
            >
              {tone === "Dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button aria-label="Close" onClick={() => animateCard(true)}>
              <X size={19} />
            </button>
          </header>
          <div className="rack-detail" key={id} aria-live="polite">
            <Cover id={id} />
            <div>
              <small>
                {id < 10 ? "✦ All-time favourite" : "Personal collection"}
              </small>
              <h2>{books[id][0]}</h2>
              <Info id={id} />
              <p>“{books[id][3]}”</p>
              <small>Favourite character</small>
              <b>{books[id][2]}</b>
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
    </main>
  );
}
