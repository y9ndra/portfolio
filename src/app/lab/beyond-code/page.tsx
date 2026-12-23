"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Shuffle,
  Star,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Character from "@/components/character/Character";
import "@/components/character/character.css";
import { manga } from "@/data/anime";
import Art from "@/components/bookshelf/Art";
import "./lab.css";

const designs = [
  "Gallery",
  "Bookshelf",
  "Cinema",
  "Journal",
  "Trading cards",
  "Archive",
  "Console",
  "Character picks",
  "Combined",
];
const titles = [
  ...manga.map((m) => m[1]),
  "Sekiro",
  "Minecraft",
  "Red Dead Redemption 2",
  "Elden Ring",
];
const scores = [9.8, 9.5, 9.2, 9, 8.7, 9.6, 9, 9.8, 9.4];
const notes = [
  "Started for the adventure. Stayed for the crew.",
  "That first episode still gives me chills.",
  "One more episode turned into an entire night.",
  "The soundtrack always takes me back.",
  "Those sword releases never get old.",
  "Finally getting the timing right felt incredible.",
  "Just one more block before bed.",
  "Sometimes I just ride around and watch the sunset.",
  "Every detour led to another discovery.",
];
const progress = [
  "EP 864",
  "89 episodes",
  "37 episodes",
  "220 episodes",
  "EP 153",
  "48 hours",
  "126 hours",
  "81 hours",
  "96 hours",
];
const number = (i: number) => String(i + 1).padStart(2, "0");
const status = (i: number) =>
  [0, 4, 6].includes(i) ? (i < 5 ? "Watching" : "Playing") : "Completed";

