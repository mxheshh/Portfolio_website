"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type { Film, FilmsSectionContent } from "@/types/cms";
import FilmCard from "./FilmCard";
import Reveal from "./Reveal";

interface PromotionSectionProps {
  content?: FilmsSectionContent;
  isModalOpen: boolean;
  onOpenVideo: (film: Film) => void;
}

export default function PromotionSection({
  content = DEFAULT_SITE_CONTENT.promotion,
  isModalOpen,
  onOpenVideo,
}: PromotionSectionProps) {
  const reelsRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const getReelStep = () => {
    const el = reelsRef.current;
    if (!el || el.children.length < 2) return 0;
    const first = el.children[0] as HTMLElement;
    const second = el.children[1] as HTMLElement;
    return second.offsetLeft - first.offsetLeft;
  };

  const updateArrows = useCallback(() => {
    const el = reelsRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft >= 1);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    const step = getReelStep();
    if (step > 0) {
      setActiveIndex(Math.round(el.scrollLeft / step));
    }
  }, []);

  useEffect(() => {
    const el = reelsRef.current;
    if (!el) return;
    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    const ro = new ResizeObserver(updateArrows);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      ro.disconnect();
    };
  }, [updateArrows]);

  const stepReels = (direction: number) => {
    const el = reelsRef.current;
    if (!el) return;
    const step = getReelStep();
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    el.scrollBy({
      left: direction * step,
      behavior: reduced ? "instant" : "smooth",
    });
  };

  return (
    <section id="promotion">
      <Reveal className="head">
        <div>
          <div className="num mono">{content.eyebrow}</div>
          <h2 className="serif">{content.heading}</h2>
        </div>
        <p>{content.description}</p>
        <div
          className={`reel-nav${canPrev || canNext ? " has-overflow" : ""}`}
        >
          <button
            type="button"
            aria-label="Previous promotion"
            disabled={!canPrev}
            onClick={() => stepReels(-1)}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Next promotion"
            disabled={!canNext}
            onClick={() => stepReels(1)}
          >
            →
          </button>
        </div>
      </Reveal>
      <div
        ref={reelsRef}
        className="grid reels"
        data-section="promotion"
      >
        {content.films.map((film) => (
          <FilmCard
            key={film.id}
            film={film}
            sizes="(max-width: 640px) 78vw, (max-width: 1040px) 250px, 20vw"
            isModalOpen={isModalOpen}
            onOpen={onOpenVideo}
          />
        ))}
      </div>
      <div className="reel-progress" aria-hidden="true">
        {content.films.map((film, i) => (
          <span
            key={film.id}
            className={i === activeIndex ? "current" : undefined}
          />
        ))}
      </div>
    </section>
  );
}
