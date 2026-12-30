"use client";

import { useState } from "react";
import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type { GradeContent } from "@/types/cms";
import FallbackImage from "./FallbackImage";
import Reveal from "./Reveal";

interface ColourGradeProps {
  content?: GradeContent;
}

export default function ColourGrade({
  content = DEFAULT_SITE_CONTENT.grade,
}: ColourGradeProps) {
  const [pct, setPct] = useState(50);

  const activeImage =
    content.images?.find((img) => img.id === content.activeImageId) ??
    content.images?.[0];
  const imageSrc = activeImage?.imageUrl || "/posters/umang.jpg";

  return (
    <section id="grade" className="grade">
      <Reveal className="head">
        <div>
          <div className="num mono">{content.eyebrow}</div>
          <h2 className="serif">
            {content.headingPrefix} <i>{content.headingHighlight}</i>
          </h2>
        </div>
      </Reveal>
      <Reveal className="compare">
        <FallbackImage
          className="raw"
          src={imageSrc}
          fallbackSrc="/posters/umang.jpg"
          alt={activeImage?.title ? `${activeImage.title} — muted` : "Muted colour"}
          fill
          loading="lazy"
          sizes="(max-width: 900px) 100vw, 60vw"
        />
        <FallbackImage
          className="graded"
          src={imageSrc}
          fallbackSrc="/posters/umang.jpg"
          alt={activeImage?.title ? `${activeImage.title} — final` : "Full colour"}
          fill
          loading="lazy"
          sizes="(max-width: 900px) 100vw, 60vw"
          style={{ clipPath: `inset(0 0 0 ${pct}%)` }}
        />
        <div className="line" style={{ left: `${pct}%` }} />
        <span className="lbl l mono">{content.mutedLabel}</span>
        <span className="lbl r mono">{content.finalLabel}</span>
        <input
          type="range"
          aria-label="Compare muted and final colour"
          min={0}
          max={100}
          value={pct}
          onChange={(e) => setPct(Number(e.target.value))}
        />
      </Reveal>
      <p className="grade-note">{content.note}</p>
    </section>
  );
}
