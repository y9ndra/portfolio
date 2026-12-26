import screen from "./games/sekiro-screen.jpg";
import sekiro from "./games/sekiro-case.jpg";
import redemption from "./games/red-dead-case.jpg";
import wood from "./bookshelf/tall.webp";
import books from "./bookshelf/spines.webp";
import merry from "./bookshelf/merry.webp";
import cabinet from "./games/walnut-unit.webp";
import cases from "./games/spines.webp";
import headset from "./games/headset.webp";
import pad from "./games/pad.webp";
import plant from "./games/pothos.webp";

const artwork = {
  anime: [wood, books, merry],
  games: [wood, cabinet, cases, screen, sekiro, redemption, headset, pad, plant],
};

const requested = new Set<string>();

// Only fetch the artwork for a destination the visitor points to or focuses.
export function warmRack(tab: keyof typeof artwork) {
  for (const { src } of artwork[tab]) {
    if (requested.has(src)) continue;
    requested.add(src);
    const image = new Image();
    image.src = src;
    image.decode().catch(() => requested.delete(src));
  }
}
