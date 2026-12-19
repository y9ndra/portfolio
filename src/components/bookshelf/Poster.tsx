import Image from "next/image";
import { useState } from "react";
import { Rotate3d } from "lucide-react";
import { books, series } from "@/data/animeCollection";
import posters from "./posters.json";
import previews from "./previews.webp";

export default function Poster({
  id,
  enlarged,
}: {
  id: number;
  enlarged: boolean;
}) {
  const [back, flip] = useState(false);
  const [fallback, retry] = useState(false);
  const entry = posters[id];
  const [name, genre] = books[id];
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
          src={fallback ? entry.backup : entry.poster}
          alt=""
          unoptimized
          loading="lazy"
          fill
          onError={() => retry(true)}
        />
      )}
      <strong>{name}</strong>
    </span>
  );
  if (!enlarged) return front;
  const facts = [
    ["Format", id < series.length ? "TV series" : "Film"],
    ["Genre", genre],
    ["Released", entry.year],
    ["Studio", entry.studio],
  ];
  return (
    <button
      type="button"
      className="poster-flip"
      aria-pressed={back}
      onClick={() => flip(!back)}
    >
      <span className="poster-rotor">
        {front}
        <span className="poster-back" aria-hidden={!back}>
          <small>Collection / {String(id + 1).padStart(2, "0")}</small>
          <strong>{name}</strong>
          <span lang="ja">{entry.japanese}</span>
          <span className="poster-facts">
            {facts.map(([key, value]) => (
              <span key={key}>
                {key}
                <b>{value}</b>
              </span>
            ))}
          </span>
        </span>
      </span>
      <span className="poster-hint">
        <Rotate3d size={16} />
        {back ? "Show poster" : "Flip for details"}
      </span>
    </button>
  );
}
