import type { Metadata } from "next";
import { PERSONAL } from "@/data/portfolio";
import HomeContent from "./HomeContent";
import { siteUrl } from "./site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const profile = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: siteUrl.href,
  name: PERSONAL.name,
  mainEntity: {
    "@type": "Person",
    "@id": new URL("#person", siteUrl).href,
    name: PERSONAL.name,
    alternateName: ["Yugendhra", "Yugendra", "y9ndra"],
    jobTitle: PERSONAL.title,
    url: siteUrl.href,
    image: new URL(PERSONAL.avatar, siteUrl).href,
    sameAs: [PERSONAL.github, PERSONAL.linkedin, PERSONAL.leetcode],
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profile).replace(/</g, "\\u003c") }}
      />
      <HomeContent />
    </>
  );
}
