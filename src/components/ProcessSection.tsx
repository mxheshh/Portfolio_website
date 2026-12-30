"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type { ProcessContent } from "@/types/cms";
import Reveal from "./Reveal";

interface ProcessSectionProps {
  content?: ProcessContent;
}

export default function ProcessSection({
  content = DEFAULT_SITE_CONTENT.process,
}: ProcessSectionProps) {
  const stepsRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const getStepWidth = () => {
    const el = stepsRef.current;
    if (!el || el.children.length < 2) return 0;
    const first = el.children[0] as HTMLElement;
    const second = el.children[1] as HTMLElement;
    return second.offsetLeft - first.offsetLeft;
  };

  const updateArrows = useCallback(() => {
    const el = stepsRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft >= 1);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const el = stepsRef.current;
    if (!el) return;
    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    const ro = new ResizeObserver(updateArrows);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      ro.disconnect();
    };
  }, [updateArrows, content.steps.length]);

  const scrollSteps = (direction: number) => {
    const el = stepsRef.current;
    if (!el) return;
    const step = getStepWidth() || el.clientWidth / 4;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    el.scrollBy({
      left: direction * step,
      behavior: reduced ? "instant" : "smooth",
    });
  };

  return (
    <section className="process">
      <Reveal className="head">
        <div>
          <div className="num mono">{content.eyebrow}</div>
          <h2 className="serif">{content.heading}</h2>
        </div>
        <div
          className={`reel-nav process-nav${
            canPrev || canNext ? " has-overflow" : ""
          }`}
        >
          <button
            type="button"
            aria-label="Previous step"
            disabled={!canPrev}
            onClick={() => scrollSteps(-1)}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Next step"
            disabled={!canNext}
            onClick={() => scrollSteps(1)}
          >
            →
          </button>
        </div>
      </Reveal>
      <Reveal className="steps-wrap">
        <div ref={stepsRef} className="steps">
          {content.steps.map((step, idx) => (
            <div key={`${step.num}-${idx}`} className="step">
              <span className="mono">{step.num}</span>
              <h3 className="serif">{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
