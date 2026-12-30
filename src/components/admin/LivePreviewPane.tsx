"use client";

import { useState } from "react";
import type { CmsSectionKey, Film, SiteContent } from "@/types/cms";
import AboutSection from "../AboutSection";
import AfterMoviesSection from "../AfterMoviesSection";
import ColourGrade from "../ColourGrade";
import ContactSection from "../ContactSection";
import Footer from "../Footer";
import Hero from "../Hero";
import Marquee from "../Marquee";
import Navbar from "../Navbar";
import ProcessSection from "../ProcessSection";
import PromotionSection from "../PromotionSection";
import Stats from "../Stats";

interface LivePreviewPaneProps {
  section: CmsSectionKey;
  content: SiteContent;
}

export default function LivePreviewPane({
  section,
  content,
}: LivePreviewPaneProps) {
  const [previewAll, setPreviewAll] = useState(false);

  const featuredFilm: Film =
    content.aftermovies.films.find((f) => f.id === "kartx") ??
    content.aftermovies.films[0] ??
    content.promotion.films[0];

  const noopOpen = () => {};

  const renderSelected = () => {
    switch (section) {
      case "hero":
        return (
          <Hero
            content={content.hero}
            featuredFilm={featuredFilm}
            onOpenVideo={noopOpen}
          />
        );
      case "navbar":
        return <Navbar content={content.navbar} />;
      case "marquee":
        return <Marquee content={content.marquee} />;
      case "stats":
        return <Stats content={content.stats} />;
      case "promotion":
        return (
          <PromotionSection
            content={content.promotion}
            isModalOpen={false}
            onOpenVideo={noopOpen}
          />
        );
      case "aftermovies":
        return (
          <AfterMoviesSection
            content={content.aftermovies}
            isModalOpen={false}
            onOpenVideo={noopOpen}
          />
        );
      case "grade":
        return <ColourGrade content={content.grade} />;
      case "about":
        return <AboutSection content={content.about} />;
      case "process":
        return <ProcessSection content={content.process} />;
      case "contact":
        return <ContactSection content={content.contact} />;
      case "footer":
        return <Footer content={content.footer} />;
    }
  };

  return (
    <div className="cms-preview-panel">
      <div className="cms-preview-bar">
        <span>LIVE PREVIEW · {previewAll ? "FULL PAGE" : section.toUpperCase()}</span>
        <button
          type="button"
          className="cms-btn"
          style={{ padding: "4px 10px", fontSize: "11px" }}
          onClick={() => setPreviewAll((prev) => !prev)}
        >
          {previewAll ? "Focus Section" : "Full Page"}
        </button>
      </div>
      <div className="cms-preview-body">
        {previewAll ? (
          <>
            <Navbar content={content.navbar} />
            <Hero
              content={content.hero}
              featuredFilm={featuredFilm}
              onOpenVideo={noopOpen}
            />
            <Marquee content={content.marquee} />
            <Stats content={content.stats} />
            <PromotionSection
              content={content.promotion}
              isModalOpen={false}
              onOpenVideo={noopOpen}
            />
            <AfterMoviesSection
              content={content.aftermovies}
              isModalOpen={false}
              onOpenVideo={noopOpen}
            />
            <ColourGrade content={content.grade} />
            <AboutSection content={content.about} />
            <ProcessSection content={content.process} />
            <ContactSection content={content.contact} />
            <Footer content={content.footer} />
          </>
        ) : (
          renderSelected()
        )}
      </div>
    </div>
  );
}

