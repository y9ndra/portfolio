"use client";

import { useEffect } from "react";
import Hero           from "@/components/Hero";
import Skills         from "@/components/Skills";
import Experience     from "@/components/Experience";
import Projects       from "@/components/Projects";
import OpenSource     from "@/components/OpenSource";
import Blog           from "@/components/Blog";
import BeyondCode     from "@/components/BeyondCode";
import Contact        from "@/components/Contact";
import QuoteSection    from "@/components/QuoteSection";
import Footer         from "@/components/Footer";
import { useScrollReveal } from "@/hooks/useScrollReveal";


export default function HomeContent() {
  useScrollReveal();

  useEffect(() => {
    if (window.location.hash) {
      const timer = setTimeout(() => {
        window.history.replaceState(null, "", window.location.pathname);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <>
      <main style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: "100%", overflowX: "clip" }}>
        
        {/* Hero / About combined */}
        <Hero />


        {/* Work Experience */}
        <Experience />

        {/* Projects */}
        <Projects />

        {/* Open Source */}
        <OpenSource />

        {/* Blog */}
        <Blog />

        {/* Skills */}
        <Skills />

        <BeyondCode />

        {/* Contact */}
        <Contact />

        {/* Quote */}
        <QuoteSection />
      </main>
      <Footer />
    </>
  );
}
