"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FEATURED_FILM, type Film } from "@/data/portfolio";

interface HeroProps {
  onOpenVideo: (film: Film) => void;
}

const pad = (x: number) => String(x).padStart(2, "0");

export default function Hero({ onOpenVideo }: HeroProps) {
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
        <Image
          src="/setup.jpg"
          alt="Editing setup"
          fill
          priority
          quality={80}
          sizes="100vw"
          className="hero-bg-img"
        />
      </div>
      <div className="vf mono">
        <span className="rec">REC</span>
        <span className="tc" id="tc" ref={tcRef}>
          00:00:00:00
        </span>
        <span className="info">4K · 24FPS · ISO 800 · f/1.8</span>
      </div>
      <div className="hero-text">
        <span className="phone-credit">Video editor &amp; cinematographer</span>
        <h1 className="serif">
          Stories told
          <br />
          in <i>frames.</i>
        </h1>
        <p>
          I cut promotional reels and event films, from fashion shoots and café
          openings to nights at the racetrack.
        </p>
        <div className="cta">
          <button
            className="btn fill"
            id="featured"
            onClick={() => onOpenVideo(FEATURED_FILM)}
          >
            ▶ Watch KartX
          </button>
          <a href="#promotion" className="btn">
            View Work
          </a>
        </div>
      </div>
    </header>
  );
}

