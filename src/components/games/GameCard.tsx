import spines from "./spines.webp";
import { pcGames } from "./pcGames";

export function GameSpine({ i }: { i: number }) {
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
}
