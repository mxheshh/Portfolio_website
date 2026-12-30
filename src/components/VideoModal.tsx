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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (film) {
      setHasError(false);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [film]);

  const videoSrc = film ? film.videoUrl || `/films/${film.id}.mp4` : "";
  const posterSrc = film ? film.posterUrl || `/posters/${film.id}.jpg` : "";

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
              key={film.id}
              controls
              autoPlay
              playsInline
              preload="auto"
              poster={posterSrc}
              src={videoSrc}
              onError={() => setHasError(true)}
            />
          )
        ) : null}
      </div>
    </dialog>
  );
}
