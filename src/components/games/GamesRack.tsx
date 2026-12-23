"use client";

import { pcGames as games } from "./pcGames";
import { GameSpine } from "./GameCard";
import "./rack.css";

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
            {games.map(({ name, kind }, i) => (
              kind === "standing" && <button key={name} disabled data-case={kind} aria-label={name} style={{left: (5 + i * 2.7) + "cqw", top: "-1cqw"}}>
                <span className="gm-cover"><GameSpine i={i} /></span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
