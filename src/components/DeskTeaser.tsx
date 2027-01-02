"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";
import miniature from "./desk-miniature-left.webp";
import styles from "./DeskTeaser.module.css";

export default function DeskTeaser({ href = "/my-desk" }: { href?: string }) {
  const card = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const target = card.current;
    if (!target || !matchMedia("(hover: none) and (prefers-reduced-motion: no-preference)").matches) return;
    let timer: number;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .65) return;
      const image = target.querySelector("img");
      if (!image?.naturalWidth) return;
      observer.disconnect();
      timer = window.setTimeout(() => {
        target.classList.add(styles.reveal);
        timer = window.setTimeout(() => target.classList.remove(styles.reveal), 1800);
      }, 350);
    }, { threshold: .65 });
    const observe = () => observer.observe(target);
    const image = target.querySelector("img");
    if (image?.complete) observe();
    else image?.addEventListener("load", observe);
    return () => {
      window.clearTimeout(timer);
      target.classList.remove(styles.reveal);
      image?.removeEventListener("load", observe);
      observer.disconnect();
    };
  }, []);

  return (
    <Link ref={card} href={href} prefetch={false} className={styles.setup}>
      <div>
        <h3>Where I build things.</h3>
        <p>A little look at my everyday setup.</p>
        <span className="btn btn-line proj-view-all-btn"><span className="btn-label">View my desk</span><ArrowRight size={13}/></span>
      </div>
      <span className={styles.model} aria-hidden="true">
        <Image src={miniature} alt="" unoptimized draggable={false}/>
        {[styles.screen, styles.keys, styles.fans].map(part => (
          <span key={part} className={part} style={{backgroundImage: `url("${miniature.src}")`}}/>
        ))}
      </span>
    </Link>
  );
}
