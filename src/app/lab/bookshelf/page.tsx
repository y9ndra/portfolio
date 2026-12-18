"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import Bookshelf from "@/components/bookshelf/Bookshelf";
import walnut from "@/components/bookshelf/tall.webp";

export default function BookshelfLab() {
  const [base, setBase] = useState(2);
  const [mode, setMode] = useState("Both");
  return (
    <main className="rack-lab">
      <header>
        <Link href="/lab/beyond-code">
          <ArrowLeft size={15} /> All concepts
        </Link>
        <Link href="/lab/games">Games lab</Link>
        <div>
          {["Both", "Light", "Dark"].map((m) => (
            <button
              key={m}
              aria-pressed={mode === m}
              onClick={() => {
                setMode(m);
                show(null);
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </header>
      <p>
        Hover to preview · Select a book to open · Films on the bottom shelf
      </p>
      <div className="base-picker" role="group" aria-label="Bookcase base">
        {["Recessed wood", "Short wooden feet", "Floor-standing", "Floating base", "Metal feet", "Framed plinth", "Original"].map((label, i) => (
          <button key={label} aria-pressed={base === i + 1} onClick={() => setBase(i + 1)}>
            <span className="base-sample" data-base={i + 1} aria-hidden="true">
              <Image src={walnut} alt="" unoptimized />
              <span className="rack-foot" />
            </span>
            {label}
          </button>
        ))}
      </div>
      <Bookshelf mode={mode} base={base} />
    </main>
  );
}
