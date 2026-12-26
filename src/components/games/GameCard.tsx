import spines from "./spines.webp";
import { memo, useState } from "react";
import Image from "next/image";
import { Rotate3d, Gamepad2 } from "lucide-react";
import previews from "./previews.webp";
import { pcGames } from "./pcGames";
const num = (i: number) => String(i + 1).padStart(2, "0");
// Detail coordinates use the 100 by 150 preview tiles as a common reference.
function GameWatermark({ id, cover }: { id: number; cover: string }) {
  const { name, detail: { x, y, size, invert, boost } } = pcGames[id];
  const agent = name === "Valorant";
  const src = agent ? "https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/displayicon.png" : cover;
  return (
    <span className="game-mark" aria-hidden>
      <span style={{
        width: 10000 / size + "%",
        aspectRatio: agent ? "1" : "2 / 3",
        left: (50 - x * 100 / size) + "%",
        top: (50 - y * 100 / size) + "%",
        backgroundImage: "url(" + src + ")",
        filter: invert ? "invert(1)" : boost ? "brightness(" + boost + ")" : undefined,
      }} />
    </span>
  );
}

export function GameCard({ id }: { id: number }) {
  const game = pcGames[id];
  const [back, setBack] = useState(false);
  const [failed, setFailed] = useState("");
  const base = game.art.match(/^.*steamstatic.*apps\/\d+\//)?.[0];
  const cover = game.caseArt ?? (base && base + (game.coverFolder ? game.coverFolder + "/" : "") + "library_600x900.jpg");
  const portrait = cover && failed !== cover;
  return (
    <button type="button" className="poster-flip" aria-pressed={back}
      onClick={() => setBack(!back)}>
      <span className="poster-slide">
        <span className="poster-rotor">
          <span className="poster-front" aria-hidden={back} style={{
            backgroundImage: `url("${previews.src}")`,
            backgroundSize: "700% 400%",
            backgroundPosition: `${(id % 7) * 100 / 6}% ${Math.floor(id / 7) * 100 / 3}%`,
          }}>
            <Image key={game.name} fill unoptimized loading="eager" fetchPriority="high" src={portrait ? cover : game.art}
              alt="" onError={() => cover && setFailed(cover)} />
            <strong>{game.name}</strong>
          </span>
          <span className="poster-back" aria-hidden={!back}>
            <GameWatermark id={id} cover={portrait ? cover : game.art} />
            <span className="poster-heading">
              <strong style={{ fontSize: game.name.length > 20 ? "7.6cqw" : game.name.length > 11 ? "9cqw" : undefined }}>
                {game.name.replace("Spider-Man", "Spider‑Man")}
              </strong>
              <small>#{num(id)}</small>
            </span>
            <span className="poster-notes">
              <span>
                <small>About the game</small>
                {game.about}
              </span>
              <span>
                <span className="poster-divider"><Gamepad2 aria-hidden /></span>
                <small>My experience</small>
                <em style={{ fontSize: game.experience.length > 80 ? "5.35cqw" : "6cqw" }}>
                  &ldquo;{game.experience}&rdquo;
                </em>
              </span>
            </span>
            <span className="poster-words">{game.words}</span>
          </span>
        </span>
      </span>
      <span className="poster-hint"><Rotate3d size={16} />{back ? "Flip back" : "Flip for details"}</span>
    </button>
  );
}

export const GameSpine = memo(function GameSpine({ i }: { i: number }) {
  const { label, spine, kind } = pcGames[i];
  return (
    <span className="gm-binding pc-sleeve" aria-hidden="true">
      <svg viewBox="0 0 144 24" preserveAspectRatio="none">
        <rect x="2" y="1" width="19" height="22" fill="#eeeae3" />
        <text x="11.5" y="16" fill="#111" fontSize="12" transform={kind === "standing" ? "rotate(-90 11.5 12)" : undefined}>PC</text>
        <text x="75" y="17" fontSize="14" textLength={Math.min(95, label.length * 10)} lengthAdjust="spacingAndGlyphs">{label}</text>
        {spine && (
          <svg x="21" y="1" width="107" height="22" viewBox={`${i % 7 * 128} ${Math.floor(i / 7) * 32} 128 32`} preserveAspectRatio="none" overflow="hidden">
            <image style={{ filter: spine }} href={spines.src} width="896" height="128" preserveAspectRatio="none" />
          </svg>
        )}
        <path d="M131 7h9v7h-9zm2 9h5" stroke="#eee" strokeWidth="1.3" fill="none" />
      </svg>
    </span>
  );
});
