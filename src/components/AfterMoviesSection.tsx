"use client";

import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type { Film, FilmsSectionContent } from "@/types/cms";
import FilmCard from "./FilmCard";
import Reveal from "./Reveal";

interface AfterMoviesSectionProps {
  content?: FilmsSectionContent;
  isModalOpen: boolean;
  onOpenVideo: (film: Film) => void;
}

export default function AfterMoviesSection({
  content = DEFAULT_SITE_CONTENT.aftermovies,
  isModalOpen,
  onOpenVideo,
}: AfterMoviesSectionProps) {
  const sortedFilms = [...content.films].sort(
    (a, b) => (a.gridRow ?? 2) - (b.gridRow ?? 2)
  );
  const filmCount = `${String(sortedFilms.length).padStart(2, "0")} films`;

  return (
    <section id="aftermovies">
      <Reveal className="head">
        <div>
          <div className="num mono">{content.eyebrow}</div>
          <h2 className="serif">{content.heading}</h2>
        </div>
        <p>{content.description}</p>
        <span className="film-count mono">{filmCount}</span>
      </Reveal>
      <div className="grid" data-section="aftermovies">
        {sortedFilms.map((film) => (
          <FilmCard
            key={film.id}
            film={film}
            sizes="(max-width: 640px) 100vw, (max-width: 1050px) 50vw, 33vw"
            isModalOpen={isModalOpen}
            onOpen={onOpenVideo}
          />
        ))}
      </div>
    </section>
  );
}
