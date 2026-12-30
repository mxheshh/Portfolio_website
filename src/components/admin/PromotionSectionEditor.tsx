"use client";

import { useEffect, useState } from "react";
import type { Film, FilmsSectionContent } from "@/types/cms";

interface PromotionSectionEditorProps {
  section: FilmsSectionContent;
  adminPassword?: string;
  onUpdate: (patch: Partial<FilmsSectionContent>) => void;
}

export default function PromotionSectionEditor({
  section,
  adminPassword,
  onUpdate,
}: PromotionSectionEditorProps) {
  const [modalMode, setModalMode] = useState<"add" | "edit" | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [targetPosition, setTargetPosition] = useState<number>(1);
  const [draft, setDraft] = useState<Film>({
    id: "",
    title: "",
    meta: "",
    videoUrl: "",
    posterUrl: "",
    previewUrl: "",
  });
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!modalMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && uploadProgress === null) {
        setModalMode(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [modalMode, uploadProgress]);

  const openAddModal = () => {
    setUploadError(null);
    setUploadProgress(null);
    setEditingIndex(null);
    setTargetPosition(section.films.length + 1);
    setDraft({
      id: `promo-${Date.now()}`,
      title: "",
      meta: "",
      videoUrl: "",
      posterUrl: "",
      previewUrl: "",
    });
    setModalMode("add");
  };

  const openEditModal = (film: Film, idx: number) => {
    setUploadError(null);
    setUploadProgress(null);
    setEditingIndex(idx);
    setTargetPosition(idx + 1);
    setDraft({
      id: film.id,
      title: film.title,
      meta: film.meta,
      videoUrl: film.videoUrl ?? "",
      posterUrl: film.posterUrl ?? "",
      previewUrl: film.previewUrl ?? "",
    });
    setModalMode("edit");
  };

  const handleUploadVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploadProgress(0);

    try {
      const signRes = await fetch("/api/cloudinary/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "portfolio/promotions/films" }),
      });
      const signData = await signRes.json();
      if (!signRes.ok) {
        setUploadError(signData.error || "Failed to sign Cloudinary upload.");
        setUploadProgress(null);
        return;
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signData.apiKey);
      formData.append("timestamp", String(signData.timestamp));
      formData.append("signature", signData.signature);
      formData.append("folder", signData.folder);

      const uploadUrl = `https://api.cloudinary.com/v1_1/${signData.cloudName}/video/upload`;

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", uploadUrl);
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            setUploadProgress(Math.round((ev.loaded / ev.total) * 100));
          }
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            const resp = JSON.parse(xhr.responseText) as {
              secure_url: string;
            };
            const videoUrl = resp.secure_url;
            const autoPoster = videoUrl
              .replace("/video/upload/", "/video/upload/so_1,f_jpg,q_auto/")
              .replace(/\.[^.]+$/, ".jpg");
            setDraft((prev) => ({
              ...prev,
              videoUrl,
              posterUrl: prev.posterUrl || autoPoster,
            }));
            resolve();
          } else {
            reject(new Error(`Cloudinary upload failed (${xhr.status})`));
          }
        };
        xhr.onerror = () => reject(new Error("Network error during upload."));
        xhr.send(formData);
      });

      setUploadProgress(null);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
      setUploadProgress(null);
    } finally {
      e.target.value = "";
    }
  };

  const moveFilmToPosition = (fromIndex: number, toPosition1Based: number) => {
    const next = [...section.films];
    const clampedIndex = Math.max(
      0,
      Math.min(next.length - 1, toPosition1Based - 1)
    );
    if (fromIndex === clampedIndex) return;
    const [moved] = next.splice(fromIndex, 1);
    next.splice(clampedIndex, 0, moved);
    onUpdate({ films: next });
  };

  const handleSaveModal = () => {
    const cleanFilm: Film = {
      id: draft.id.trim() || `promo-${Date.now()}`,
      title: draft.title.trim() || "Untitled Promotion",
      meta: draft.meta.trim() || "Brand reel",
      videoUrl: draft.videoUrl?.trim() || undefined,
      posterUrl: draft.posterUrl?.trim() || undefined,
      previewUrl: draft.previewUrl?.trim() || undefined,
    };

    if (modalMode === "edit" && editingIndex !== null) {
      const next = [...section.films];
      next.splice(editingIndex, 1);
      const insertAt = Math.max(
        0,
        Math.min(next.length, targetPosition - 1)
      );
      next.splice(insertAt, 0, cleanFilm);
      onUpdate({ films: next });
    } else {
      const next = [...section.films];
      const insertAt = Math.max(
        0,
        Math.min(next.length, targetPosition - 1)
      );
      next.splice(insertAt, 0, cleanFilm);
      onUpdate({ films: next });
    }
    setModalMode(null);
  };

  const handleDeleteFilm = async (film: Film, idx: number) => {
    setDeletingId(film.id);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (adminPassword) {
        headers["x-cms-password"] = adminPassword;
      }
      await fetch("/api/cloudinary/destroy", {
        method: "POST",
        headers,
        body: JSON.stringify({
          filmId: film.id,
          urls: [film.videoUrl, film.previewUrl, film.posterUrl].filter(
            Boolean
          ),
        }),
      });
      onUpdate({ films: section.films.filter((_, i) => i !== idx) });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div className="cms-editor-card">
        <div className="cms-row-2">
          <div className="cms-field">
            <label>Eyebrow Badge (e.g. 01 / 02)</label>
            <input
              className="cms-input"
              type="text"
              value={section.eyebrow}
              onChange={(e) => onUpdate({ eyebrow: e.target.value })}
            />
          </div>
          <div className="cms-field">
            <label>Main Headline (e.g. Promotion)</label>
            <input
              className="cms-input"
              type="text"
              value={section.heading}
              onChange={(e) => onUpdate({ heading: e.target.value })}
            />
          </div>
        </div>
        <div className="cms-field">
          <label>Section Sub-Headline</label>
          <input
            className="cms-input"
            type="text"
            value={section.description}
            onChange={(e) => onUpdate({ description: e.target.value })}
          />
        </div>
        <div className="cms-inline-preview">
          <small>PREVIEW (WHAT VISITORS SEE ON HOMEPAGE)</small>
          <div className="eyebrow">{section.eyebrow}</div>
          <h3>{section.heading}</h3>
          <p>{section.description}</p>
        </div>
      </div>

      <div className="cms-editor-card">
        <div className="cms-promo-bar">
          <div>
            <div className="cms-promo-count">
              Promotion Reels ({section.films.length})
            </div>
            <div className="cms-promo-sub">
              Add new reels or edit existing entries. Videos upload directly to
              Cloudinary CDN and sync to Supabase.
            </div>
          </div>
          <button
            type="button"
            className="cms-btn primary"
            onClick={openAddModal}
          >
            + Add Promotion Video
          </button>
        </div>

        <div className="cms-promo-grid">
          {section.films.map((film, idx) => {
            const thumb = film.posterUrl || `/posters/${film.id}.jpg`;
            const isCloudinary = Boolean(
              film.videoUrl?.includes("res.cloudinary.com")
            );
            return (
              <div key={film.id} className="cms-promo-card">
                <div className="cms-promo-card-top">
                  <span className="cms-pill emerald">● Live on Site</span>
                  <span
                    className={`cms-pill ${isCloudinary ? "sky" : "amber"}`}
                  >
                    {isCloudinary ? "Cloudinary CDN" : "Local"}
                  </span>
                </div>
                <div className="cms-promo-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumb} alt={film.title} />
                  <span className="cms-promo-frame-tag">
                    FRAME {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="cms-promo-body">
                  <span className="cms-promo-meta">{film.meta}</span>
                  <div className="cms-promo-title">{film.title}</div>
                </div>
                <div className="cms-order-bar">
                  <button
                    type="button"
                    className="cms-order-btn"
                    title="Move earlier"
                    disabled={idx === 0}
                    onClick={() => moveFilmToPosition(idx, idx)}
                  >
                    ←
                  </button>
                  <select
                    className="cms-order-select"
                    aria-label={`Display order for ${film.title}`}
                    value={idx + 1}
                    onChange={(e) =>
                      moveFilmToPosition(idx, Number(e.target.value))
                    }
                  >
                    {section.films.map((_, posIdx) => (
                      <option key={posIdx} value={posIdx + 1}>
                        #{posIdx + 1} {posIdx === 0 ? "(First)" : ""}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="cms-order-btn"
                    title="Move later"
                    disabled={idx === section.films.length - 1}
                    onClick={() => moveFilmToPosition(idx, idx + 2)}
                  >
                    →
                  </button>
                </div>
                <div className="cms-promo-actions">
                  <button
                    type="button"
                    className="cms-btn"
                    onClick={() => openEditModal(film, idx)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="cms-btn danger"
                    disabled={deletingId === film.id}
                    onClick={() => handleDeleteFilm(film, idx)}
                  >
                    {deletingId === film.id ? "..." : "Delete"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {modalMode ? (
        <div
          className="cms-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget && uploadProgress === null) {
              setModalMode(null);
            }
          }}
        >
          <div
            className="cms-modal"
            role="dialog"
            aria-modal="true"
            aria-label={
              modalMode === "add"
                ? "Add Promotion Video"
                : "Edit Promotion Video"
            }
          >
            <div className="cms-modal-head">
              <h2>
                {modalMode === "add"
                  ? "Add Promotion Video"
                  : `Edit · ${draft.title || draft.id}`}
              </h2>
              <button
                type="button"
                className="cms-modal-close"
                aria-label="Close modal"
                disabled={uploadProgress !== null}
                onClick={() => setModalMode(null)}
              >
                ×
              </button>
            </div>

            <div className="cms-modal-body">
              <div className="cms-row-2">
                <div className="cms-field">
                  <label>Title</label>
                  <input
                    className="cms-input"
                    type="text"
                    placeholder="e.g. KartX × TVS"
                    value={draft.title}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, title: e.target.value }))
                    }
                  />
                </div>
                <div className="cms-field">
                  <label>Meta / Category</label>
                  <input
                    className="cms-input"
                    type="text"
                    placeholder="e.g. Motorsport"
                    value={draft.meta}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, meta: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="cms-field">
                <label>Display Order (Position #1 = Shown First)</label>
                <select
                  className="cms-input"
                  value={targetPosition}
                  onChange={(e) => setTargetPosition(Number(e.target.value))}
                >
                  {Array.from(
                    {
                      length:
                        modalMode === "add"
                          ? section.films.length + 1
                          : section.films.length,
                    },
                    (_, posIdx) => (
                      <option key={posIdx} value={posIdx + 1}>
                        Position #{posIdx + 1}
                        {posIdx === 0 ? " (Shown First)" : ""}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="cms-upload-box">
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <strong style={{ fontSize: "13px", color: "#fffaf0" }}>
                    Cloudinary Video Upload
                  </strong>
                  <span style={{ fontSize: "11px", color: "#a1a1aa" }}>
                    Uploads directly to Cloudinary and fills URLs automatically.
                  </span>
                </div>
                <label className="cms-btn primary" style={{ fontSize: "12px" }}>
                  <span>
                    {uploadProgress !== null
                      ? `Uploading ${uploadProgress}%...`
                      : "Choose Video"}
                  </span>
                  <input
                    type="file"
                    accept="video/*"
                    hidden
                    disabled={uploadProgress !== null}
                    onChange={handleUploadVideo}
                  />
                </label>
              </div>
              {uploadError ? (
                <div className="cms-status-bar err">{uploadError}</div>
              ) : null}

              <div className="cms-field">
                <label>Video Asset URL</label>
                <input
                  className="cms-input"
                  type="text"
                  placeholder="https://res.cloudinary.com/..."
                  value={draft.videoUrl ?? ""}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, videoUrl: e.target.value }))
                  }
                />
              </div>

              <div className="cms-field">
                <label>Poster Image URL</label>
                <input
                  className="cms-input"
                  type="text"
                  placeholder="https://res.cloudinary.com/..."
                  value={draft.posterUrl ?? ""}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      posterUrl: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="cms-field">
                <label>Preview Video URL (optional)</label>
                <input
                  className="cms-input"
                  type="text"
                  placeholder="https://res.cloudinary.com/..."
                  value={draft.previewUrl ?? ""}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      previewUrl: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="cms-modal-foot">
              <button
                type="button"
                className="cms-btn"
                disabled={uploadProgress !== null}
                onClick={() => setModalMode(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="cms-btn primary"
                disabled={uploadProgress !== null}
                onClick={handleSaveModal}
              >
                {modalMode === "add" ? "Add to Promotion" : "Apply Changes"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

