"use client";

import GamesRack from "@/components/games/GamesRack";
import { pcGames } from "@/components/games/pcGames";
import { useSearchParams } from "next/navigation";
import { BookOpen, Gamepad2 } from "lucide-react";
import Bookshelf from "@/components/bookshelf/Bookshelf";
import { warmRack } from "@/components/warmRack";
import HomeReturnLink from "@/components/HomeReturnLink";
import { books } from "@/data/animeCollection";
import { manga } from "@/data/anime";

const ArrowLeft = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M10 3L5 8l5 5" />
  </svg>
);

const tabs = [
  { key: "anime", label: "Anime", Icon: BookOpen, size: 15 },
  { key: "games", label: "Games", Icon: Gamepad2, size: 16 },
] as const;

export default function Collection() {
  const params = useSearchParams();
  const title = params.get("title");
  const tab = params.get("tab");
  const active = tab === "games" ? "games" : "anime";

  return (
    <div className="collection-page">
      <main className="proj-page-main">
        <div className="wrap collection">
          <div className="proj-detail-back-wrap a0">
            <HomeReturnLink section="beyond-code">
              <ArrowLeft /> <span className="btn-label">Back to Home</span>
            </HomeReturnLink>
            <span className="collection-count">
              {active === "anime" ? books.length + " titles" : pcGames.length + " games"}
            </span>
          </div>
          <header className="proj-page-header a1">
            <h1 className="sr-only">Beyond Code</h1>
            <div className="section-head section-head-split">
              <span className="section-title">Beyond Code</span>
            </div>
            <nav className="collection-switch" data-active={active} aria-label="Collection">
              {tabs.map(({ key, label, Icon, size }) => (
                <a
                  key={key}
                  href={`/beyond-code?tab=${key}`}
                  aria-current={active === key ? "page" : undefined}
                  onPointerEnter={() => warmRack(key)}
                  onFocus={() => warmRack(key)}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                    event.preventDefault();
                    if (active !== key) window.history.replaceState(null, "", event.currentTarget.href);
                  }}
                >
                  <Icon size={size} aria-hidden /> {label}
                </a>
              ))}
              <span className="collection-highlight" aria-hidden="true">
                {tabs.map(({ key, label, Icon, size }) => (
                  <span key={key}><Icon size={size} /> {label}</span>
                ))}
              </span>
            </nav>
          </header>
          {active !== "games" && (
            <section className="rack-lab collection-rack" aria-label="Anime">
              <Bookshelf selected={manga.findIndex(([slug]) => slug === title)} />
            </section>
          )}
          {active !== "anime" && (
            <section className="collection-rack games-space" aria-label="Games">
              <GamesRack />
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
