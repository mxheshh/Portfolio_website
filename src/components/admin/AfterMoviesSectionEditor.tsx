"use client";

import { useEffect, useState } from "react";
import type { Film, FilmsSectionContent } from "@/types/cms";

interface AfterMoviesSectionEditorProps {
  section: FilmsSectionContent;
  adminPassword?: string;
  onUpdate: (patch: Partial<FilmsSectionContent>) => void;
}

const GRID_CONFIGS = [
  { row: 1, label: "Grid 1 · Top Feature (2-Column)" },
  { row: 2, label: "Grid 2 · Showcase Row 1 (3-Column)" },
  { row: 3, label: "Grid 3 · Showcase Row 2 (3-Column)" },
  { row: 4, label: "Grid 4 · Closing Feature (2-Column)" },
];

export default function AfterMoviesSectionEditor({
  section,
  adminPassword,
  onUpdate,
}: AfterMoviesSectionEditorProps) {
  const [modalMode, setModalMode] = useState<"add" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [targetGrid, setTargetGrid] = useState<number>(1);
  const [targetPosition, setTargetPosition] = useState<number>(1);
  const [draft, setDraft] = useState<Film>({
    id: "",
    title: "",
    meta: "",
    videoUrl: "",
    posterUrl: "",
    previewUrl: "",
    gridRow: 1,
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

  const getFilmsInGrid = (gridRow: number) =>
    section.films.filter((f) => (f.gridRow ?? 2) === gridRow);

  const rebuildOrderedFilms = (
    byGrid: Map<number, Film[]>
  ): Film[] => {
    const result: Film[] = [];
    for (const { row } of GRID_CONFIGS) {
      const list = byGrid.get(row) ?? [];
      for (const f of list) {
        result.push({ ...f, gridRow: row });
      }
    }
    return result;
  };

  const getByGridMap = (): Map<number, Film[]> => {
    const map = new Map<number, Film[]>();
    for (const { row } of GRID_CONFIGS) {
      map.set(row, getFilmsInGrid(row));
    }
    return map;
  };

  const moveWithinGrid = (
    gridRow: number,
    fromIdx: number,
    toPosition1Based: number
  ) => {
    const byGrid = getByGridMap();
    const list = [...(byGrid.get(gridRow) ?? [])];
    const targetIdx = Math.max(0, Math.min(list.length - 1, toPosition1Based - 1));
    if (fromIdx === targetIdx) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(targetIdx, 0, moved);
    byGrid.set(gridRow, list);
    onUpdate({ films: rebuildOrderedFilms(byGrid) });
  };

  const moveToGrid = (filmId: string, newGridRow: number) => {
    const byGrid = getByGridMap();
    let movedFilm: Film | null = null;
    for (const { row } of GRID_CONFIGS) {
      const list = byGrid.get(row) ?? [];
      const foundIdx = list.findIndex((f) => f.id === filmId);
      if (foundIdx !== -1) {
        [movedFilm] = list.splice(foundIdx, 1);
        byGrid.set(row, list);
        break;
      }
    }
    if (!movedFilm) return;
    const targetList = [...(byGrid.get(newGridRow) ?? [])];
    targetList.push({ ...movedFilm, gridRow: newGridRow });
    byGrid.set(newGridRow, targetList);
    onUpdate({ films: rebuildOrderedFilms(byGrid) });
  };

  const openAddModal = (defaultGrid = 1) => {
    setUploadError(null);
    setUploadProgress(null);
    setEditingId(null);
    setTargetGrid(defaultGrid);
    setTargetPosition(getFilmsInGrid(defaultGrid).length + 1);
    setDraft({
      id: `after-${Date.now()}`,
      title: "",
      meta: "",
      videoUrl: "",
      posterUrl: "",
      previewUrl: "",
      gridRow: defaultGrid,
    });
    setModalMode("add");
  };

  const openEditModal = (film: Film) => {
    const row = film.gridRow ?? 2;
    const gridList = getFilmsInGrid(row);
    const pos = Math.max(1, gridList.findIndex((f) => f.id === film.id) + 1);
    setUploadError(null);
    setUploadProgress(null);
    setEditingId(film.id);
    setTargetGrid(row);
    setTargetPosition(pos);
    setDraft({
      id: film.id,
      title: film.title,
      meta: film.meta,
      videoUrl: film.videoUrl ?? "",
      posterUrl: film.posterUrl ?? "",
      previewUrl: film.previewUrl ?? "",
      gridRow: row,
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
        body: JSON.stringify({ folder: "portfolio/aftermovies/films" }),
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

  const handleSaveModal = () => {
    const cleanFilm: Film = {
      id: draft.id.trim() || `after-${Date.now()}`,
      title: draft.title.trim() || "Untitled After Movie",
      meta: draft.meta.trim() || "Event film",
      videoUrl: draft.videoUrl?.trim() || undefined,
      posterUrl: draft.posterUrl?.trim() || undefined,
      previewUrl: draft.previewUrl?.trim() || undefined,
      gridRow: targetGrid,
    };

    const byGrid = getByGridMap();
    if (modalMode === "edit" && editingId) {
      for (const { row } of GRID_CONFIGS) {
        const list = (byGrid.get(row) ?? []).filter((f) => f.id !== editingId);
        byGrid.set(row, list);
      }
    }

    const destList = [...(byGrid.get(targetGrid) ?? [])];
    const insertAt = Math.max(0, Math.min(destList.length, targetPosition - 1));
    destList.splice(insertAt, 0, cleanFilm);
    byGrid.set(targetGrid, destList);

    onUpdate({ films: rebuildOrderedFilms(byGrid) });
    setModalMode(null);
  };

  const handleDeleteFilm = async (film: Film) => {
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
          table: "aftermovies_films",
          urls: [film.videoUrl, film.previewUrl, film.posterUrl].filter(
            Boolean
          ),
        }),
      });
      onUpdate({ films: section.films.filter((f) => f.id !== film.id) });
    } finally {
      setDeletingId(null);
    }
  };

  const modalGridCount =
    modalMode === "add"
      ? getFilmsInGrid(targetGrid).length + 1
      : Math.max(
          1,
          getFilmsInGrid(targetGrid).filter((f) => f.id !== editingId).length + 1
        );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div className="cms-editor-card">
        <div className="cms-row-2">
          <div className="cms-field">
            <label>Eyebrow Badge (e.g. 02 / 02)</label>
            <input
              className="cms-input"
              type="text"
              value={section.eyebrow}
              onChange={(e) => onUpdate({ eyebrow: e.target.value })}
            />
          </div>
          <div className="cms-field">
            <label>Main Headline (e.g. After Movies)</label>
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
              After Movies · 4-Grid Layout ({section.films.length} Films)
            </div>
            <div className="cms-promo-sub">
              Reorder videos within their assigned grid or move them to another
              grid row.
            </div>
          </div>
          <button
            type="button"
            className="cms-btn primary"
            onClick={() => openAddModal(1)}
          >
            + Add After Movie
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {GRID_CONFIGS.map(({ row, label }) => {
            const gridFilms = getFilmsInGrid(row);
            return (
              <div key={row} className="cms-subcard" style={{ padding: "16px" }}>
                <div className="cms-promo-bar" style={{ marginBottom: "10px" }}>
                  <span className="cms-subcard-head">
                    <span>
                      {label} · {gridFilms.length} videos
                    </span>
                  </span>
                  <button
                    type="button"
                    className="cms-btn"
                    style={{ padding: "5px 10px", fontSize: "11px" }}
                    onClick={() => openAddModal(row)}
                  >
                    + Add to Grid {row}
                  </button>
                </div>

                {gridFilms.length === 0 ? (
                  <div
                    style={{
                      padding: "16px",
                      textAlign: "center",
                      fontSize: "12px",
                      color: "#71717a",
                      border: "1px dashed #27272f",
                      borderRadius: "8px",
                    }}
                  >
                    No videos in Grid {row} yet.
                  </div>
                ) : (
                  <div className="cms-promo-grid">
                    {gridFilms.map((film, idx) => {
                      const thumb =
                        film.posterUrl || `/posters/${film.id}.jpg`;
                      const isCloudinary = Boolean(
                        film.videoUrl?.includes("res.cloudinary.com")
                      );
                      return (
                        <div key={film.id} className="cms-promo-card">
                          <div className="cms-promo-card-top">
                            <span className="cms-pill emerald">
                              ● Grid {row}
                            </span>
                            <span
                              className={`cms-pill ${
                                isCloudinary ? "sky" : "amber"
                              }`}
                            >
                              {isCloudinary ? "Cloudinary CDN" : "Local"}
                            </span>
                          </div>
                          <div
                            className="cms-promo-thumb"
                            style={{ aspectRatio: "16 / 10" }}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={thumb} alt={film.title} />
                            <span className="cms-promo-frame-tag">
                              G{row} · #{idx + 1}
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
                              title="Move earlier in grid"
                              disabled={idx === 0}
                              onClick={() => moveWithinGrid(row, idx, idx)}
                            >
                              ←
                            </button>
                            <select
                              className="cms-order-select"
                              aria-label={`Position in Grid ${row} for ${film.title}`}
                              value={idx + 1}
                              onChange={(e) =>
                                moveWithinGrid(
                                  row,
                                  idx,
                                  Number(e.target.value)
                                )
                              }
                            >
                              {gridFilms.map((_, posIdx) => (
                                <option key={posIdx} value={posIdx + 1}>
                                  #{posIdx + 1} in G{row}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              className="cms-order-btn"
                              title="Move later in grid"
                              disabled={idx === gridFilms.length - 1}
                              onClick={() => moveWithinGrid(row, idx, idx + 2)}
                            >
                              →
                            </button>
                          </div>
                          <div style={{ padding: "0 12px 10px" }}>
                            <select
                              className="cms-order-select"
                              style={{ width: "100%", color: "#cbd5e1" }}
                              aria-label={`Move ${film.title} to another grid`}
                              value={row}
                              onChange={(e) =>
                                moveToGrid(film.id, Number(e.target.value))
                              }
                            >
                              {GRID_CONFIGS.map((g) => (
                                <option key={g.row} value={g.row}>
                                  Grid {g.row}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="cms-promo-actions">
                            <button
                              type="button"
                              className="cms-btn"
                              onClick={() => openEditModal(film)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="cms-btn danger"
                              disabled={deletingId === film.id}
                              onClick={() => handleDeleteFilm(film)}
                            >
                              {deletingId === film.id ? "..." : "Delete"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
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
              modalMode === "add" ? "Add After Movie" : "Edit After Movie"
            }
          >
            <div className="cms-modal-head">
              <h2>
                {modalMode === "add"
                  ? "Add After Movie"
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
                    placeholder="e.g. Honda After Movie"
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

              <div className="cms-row-2">
                <div className="cms-field">
                  <label>Assign to Grid</label>
                  <select
                    className="cms-input"
                    value={targetGrid}
                    onChange={(e) => {
                      const nextGrid = Number(e.target.value);
                      setTargetGrid(nextGrid);
                      const countInNext =
                        getFilmsInGrid(nextGrid).filter(
                          (f) => f.id !== editingId
                        ).length + 1;
                      setTargetPosition(countInNext);
                    }}
                  >
                    {GRID_CONFIGS.map((g) => (
                      <option key={g.row} value={g.row}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="cms-field">
                  <label>Position in Grid {targetGrid}</label>
                  <select
                    className="cms-input"
                    value={targetPosition}
                    onChange={(e) => setTargetPosition(Number(e.target.value))}
                  >
                    {Array.from({ length: modalGridCount }, (_, posIdx) => (
                      <option key={posIdx} value={posIdx + 1}>
                        #{posIdx + 1} in Grid {targetGrid}
                        {posIdx === 0 ? " (First)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="cms-upload-box">
                <div
                  style={{ display: "flex", flexDirection: "column", gap: "2px" }}
                >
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
                {modalMode === "add" ? "Add to Grid" : "Apply Changes"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

