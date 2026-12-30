"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import type { Film } from "@/data/portfolio";
import Hero from "./Hero";
import Navbar from "./Navbar";
import PromotionSection from "./PromotionSection";

const AfterMoviesSection = dynamic(() => import("./AfterMoviesSection"));
const ColourGrade = dynamic(() => import("./ColourGrade"));
const VideoModal = dynamic(() => import("./VideoModal"), { ssr: false });

interface PortfolioInteractiveProps {
  marquee: ReactNode;
  stats: ReactNode;
  afterContent: ReactNode;
}

export default function PortfolioInteractive({
  marquee,
  stats,
  afterContent,
}: PortfolioInteractiveProps) {
  const [activeFilm, setActiveFilm] = useState<Film | null>(null);
  const isModalOpen = activeFilm !== null;

  return (
    <>
      <Navbar />
      <Hero onOpenVideo={setActiveFilm} />
      {marquee}
      {stats}
      <PromotionSection
        isModalOpen={isModalOpen}
        onOpenVideo={setActiveFilm}
      />
      <AfterMoviesSection
        isModalOpen={isModalOpen}
        onOpenVideo={setActiveFilm}
      />
      <ColourGrade />
      {afterContent}
      {activeFilm ? (
        <VideoModal film={activeFilm} onClose={() => setActiveFilm(null)} />
      ) : null}
    </>
  );
}

