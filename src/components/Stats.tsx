"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type { StatsContent } from "@/types/cms";

function StatItem({
  count,
  suffix,
  label,
}: {
  count: number;
  suffix: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        io.unobserve(entry.target);

        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        const phone = window.matchMedia("(max-width: 640px)").matches;
        if (reduced && phone) {
          if (numRef.current) numRef.current.textContent = `${count}${suffix}`;
          return;
        }

        const start = performance.now();
        const step = (now: number) => {
          const k = Math.min(1, (now - start) / 1600);
          if (numRef.current) {
            numRef.current.textContent = `${Math.round(
              count * (1 - Math.pow(1 - k, 3))
            )}${suffix}`;
          }
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.12 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [count, suffix]);

  return (
    <div ref={ref} className={`reveal${shown ? " show" : ""}`}>
      <b ref={numRef} className="serif">
        0
      </b>
      <span>{label}</span>
    </div>
  );
}

interface StatsProps {
  content?: StatsContent;
}

export default function Stats({
  content = DEFAULT_SITE_CONTENT.stats,
}: StatsProps) {
  return (
    <div className="stats">
      {content.items.map((stat, idx) => (
        <StatItem key={`${stat.label}-${idx}`} {...stat} />
      ))}
    </div>
  );
}
