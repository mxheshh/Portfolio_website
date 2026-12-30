"use client";

import { useEffect, useRef, useState } from "react";
import type { Film } from "@/types/cms";

interface VideoModalProps {
  film: Film | null;
  onClose: () => void;
}

export default function VideoModal({ film, onClose }: VideoModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [hasError, setHasError] = useState(false);
  const [useLocalFallback, setUseLocalFallback] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (film) {
      setHasError(false);
      setUseLocalFallback(false);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [film]);

  const localVideo = film ? `/films/${film.id}.mp4` : "";
  const localPoster = film ? `/posters/${film.id}.jpg` : "";
  const videoSrc = film
    ? useLocalFallback
      ? localVideo
      : film.videoUrl || localVideo
    : "";
  const posterSrc = film
    ? useLocalFallback
      ? localPoster
      : film.posterUrl || localPoster
    : "";

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      id="modal"
      aria-label={film ? `${film.title} — ${film.meta}` : undefined}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <button
        type="button"
        className="x"
        aria-label="Close video"
        onClick={onClose}
      >
        ×
      </button>
      <div id="slot">
        {film ? (
          hasError ? (
            <p>This video couldn’t load. Please try again.</p>
          ) : (
            <video
              key={`${film.id}-${useLocalFallback ? "local" : "primary"}`}
              controls
              autoPlay
              playsInline
              preload="auto"
              poster={posterSrc}
              src={videoSrc}
              onError={() => {
                if (!useLocalFallback && videoSrc !== localVideo) {
                  setUseLocalFallback(true);
                } else {
                  setHasError(true);
                }
              }}
            />
          )
        ) : null}
      </div>
    </dialog>
  );
}
