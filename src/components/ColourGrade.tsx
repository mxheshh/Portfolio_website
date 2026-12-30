"use client";

import Image from "next/image";
import { useState } from "react";
import Reveal from "./Reveal";

export default function ColourGrade() {
  const [pct, setPct] = useState(50);

  return (
    <section id="grade" className="grade">
      <Reveal className="head">
        <div>
          <div className="num mono">Colour</div>
          <h2 className="serif">
            From flat to <i>film.</i>
          </h2>
        </div>
      </Reveal>
      <Reveal className="compare">
        <Image
          className="raw"
          src="/posters/umang.jpg"
          alt="Muted colour"
          fill
          loading="lazy"
          sizes="(max-width: 900px) 100vw, 60vw"
        />
        <Image
          className="graded"
          src="/posters/umang.jpg"
          alt="Full colour"
          fill
          loading="lazy"
          sizes="(max-width: 900px) 100vw, 60vw"
          style={{ clipPath: `inset(0 0 0 ${pct}%)` }}
        />
        <div className="line" style={{ left: `${pct}%` }} />
        <span className="lbl l mono">MUTED</span>
        <span className="lbl r mono">FINAL</span>
        <input
          type="range"
          aria-label="Compare muted and final colour"
          min={0}
          max={100}
          value={pct}
          onChange={(e) => setPct(Number(e.target.value))}
        />
      </Reveal>
      <p className="grade-note">
        Drag to compare a simulated flat look with the final colours of Umang
        2026.
      </p>
    </section>
  );
}

