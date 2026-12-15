import Link from "next/link";
import { manga } from "@/data/anime";
import "./collection.css";

export const metadata = { title: "Beyond Code — Yugendhra E" };

export default async function Collection({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; title?: string }>;
}) {
  const { tab, title } = await searchParams;
  const active = tab === "games" || tab === "anime" ? tab : "all";

  return (
    <main className="wrap collection">
      <Link href="/#beyond-code" scroll={false}>← Back home</Link>
      <h1>Beyond Code</h1>
      <nav aria-label="Collection">
        {["All", "Anime", "Games"].map(label => {
          const id = label.toLowerCase();
          return (
            <Link key={id} replace href={id === "all" ? "/beyond-code" : `/beyond-code?tab=${id}`}
              aria-current={active === id ? "page" : undefined}>
              {label}
            </Link>
          );
        })}
      </nav>
      {active !== "games" && (
        <section>
          <h2>Anime</h2>
          <ul>
            {manga.map(([slug, name]) => (
              <li key={slug} aria-current={title === slug ? "true" : undefined}>{name}</li>
            ))}
          </ul>
        </section>
      )}
      {active !== "anime" && (
        <section>
          <h2>Games</h2>
          <ul><li>Sekiro</li></ul>
        </section>
      )}
    </main>
  );
}
