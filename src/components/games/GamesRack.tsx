"use client";

import { pcGames as games } from "./pcGames";
import { GameSpine } from "./GameCard";
import { arrange, wallUnit as design } from "./layout";
import "./rack.css";

const positions = arrange(design);

export default function GamesRack() {
  return (
    <div className="games-collection">
      <div className="gm-stage v8 living studio studio-19 spacious">
        <div className="gm-room" style={{
          "--unit": "2.7cqw", "--length": "14.4cqw", "--phones": "78cqw",
          "--pad": "33cqw", "--plant": "77cqw", "--surface": "70.7cqw",
        } as React.CSSProperties}>
          <div className="gm-walnut-unit" aria-hidden="true">
            <div className="gm-rail" />
            <div className="gm-bookends" />
            <div className="gm-side-panel"><span /><span /><span /></div>
            <div className="gm-cubbies"><span /><span /><span /></div>
          </div>
          <div className="gm-dock" aria-hidden="true" />
          <div className="gm-screen pc-screen" style={{left:"8cqw",top:"23cqw",width:"60cqw",height:"33.75cqw"}}>
            <span className="gm-art gm-pc-art" style={{ backgroundImage: "url(" + games[0].art + ")" }} />
          </div>
          <div className="gm-cases">
            {games.map(({ name, kind, art }, i) => (
              kind !== "stack" && <button key={name} disabled data-case={kind} aria-label={name} style={positions[i]}>
                <span className="gm-cover">
                  {kind === "face" ? <>
                    <span className="gm-art gm-pc-cover" aria-hidden="true"
                      style={{ backgroundImage: "url(" + art.replace("header.jpg", "library_600x900.jpg") + ")" }} />
                    <svg className="gm-print" viewBox="0 0 100 120" aria-hidden="true">
                      <path fill="#eeeae1" d="M8 0h92v14H8z" />
                      <text x="19" y="11" fontSize="11" fill="#111">PC</text>
                    </svg>
                  </> : <GameSpine i={i} />}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
