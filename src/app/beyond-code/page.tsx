import GamesRack from "@/components/games/GamesRack";
import { pcGames } from "@/components/games/pcGames";
import { BookOpen, Gamepad2 } from "lucide-react";
import Bookshelf from "@/components/bookshelf/Bookshelf";
import Link from "next/link";
import HomeReturnLink from "@/components/HomeReturnLink";
import { books } from "@/data/animeCollection";
import { manga } from "@/data/anime";
import "./collection.css";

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

export const metadata = {
  title: "Beyond Code — Yugendhra E",
  description: "Explore Yugendhra’s collection of anime, films and PC games.",
  alternates: { canonical: "/beyond-code" },
};

export default async function Collection({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; title?: string }>;
}) {
  const { tab, title } = await searchParams;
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
            <nav className="collection-switch" aria-label="Collection">
              <Link replace prefetch={false} href="/beyond-code?tab=anime" aria-current={active === "anime" ? "page" : undefined}>
                <BookOpen size={15} aria-hidden /> Anime
              </Link>
              <Link replace prefetch={false} href="/beyond-code?tab=games" aria-current={active === "games" ? "page" : undefined}>
                <Gamepad2 size={16} aria-hidden /> Games
              </Link>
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
