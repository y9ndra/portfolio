import Image from "next/image";
import { useState } from "react";
import {
  Anchor, Binoculars, BookHeart, ChessKnight, Clock3, CloudSunRain, Coins, Crown,
  Dog, DoorOpen, Ear, Eye, Feather, FishingRod, Flame, FlaskConical, HandFist,
  Heart, KeyRound, Leaf, Motorbike, NotebookPen, Rewind, Rotate3d, Ship, Skull,
  Sword, Swords, Volleyball, Wind,
} from "lucide-react";
import { books } from "@/data/animeCollection";
import posters from "./posters.json";
import previews from "./previews.webp";
import { edges, sheetHeight, sheetWidth } from "./spines";

const dividers = {
  "One Piece": <Anchor />,
  "Attack on Titan": <Feather />,
  "Death Note": <NotebookPen />,
  Naruto: <Leaf />,
  Bleach: <Sword />,
  "Naruto Shippuden": <Wind />,
  "Demon Slayer": <Flame />,
  "Hunter × Hunter": <FishingRod />,
  "Jujutsu Kaisen": <Eye />,
  "Chainsaw Man": <Dog />,
  "Solo Leveling": <Swords />,
  "Dr. Stone": <FlaskConical />,
  "One Punch Man": <HandFist />,
  "Kaiju No. 8": <Skull />,
  "Steins;Gate": <Clock3 />,
  Erased: <Rewind />,
  "The Promised Neverland": <KeyRound />,
  "Classroom of the Elite": <ChessKnight />,
  "Tokyo Revengers": <Motorbike />,
  "Vinland Saga": <Ship />,
  "Haikyu!!": <Volleyball />,
  "Blue Lock": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="m12 7 5 4-2 5H9l-2-5zM12 7V2M17 11l4.5-2M15 16l3 4M9 16l-3 4M7 11 2.5 9" />
    </svg>
  ),
  "Blue Box": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinejoin="round">
      <path d="M4 14 12 2l10 10-12 8a4.25 4.25 0 0 1-6-6ZM4 14l6 6M6 11l7 7M8 13l7-8M11 16l8-7" />
    </svg>
  ),
  "Spy × Family": <Binoculars />,
  "The Dangers in My Heart": <Heart />,
  "The Misfit of Demon King Academy": <Crown />,
  "Tomodachi Game": <Coins />,
  "Your Name": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round">
      <circle cx="7" cy="17" r="4" />
      <path d="M5 10l5-5m-1 7 9-9m-6 12 9-9m-7 13 5-5" />
    </svg>
  ),
  Suzume: <DoorOpen />,
  "Weathering with You": <CloudSunRain />,
  "A Silent Voice": <Ear />,
  "I Want to Eat Your Pancreas": <BookHeart />,
} satisfies Record<(typeof books)[number][0], React.ReactElement>;

// Crop the emblem above the lettering on each jacket.
const paleSpines = new Set([1, 3, 6, 8, 10, 13, 15, 17, 20, 22, 24, 28, 30]);
// Crop height and visible symbol's offset from the crop centre, in source pixels.
const emblems = [
  [38, 2, 1.5], [38, 1.5, 1], [38, 1.5, 1], [38, .5, .5], [38, 2, 1.5],
  [30, .5, -1], [35, 2, -1], [30, 1, 0], [32, 1, -1], [31, 1.5, 1],
  [34, 0, -1], [34, 2.5, -1], [35, .5, .5], [38, 3, 1], [37, 2, 1.5],
  [37, .5, 2.5], [36, .5, .5], [38, 1.5, 1.5], [35, 1.5, 1], [32, 2, .5],
  [36, 2.5, -.5], [34, 1, .5], [35, 3, -.5], [32, 2, 1], [34, 0, .5],
  [35, .5, -.5], [30, 0, 1], [38, 4, -.5], [38, 1.5, 2.5], [38, 1.5, 2], [38, 1.5, .5],
  [38, .5, 2.5],
];

// Sizes in card-width units, fitted to the line breaks of each shelf entry.
const quoteSizes = [
  6.5, 5.8, 8.7, 7, 6.9, 6.2, 7.2, 7.8, 8.4, 7.5,
  9.6, 8.2, 7, 9, 9.6, 6.1, 6.9, 9.2, 6.2, 9.2,
  8.6, 6, 9.1, 8.7, 6.3, 5.7, 7.6, 5.5, 9.6, 6.4, 9.2, 6.9,
];

export default function Poster({
  id,
  enlarged,
}: {
  id: number;
  enlarged: boolean;
}) {
  const [back, flip] = useState(false);
  const [fallback, retry] = useState<number | null>(null);
  const entry = posters[id];
  const [name, words, story, quote, speaker] = books[id];
  const front = (
    <span
      className="poster-front"
      aria-hidden={back}
      style={{
        backgroundImage: `url("${previews.src}")`,
        backgroundSize: "600% 600%",
        backgroundPosition: `${(id % 6) * 20}% ${Math.floor(id / 6) * 20}%`,
      }}
    >
      {enlarged && (
        <Image
          key={id}
          src={fallback === id ? entry.backup : entry.poster}
          alt=""
          unoptimized
          loading="lazy"
          fill
          onError={() => retry(id)}
        />
      )}
      <strong>{name}</strong>
    </span>
  );
  if (!enlarged) return front;
  const width = edges[id + 1] - edges[id];
  const [height, dx, dy] = emblems[id];

  return (
    <button type="button" className="poster-flip" aria-pressed={back} onClick={() => flip(!back)}>
      <span className="poster-slide">
        <span className="poster-rotor">
          {front}
          <span className="poster-back" aria-hidden={!back}>
            <span
              aria-hidden="true"
              className="poster-emblem"
              data-crest={id === 1 ? "wings" : undefined}
              style={{
                aspectRatio: width / height,
                translate: `${-100 * dx / width}% ${-100 * dy / height}%`,
                backgroundSize: `${100 * sheetWidth / width}% ${100 * sheetHeight / height}%`,
                backgroundPositionX: `${100 * edges[id] / (sheetWidth - width)}%`,
                filter: paleSpines.has(id) ? "invert(1)" : undefined,
              }}
            />
            <span className="poster-heading">
              <strong style={{ fontSize: name.length > 20 ? "7.6cqw" : name.length > 11 ? "9cqw" : undefined }}>{name}</strong>
              <small>#{String(id + 1).padStart(2, "0")}</small>
            </span>
            <span lang="ja">{entry.japanese}</span>
            <span className="poster-notes">
              <span>
                <small>The story</small>
                {story}
              </span>
              <span>
                <span className="poster-divider" aria-hidden="true">{dividers[name]}</span>
                <small>Favourite line</small>
                <em style={{ fontSize: `${quoteSizes[id]}cqw` }}>“{quote}”</em>
                <cite>{speaker}</cite>
              </span>
            </span>
            <span className="poster-words">{words}</span>
          </span>
        </span>
      </span>
      <span className="poster-hint">
        <Rotate3d size={16} />
        {back ? "Flip back" : "Flip for details"}
      </span>
    </button>
  );
}
