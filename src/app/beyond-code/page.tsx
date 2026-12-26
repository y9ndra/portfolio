import type { Metadata } from "next";
import { Suspense } from "react";
import wood from "@/components/bookshelf/tall.webp";
import Collection from "./Collection";
import "./collection.css";

export const metadata: Metadata = {
  title: "Beyond Code — Yugendhra E",
  description: "Explore Yugendhra’s collection of anime, films and games.",
  alternates: { canonical: "/beyond-code" },
};

export default function CollectionPage() {
  return (
    <>
      <link rel="preload" as="image" href={wood.src} />
      <Suspense fallback={
        <div className="collection-page" aria-busy="true">
          <h1 className="sr-only">Beyond Code</h1>
        </div>
      }>
        <Collection />
      </Suspense>
    </>
  );
}