export default function Lab() {
  const [design, setDesign] = useState(0);
  const [theme, setTheme] = useState("Both");
  const [games, setGames] = useState(false);
  const [id, setId] = useState(0);
  const [detail, open] = useState(false);
  const [grid, setGrid] = useState(false);
  const [filter, setFilter] = useState("All");
  const [hover, setHover] = useState<number | null>(null);
  const start = useRef<number | null>(null);
  const items = games ? [5, 6, 7, 8] : [0, 1, 2, 3, 4];
  const pick = (i: number) => {
    setId(i);
    open(false);
  };
  const step = (n: number) =>
    pick(items[(items.indexOf(id) + n + items.length) % items.length]);
  const shuffle = () =>
    step(1 + Math.floor(Math.random() * (items.length - 1)));
  const switchDesign = (i: number) => {
    setDesign(i);
    setFilter("All");
    setGrid(false);
    open(false);
    setHover(null);
  };
  const score = (i: number) => (
    <span className="bc-score">
      <Star size={12} fill="currentColor" /> {scores[i].toFixed(1)}
    </span>
  );
  const caption = (i: number) => (
    <>
      <small>
        {status(i)} · {progress[i]}
      </small>
      <h3>{titles[i]}</h3>
      <p>{notes[i]}</p>
    </>
  );
  const controls = (
    <div className="bc-controls">
      <button aria-label="Previous" onClick={() => step(-1)}>
        <ChevronLeft />
      </button>
      <small>
        {number(items.indexOf(id))} / 0{items.length}
      </small>
      <button aria-label="Next" onClick={() => step(1)}>
        <ChevronRight />
      </button>
    </div>
  );
  const poster = (i: number) => (
    <span className="bc-poster">
      <Art id={i} />
      <strong>{titles[i]}</strong>
    </span>
  );
  const hero = (
    <div className="bc-hero">
      <Art key={id} id={id} />
      <div key={titles[id]}>{caption(id)}</div>
    </div>
  );
  const strips = (
    <div className="bc-strip">
      {items.map((i) => (
        <button
          key={i}
          aria-label={titles[i]}
          aria-pressed={id === i}
          onClick={() => pick(i)}
        >
          <Art id={i} />
        </button>
      ))}
    </div>
  );
  const profile = (
    <div className="bc-profile">
      <Character />
      <div>
        <p key={id}>
          {design === 7 ? "My pick for you" : "Give this one a try"} —{" "}
          {titles[id]}.
        </p>
        <button onClick={shuffle}>
          <Shuffle size={14} /> Surprise me
        </button>
      </div>
    </div>
  );
  const archive = design === 5;
  const visible = items.filter(
    (i) =>
      filter === "All" ||
      (filter === "Favourites" ? scores[i] >= 9.5 : status(i) === filter),
  );
  const gallery = (
    <div className="bc-grid">
      {visible.map((i) => (
        <button
          key={i}
          aria-pressed={detail && id === i}
          onClick={() => {
            setId(i);
            open(i !== id || !detail);
          }}
        >
          {poster(i)}
          <b>{titles[i]}</b>
          <div>
            {score(i)}
            <small>{status(i)}</small>
          </div>
        </button>
      ))}
    </div>
  );
  const expanded = detail && (
    <div className="bc-detail" key={id}>
      <Art id={id} />
      <div>
        {caption(id)}
        {score(id)}
      </div>
      <button onClick={() => open(false)} aria-label="Close details">
        ×
      </button>
    </div>
  );
  const filters = (
    <div className="bc-tools">
      <select
        aria-label="Filter collection"
        value={filter}
        onChange={(e) => {
          setFilter(e.target.value);
          open(false);
        }}
      >
        {["All", "Favourites", games ? "Playing" : "Watching", "Completed"].map(
          (f) => (
            <option key={f}>{f}</option>
          ),
        )}
      </select>
      {archive && (
        <button
          onClick={() => {
            setGrid(!grid);
            open(false);
          }}
        >
          {grid ? "List" : "Grid"} view
        </button>
      )}
    </div>
  );
  const current = items.find((i) => status(i) !== "Completed") ?? items[0];
  const character = design === 7 || design === 8;
  const swipable = design === 6 || design === 2;
  return (
    <main className="bc-lab">
      <header>
        <Link href="/lab/bookshelf">Full bookshelf</Link><Link href="/beyond-code?tab=games">Games collection</Link>
        <Link href="/lab/tabletops">
          <ArrowLeft size={14} /> Shelf lab
        </Link>
        <b>Beyond Code / Lab</b>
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
      <nav aria-label="Design concepts">
        {designs.map((d, i) => (
          <button
            key={d}
            aria-pressed={design === i}
            onClick={() => switchDesign(i)}
          >
            {number(i)} {d}
          </button>
        ))}
      </nav>
      <p className="bc-note">
        Interactive previews · Sample ratings, progress and notes{" "}
        {design === 8 && " · Gallery + Cinema + Character"}
      </p>
      <div className="bc-panels">
        {(theme === "Both" ? ["Light", "Dark"] : [theme]).map((t) => (
          <article key={t} data-theme={t.toLowerCase()} className="bc-panel">
            <div className="bc-top">
              <small>
                {t} / {number(design)}
              </small>
              <small>{designs[design]}</small>
            </div>
            <h1>Beyond Code</h1>
            <p>What I watch and play when I’m away from the keyboard.</p>
            <div className="bc-tabs">
              {["Anime", "Games"].map((label, n) => (
                <button
                  key={label}
                  aria-pressed={games === !!n}
                  onClick={() => {
                    if (games !== !!n) {
                      setGames(!!n);
                      pick(n ? 5 : 0);
                      setFilter("All");
                      setHover(null);
                    }
                  }}
                >
                  {label} <small>0{n ? 4 : 5}</small>
                </button>
              ))}
            </div>
            <div key={design + String(games)} className="bc-view">
              {character && profile}
              {design === 0 && (
                <>
                  {expanded}
                  {gallery}
                </>
              )}
              {design === 1 && (
                <>
                  <div className="bc-books">
                    {items.map((i) => (
                      <button
                        key={i}
                        aria-label={titles[i]}
                        aria-pressed={i === id}
                        onClick={() => pick(i)}
                      >
                        {games ? (
                          <span>{titles[i]}</span>
                        ) : (
                          <Image
                            width={55}
                            height={245}
                            unoptimized
                            alt=""
                            src={`/assets/shelf/${manga[i][0]}.webp`}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="bc-book" key={id}>
                    {poster(id)}
                    <div>
                      {caption(id)}
                      {score(id)}
                    </div>
                  </div>
                </>
              )}
              {swipable && (
                <div
                  className={design === 6 ? "bc-console" : "bc-cinema"}
                  tabIndex={0}
                  role="group"
                  aria-label="Use left and right arrows to browse"
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") step(1);
                    if (e.key === "ArrowLeft") step(-1);
                  }}
                  onPointerDown={(e) => {
                    if (!(e.target as Element).closest("button")) {
                      start.current = e.clientX;
                      e.currentTarget.setPointerCapture(e.pointerId);
                    }
                  }}
                  onPointerCancel={() => (start.current = null)}
                  onPointerUp={(e) => {
                    if (
                      start.current !== null &&
                      Math.abs(e.clientX - start.current) > 35
                    )
                      step(e.clientX < start.current ? 1 : -1);
                    start.current = null;
                  }}
                >
                  {design === 2 ? (
                    <>
                      {hero}
                      {strips}
                      {controls}
                    </>
                  ) : (
                    <>
                      <Art id={id} />
                      <div className="bc-deck">
                        {[-1, 0, 1].map((n) => {
                          const i =
                            items[
                              (items.indexOf(id) + items.length + n) %
                                items.length
                            ];
                          return (
                            <button
                              key={i}
                              aria-pressed={!n}
                              onClick={() => (n ? pick(i) : open(!detail))}
                            >
                              {poster(i)}
                            </button>
                          );
                        })}
                      </div>
                      {controls}
                      <h3>{titles[id]}</h3>
                      <small>
                        {progress[id]} · {status(id)}
                      </small>
                      <p>{detail ? notes[id] : "Swipe or use ← → to browse"}</p>
                    </>
                  )}
                </div>
              )}
              {design === 3 && (
                <>
                  <small>In progress</small>
                  <div className="bc-book">
                    {poster(current)}
                    <div>{caption(current)}</div>
                  </div>
                </>
              )}
              {archive && filters}
              {(design === 3 || archive) && (
                <>
                  {archive && grid ? (
                    <>
                      {expanded}
                      {gallery}
                    </>
                  ) : (
                    <div
                      className="bc-list"
                      onMouseLeave={() => setHover(null)}
                    >
                      {(archive
                        ? visible
                        : items.filter((i) => status(i) === "Completed")
                      ).map((i) => (
                        <div key={i}>
                          <button
                            aria-expanded={detail && id === i}
                            onMouseEnter={() => setHover(i)}
                            onClick={() => {
                              setId(i);
                              open(i !== id || !detail);
                            }}
                          >
                            <small>{number(items.indexOf(i))}</small>
                            <b>{titles[i]}</b>
                            {archive ? <small>{status(i)}</small> : score(i)}
                            <span>{detail && id === i ? "−" : "+"}</span>
                          </button>
                          {hover === i && !detail && (
                            <div className="bc-float">{poster(i)}</div>
                          )}
                          {detail && id === i && (
                            <div className="bc-inline">
                              <Art id={i} />
                              <div>
                                <small>{progress[i]}</small>
                                <p>{notes[i]}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
              {design === 4 && (
                <>
                  <p>Flip a card to read the reverse.</p>
                  <div className="bc-grid">
                    {items.map((i) => (
                      <button
                        className="bc-card"
                        aria-label={titles[i]}
                        aria-pressed={id === i && detail}
                        key={i}
                        onClick={() => {
                          setId(i);
                          open(i !== id || !detail);
                        }}
                      >
                        <span>
                          {poster(i)}
                          <small>
                            № {number(i)}{" "}
                            {scores[i] >= 9.5 ? "✦ Favourite" : "Edition 01"}
                          </small>
                        </span>
                        <span>
                          <b>{titles[i]}</b>
                          {score(i)}
                          <em>{notes[i]}</em>
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
              {design === 7 && (
                <>
                  <div key={id} className="bc-book">
                    {poster(id)}
                    <div>
                      {caption(id)}
                      {score(id)}
                    </div>
                  </div>
                  {strips}
                </>
              )}
              {design === 8 && (
                <>
                  {hero}
                  <div className="bc-top">
                    <b>My collection</b>
                    {filters}
                  </div>
                  {gallery}
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
