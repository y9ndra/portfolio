"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Moon, Sun, Columns2 } from "lucide-react";
import "./tabletops.css";

const variants = [
  ["covers", "Game covers"],
  ["cases", "Physical cases"],
  ["scene", "Featured landscape"],
  ["monitor", "Gaming monitor"],
  ["carts", "Collectible cartridges"],
  ["carousel", "Screen carousel"],
] as const;

const games = ["Minecraft", "Red Dead Redemption 2", "Elden Ring"];
const styles = [
  ["wash", "Monochrome watercolor"],
  ["ink", "Manga ink"],
  ["mini", "Realistic miniature"],
  ["clay", "Stylized 3D"],
  ["vintage", "Vintage watercolor"],
] as const;

const modes = [
  { name: "Both", Icon: Columns2 },
  { name: "Light", Icon: Sun },
  { name: "Dark", Icon: Moon },
] as const;

export default function ShelfLab() {
  const [mode, setMode] = useState<"Both" | "Light" | "Dark">("Both");
  const [selected, select] = useState(0);
  const [gaming, setGaming] = useState(true);
  const [game, setGame] = useState(0);
  const start = useRef<number | null>(null);
  const choices = gaming ? variants : styles;
  const themes = mode === "Both" ? ["Light", "Dark"] : [mode];
  const [slug, title] = choices[selected];

  return <main className="shelf-lab">
    <header>
      <Link href="/"><ArrowLeft size={15}/> Portfolio</Link>
      <div role="group" aria-label="Preview lighting">
        {modes.map(({ name, Icon }) => <button key={name} aria-pressed={mode === name} onClick={() => setMode(name)}>
          <Icon size={15}/>{name}
        </button>)}
      </div>
    </header>
    <div className="shelf-title">
      <h1>{gaming ? "Gaming displays" : "Artwork styles"}</h1>
      <button onClick={() => { setGaming(!gaming); select(0); }}>{gaming ? "Artwork styles" : "Gaming displays"} ↗</button>
    </div>
    <section className="shelf-comparison" aria-label={title}>
      {themes.map(theme => <div key={theme} data-theme={theme.toLowerCase()}>
        <span className="section-title">Beyond Code</span>
        <div className="shelf-image">
          <Image src={`/lab/shelves/${slug === "carousel" ? "scene" : slug}-${theme.toLowerCase()}.webp`}
            width={1350} height={450} unoptimized loading="eager" alt={`${title} shelf in ${theme.toLowerCase()} mode`}/>
          {(slug === "scene" || slug === "carousel") && <div className="game-screen">
            <Image src={`/lab/shelves/game-${slug === "scene" ? 1 : game}.webp`} width={440} height={240}
              alt={games[slug === "scene" ? 1 : game]} draggable={false} unoptimized />
          </div>}
          {slug === "carousel" && <>
            {[0,2].map((id,i) => <button key={id} className={`game-cart cart-${i}`} aria-label={games[id]}
              onMouseEnter={() => setGame(id)} onClick={() => setGame(id)}/>)}
            <button className="game-screen" aria-label="Next game" onPointerDown={event => {
              start.current = event.clientX;
              event.currentTarget.setPointerCapture(event.pointerId);
            }} onPointerCancel={() => { start.current = null; }}
              onClick={event => {
                const backward = event.detail > 0 && start.current !== null && event.clientX - start.current > 15;
                setGame((game + (backward ? -1 : 1) + games.length) % games.length);
                start.current = null;
              }}/>
          </>}
        </div>
        <div className="shelf-links">
          <span>Anime <ArrowUpRight size={15}/></span>
          <span>Games <ArrowUpRight size={15}/></span>
        </div>
      </div>)}
    </section>
    {slug === "carousel" && <div className="game-picker">
      {games.map((name,i) => <button key={name} aria-pressed={game===i} onClick={()=>setGame(i)}>{name}</button>)}
    </div>}
    <nav aria-label="Shelf options">
      {choices.map(([id, name], i) => <button key={id} aria-pressed={selected === i} onClick={() => select(i)}>
        <Image src={`/lab/shelves/${id}-thumb.webp`} width={360} height={120} alt="" unoptimized/>
        {name}
      </button>)}
    </nav>
  </main>;
}
