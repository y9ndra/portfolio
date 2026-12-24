import Link from "next/link";
import type { ReactNode } from "react";

export default function HomeReturnLink({
  section,
  children,
}: {
  section: "blog" | "beyond-code";
  children: ReactNode;
}) {
  return (
    <Link
      href={`/#${section}`}
      className="proj-detail-back"
      prefetch={false}
      scroll={false}
    >
      {children}
    </Link>
  );
}
