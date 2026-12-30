"use client";

import { AFTERMOVIE_FILMS, type Film } from "@/data/portfolio";
import FilmCard from "./FilmCard";
import Reveal from "./Reveal";

interface AfterMoviesSectionProps {
  isModalOpen: boolean;
  onOpenVideo: (film: Film) => void;
}

export default function AfterMoviesSection({
  isModalOpen,
  onOpenVideo,
}: AfterMoviesSectionProps) {
  const filmCount = `${String(AFTERMOVIE_FILMS.length).padStart(2, "0")} films`;

  return (
    <section id="aftermovies">
      <Reveal className="head">
        <div>
          <div className="num mono">02 / 02</div>
          <h2 className="serif">After Movies</h2>
        </div>
        <p>Race nights, campus festivals and opening days.</p>
        <span className="film-count mono">{filmCount}</span>
      </Reveal>
      <div className="grid" data-section="aftermovies">
        {AFTERMOVIE_FILMS.map((film) => (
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

