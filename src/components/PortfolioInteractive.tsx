"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import type { Film, SiteContent } from "@/types/cms";
import Hero from "./Hero";
import Navbar from "./Navbar";
import PromotionSection from "./PromotionSection";

const AfterMoviesSection = dynamic(() => import("./AfterMoviesSection"));
const ColourGrade = dynamic(() => import("./ColourGrade"));
const VideoModal = dynamic(() => import("./VideoModal"), { ssr: false });

interface PortfolioInteractiveProps {
  content: SiteContent;
  marquee: ReactNode;
  stats: ReactNode;
  afterContent: ReactNode;
}

export default function PortfolioInteractive({
  content,
  marquee,
  stats,
  afterContent,
}: PortfolioInteractiveProps) {
  const [activeFilm, setActiveFilm] = useState<Film | null>(null);
  const isModalOpen = activeFilm !== null;

  const featuredFilm =
    content.aftermovies.films.find((f) => f.id === "kartx") ??
    content.aftermovies.films[0] ??
    content.promotion.films[0];

  return (
    <>
      <Navbar content={content.navbar} />
      <Hero
        content={content.hero}
        featuredFilm={featuredFilm}
        onOpenVideo={setActiveFilm}
      />
      {marquee}
      {stats}
      <PromotionSection
        content={content.promotion}
        isModalOpen={isModalOpen}
        onOpenVideo={setActiveFilm}
      />
      <AfterMoviesSection
        content={content.aftermovies}
        isModalOpen={isModalOpen}
        onOpenVideo={setActiveFilm}
      />
      <ColourGrade content={content.grade} />
      {afterContent}
      {activeFilm ? (
        <VideoModal film={activeFilm} onClose={() => setActiveFilm(null)} />
      ) : null}
    </>
  );
}
