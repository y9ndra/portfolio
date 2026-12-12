"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { BLOGS } from "@/data/portfolio";
import { useCardTilt } from "@/hooks/useCardTilt";

type BlogCardProps = (typeof import("@/data/portfolio").BLOGS)[number] & { delay: string };

const EyeIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ display: "inline-block", verticalAlign: "-0.15em", marginRight: "4px" }}
    aria-hidden
  >
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

function BlogCard({ id, title, description, image, readTime, delay }: BlogCardProps) {
  const [imgErr, setImgErr] = useState(false);
  const [views, setViews] = useState<number | null>(null);
  const showImg = !!image && !imgErr;
  const { cardRef, glareRef } = useCardTilt<HTMLElement>();

  useEffect(() => {
    // Fetch views count for this blog
    fetch(`/api/views?id=${encodeURIComponent(id)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.views === "number") {
          setViews(data.views);
        }
      })
      .catch((err) => console.error("Error fetching card views:", err));
  }, [id]);

  return (
    <Link
      href={`/blog/${id}`}
      className="blog-card-link"
      aria-label={`Read ${title}`}
      data-reveal
      data-delay={delay}
    >
      <article
        ref={cardRef}
        id={`blog-${id}`}
        className="blog-item corner-box tilt-card"
      >
        <div ref={glareRef} className="card-glare" aria-hidden="true" />
        {/* Left: image */}
        <div className="blog-img-col">
          {showImg ? (
            <div className="blog-img-wrap">
              <Image
                src={image}
                alt={title}
                fill
                sizes="(max-width: 768px) 100vw, 240px"
                style={{ objectFit: "contain" }}
                onError={() => setImgErr(true)}
              />
            </div>
          ) : (
            <div className="blog-img-wrap blog-img-empty">
              <span className="blog-img-placeholder">No Preview</span>
            </div>
          )}
        </div>

        {/* Right: content */}
        <div className="blog-body">
          <div className="blog-row">
            <h3 className="blog-name">{title}</h3>
            <div className="blog-meta">
              <span className="blog-meta-item">{readTime}</span>
              <span className="blog-meta-item">
                <EyeIcon />
                {views !== null ? views.toLocaleString() : "—"}
              </span>
            </div>
          </div>
          <p className="blog-desc">{description}</p>
          <span className="blog-read-more">Read post <span className="action-arrow" aria-hidden="true">→</span></span>
        </div>
      </article>
    </Link>
  );
}

export default function Blog() {
  return (
    <section id="blog" className="section" aria-label="Blog">
      <div className="wrap">

        <div className="section-head" data-reveal>
          <span className="section-title">Blog</span>
          <div className="section-rule" />
        </div>

        <div className="blog-list">
          {BLOGS.filter(b => b.id === "node-js-the-accidental-backend").map((b, i) => (
            <BlogCard key={b.id} {...b} delay={String((i % 3) + 1)} />
          ))}
        </div>

      </div>
    </section>
  );
}
