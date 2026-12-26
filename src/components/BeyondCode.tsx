import { warmRack } from "./warmRack";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { edges, sheetHeight } from "./bookshelf/spines";
import { manga } from "@/data/anime";
import Image from "next/image";
import "./BeyondCode.css";

export default function BeyondCode() {
  return (
    <section id="beyond-code" className="section" aria-label="Beyond Code">
      <div className="wrap">
        <div className="section-head" data-reveal>
          <span className="section-title">Beyond Code</span>
          <div className="section-rule" />
        </div>
        <div className="media-shelf" data-reveal>
          <div className="shelf-objects">
            <div className="shelf-manga">
              <span className="shelf-bookend" aria-hidden="true" />
              {manga.map(([slug, title], index) => {
                const width = edges[index + 1] - edges[index];
                const sheetWidth = edges[manga.length];
                return (
                  <Link onPointerEnter={() => warmRack("anime")} onFocus={() => warmRack("anime")} className="shelf-volume" key={slug} href={`/beyond-code?tab=anime&title=${slug}`} aria-label={`View ${title} in Anime`} style={{ aspectRatio: width / sheetHeight }}>
                    <span
                      className="shelf-jacket"
                      aria-hidden="true"
                      style={{
                        backgroundSize: (100 * sheetWidth / width) + "% 100%",
                        backgroundPositionX: (100 * edges[index] / (sheetWidth - width)) + "%",
                      }}
                    />
                  </Link>
                );
              })}
            </div>
            <Link onPointerEnter={() => warmRack("games")} onFocus={() => warmRack("games")} className="shelf-handheld" href="/beyond-code?tab=games" aria-label="View games">
              <Image src="/assets/shelf/sekiro.webp" alt="Handheld displaying Wolf overlooking Ashina Castle in Sekiro" width={780} height={391} unoptimized draggable={false}/>
            </Link>
            <Link onPointerEnter={() => warmRack("games")} onFocus={() => warmRack("games")} className="shelf-controller" href="/beyond-code?tab=games" aria-label="View games">
              <Image src="/assets/shelf/controller.webp" alt="Game controller" width={400} height={226} unoptimized draggable={false}/>
            </Link>
          </div>
          <div className="shelf-plank" aria-hidden="true" />
          <div className="proj-view-all-wrap">
            <Link onPointerEnter={() => warmRack("anime")} onFocus={() => warmRack("anime")} className="btn btn-line proj-view-all-btn" href="/beyond-code">
              <span className="btn-label">View collection</span>
              <ArrowRight size={12} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
