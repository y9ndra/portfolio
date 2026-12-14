import Link from "next/link";
import { manga } from "@/data/anime";
import "./collection.css";

export const metadata = { title: "Beyond Code — Yugendhra E" };

export default function Collection() {
  return (
    <main className="wrap collection">
      <Link href="/#beyond-code">← Back home</Link>
      <h1>Beyond Code</h1>
        <section>
          <h2>Anime</h2>
          <ul>
            {manga.map(([slug, name]) => (
              <li key={slug}>{name}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Games</h2>
          <ul><li>Sekiro</li></ul>
        </section>
    </main>
  );
}
