"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { readHomePosition } from "@/lib/homeReturn";

export default function HomeReturnLink({
  section,
  children,
}: {
  section: "blog" | "beyond-code";
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <Link
      href={`/#${section}`}
      className="proj-detail-back"
      prefetch={false}
      scroll={false}
      onNavigate={(event) => {
        // Only use the heading anchor when there is no exact position to restore.
        if (readHomePosition()?.section !== section) return;
        event.preventDefault();
        router.push("/", { scroll: false });
      }}
    >
      {children}
    </Link>
  );
}
