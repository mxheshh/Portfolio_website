"use client";

import { useEffect, useState } from "react";
import AboutSection from "@/components/AboutSection";
import AfterMoviesSection from "@/components/AfterMoviesSection";
import ColourGrade from "@/components/ColourGrade";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Navbar from "@/components/Navbar";
import ProcessSection from "@/components/ProcessSection";
import PromotionSection from "@/components/PromotionSection";
import Stats from "@/components/Stats";
import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type { CmsSectionKey, Film, SiteContent } from "@/types/cms";

interface PreviewMessage {
  type: "CMS_PREVIEW_UPDATE";
  content: SiteContent;
  section: CmsSectionKey;
  previewAll: boolean;
  hideText: boolean;
}

export default function PreviewPage() {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [section, setSection] = useState<CmsSectionKey>("hero");
  const [previewAll, setPreviewAll] = useState(false);
  const [hideText, setHideText] = useState(false);

  useEffect(() => {
    const onMessage = (event: MessageEvent<PreviewMessage>) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "CMS_PREVIEW_UPDATE") {
        setContent(event.data.content);
        setSection(event.data.section);
        setPreviewAll(event.data.previewAll);
        setHideText(event.data.hideText);
      }
    };

    window.addEventListener("message", onMessage);
    window.parent.postMessage(
      { type: "CMS_PREVIEW_READY" },
      window.location.origin
    );

    return () => window.removeEventListener("message", onMessage);
  }, []);

  const featuredFilm: Film =
    content.aftermovies.films.find((f) => f.id === "kartx") ??
    content.aftermovies.films[0] ??
    content.promotion.films[0];

  const noopOpen = () => {};

  const renderSection = () => {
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
    <div className={`cms-preview-stage${hideText ? " cms-preview-no-text" : ""}`}>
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
        renderSection()
      )}
    </div>
  );
}

