"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_SITE_CONTENT, FEATURED_FILM } from "@/data/portfolio";
import type { Film, HeroContent } from "@/types/cms";
import FallbackImage from "./FallbackImage";

interface HeroProps {
  content?: HeroContent;
  featuredFilm?: Film;
  onOpenVideo: (film: Film) => void;
}

const pad = (x: number) => String(x).padStart(2, "0");

export default function Hero({
  content = DEFAULT_SITE_CONTENT.hero,
  featuredFilm = FEATURED_FILM,
  onOpenVideo,
}: HeroProps) {
  const headerRef = useRef<HTMLElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    let rafId = 0;

    const tick = () => {
      if (document.visibilityState === "visible" && tcRef.current) {
        const f = Math.floor((performance.now() - start) / (1000 / 24));
        tcRef.current.textContent = `${pad(Math.floor(f / 86400))}:${pad(
          Math.floor(f / 1440) % 60
        )}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView]);

  return (
    <header ref={headerRef} className="hero">
      <div className="hero-bg">
        <FallbackImage
          src={content.backgroundUrl || "/setup.jpg"}
          fallbackSrc="/setup.jpg"
          alt="Editing setup"
          fill
          priority
          quality={80}
          sizes="100vw"
          className="hero-bg-img"
        />
      </div>
      <div className="vf mono">
        <span className="rec">{content.recLabel}</span>
        <span className="tc" id="tc" ref={tcRef}>
          00:00:00:00
        </span>
        <span className="info">{content.cameraInfo}</span>
      </div>
      <div className="hero-text">
        <span className="phone-credit">{content.credit}</span>
        <h1 className="serif">
          {content.titlePrefix}
          <br />
          {content.titleLine2} <i>{content.titleHighlight}</i>
        </h1>
        <p>{content.description}</p>
        <div className="cta">
          <button
            className="btn fill"
            id="featured"
            onClick={() => onOpenVideo(featuredFilm)}
          >
            {content.primaryCtaLabel}
          </button>
          <a href="#promotion" className="btn">
            {content.secondaryCtaLabel}
          </a>
        </div>
      </div>
    </header>
  );
}
