import type { Metadata } from "next";
import Desk from "./Desk";

export const metadata: Metadata = {
  title: "My Desk — Yugendhra E",
  description: "Explore Yugendhra’s everyday workspace in 3D, from the curved monitor to the keyboard and desk accessories.",
  alternates: { canonical: "/my-desk" },
};

export default function MyDeskPage() {
  return <Desk />;
}
