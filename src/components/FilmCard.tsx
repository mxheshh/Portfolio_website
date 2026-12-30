"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Film } from "@/types/cms";

interface FilmCardProps {
  film: Film;
  sizes: string;
  isModalOpen: boolean;
  onOpen: (film: Film) => void;
}

export default function FilmCard({
  film,
  sizes,
  isModalOpen,
  onOpen,
}: FilmCardProps) {
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const posterSrc = film.posterUrl || `/posters/${film.id}.jpg`;
  const hoverPreviewSrc =
    film.previewUrl || film.videoUrl || `/previews/${film.id}.mp4`;

  const stopPreview = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setPreviewSrc(null);
    setIsPlaying(false);
  };

  useEffect(() => {
    if (isModalOpen) {
      stopPreview();
    }
  }, [isModalOpen]);

  useEffect(() => stopPreview, []);

  const handleMouseEnter = () => {
    if (isModalOpen) return;
    const canPreview = window.matchMedia(
      "(hover: hover) and (prefers-reduced-motion: no-preference)"
    ).matches;
    if (!canPreview) return;

    timerRef.current = setTimeout(() => {
      setPreviewSrc(hoverPreviewSrc);
    }, 350);
  };

  return (
    <button
      type="button"
      className={`card${isPlaying ? " previewing" : ""}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={stopPreview}
      onClick={() => {
        stopPreview();
        onOpen(film);
      }}
    >
      <span className="thumb">
        <Image
          src={posterSrc}
          alt={film.title}
          fill
          loading="lazy"
          sizes={sizes}
        />
        {previewSrc ? (
          <video
            src={previewSrc}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            aria-hidden="true"
            onPlaying={() => setIsPlaying(true)}
          />
        ) : null}
        <span className="play" />
      </span>
      <span className="title">{film.title}</span>
      <span className="meta">{film.meta}</span>
    </button>
  );
}
