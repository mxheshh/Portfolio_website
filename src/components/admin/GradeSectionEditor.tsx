"use client";

import { useState } from "react";
import type { GradeContent, GradeImageItem } from "@/types/cms";

const MAX_GRADE_IMAGES = 6;

interface GradeSectionEditorProps {
  section: GradeContent;
  adminPassword?: string;
  onUpdate: (patch: Partial<GradeContent>) => void;
}

export default function GradeSectionEditor({
  section,
  adminPassword,
  onUpdate,
}: GradeSectionEditorProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const images = section.images ?? [];
  const remainingSlots = Math.max(0, MAX_GRADE_IMAGES - images.length);

  const handleUploadImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const selected = Array.from(fileList).slice(0, remainingSlots);
    if (selected.length === 0) {
      setUploadError(`Maximum limit of ${MAX_GRADE_IMAGES} images reached.`);
      e.target.value = "";
      return;
    }

    setUploadError(null);
    setUploading(true);

    try {
      const signRes = await fetch("/api/cloudinary/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "portfolio/grade" }),
      });
      const signData = await signRes.json();
      if (!signRes.ok) {
        setUploadError(signData.error || "Failed to sign Cloudinary upload.");
        setUploading(false);
        e.target.value = "";
        return;
      }

      const uploadedItems: GradeImageItem[] = [];
      for (const file of selected) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("api_key", signData.apiKey);
        formData.append("timestamp", String(signData.timestamp));
        formData.append("signature", signData.signature);
        formData.append("folder", signData.folder);

        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`,
          { method: "POST", body: formData }
        );
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error?.message || "Cloudinary upload failed.");
        }

        const cleanTitle = file.name.replace(/\.[^.]+$/, "");
        uploadedItems.push({
          id: `grade-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: cleanTitle,
          imageUrl: data.secure_url,
        });
      }

      const nextImages = [...images, ...uploadedItems].slice(
        0,
        MAX_GRADE_IMAGES
      );
      onUpdate({
        images: nextImages,
        activeImageId: section.activeImageId || nextImages[0]?.id || "",
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDeleteImage = async (img: GradeImageItem) => {
    if (images.length <= 1) {
      setUploadError("Keep at least 1 image for the Colour Grade slider.");
      return;
    }
    setDeletingId(img.id);
    setUploadError(null);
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
          filmId: img.id,
          table: "grade_images",
          urls: [img.imageUrl],
        }),
      });
      const nextImages = images.filter((item) => item.id !== img.id);
      const nextActive =
        section.activeImageId === img.id
          ? nextImages[0]?.id ?? ""
          : section.activeImageId;
      onUpdate({ images: nextImages, activeImageId: nextActive });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div className="cms-editor-card">
        <div className="cms-field">
          <label>Eyebrow</label>
          <input
            className="cms-input"
            type="text"
            value={section.eyebrow}
            onChange={(e) => onUpdate({ eyebrow: e.target.value })}
          />
        </div>
        <div className="cms-row-2">
          <div className="cms-field">
            <label>Heading Prefix</label>
            <input
              className="cms-input"
              type="text"
              value={section.headingPrefix}
              onChange={(e) => onUpdate({ headingPrefix: e.target.value })}
            />
          </div>
          <div className="cms-field">
            <label>Heading Highlight (Italic)</label>
            <input
              className="cms-input"
              type="text"
              value={section.headingHighlight}
              onChange={(e) => onUpdate({ headingHighlight: e.target.value })}
            />
          </div>
        </div>
        <div className="cms-row-2">
          <div className="cms-field">
            <label>Left Badge Label</label>
            <input
              className="cms-input"
              type="text"
              value={section.mutedLabel}
              onChange={(e) => onUpdate({ mutedLabel: e.target.value })}
            />
          </div>
          <div className="cms-field">
            <label>Right Badge Label</label>
            <input
              className="cms-input"
              type="text"
              value={section.finalLabel}
              onChange={(e) => onUpdate({ finalLabel: e.target.value })}
            />
          </div>
        </div>
        <div className="cms-field">
          <label>Slider Caption</label>
          <textarea
            className="cms-textarea"
            value={section.note}
            onChange={(e) => onUpdate({ note: e.target.value })}
          />
        </div>
        <div className="cms-inline-preview">
          <small>PREVIEW (WHAT VISITORS SEE ON HOMEPAGE)</small>
          <div className="eyebrow">{section.eyebrow}</div>
          <h3>
            {section.headingPrefix} <i>{section.headingHighlight}</i>
          </h3>
          <p>{section.note}</p>
        </div>
      </div>

      <div className="cms-editor-card">
        <div className="cms-promo-bar">
          <div>
            <div className="cms-promo-count">
              Colour Grade Images ({images.length} / {MAX_GRADE_IMAGES})
            </div>
            <div className="cms-promo-sub">
              Upload up to {MAX_GRADE_IMAGES} still frames to Cloudinary and
              select which one displays in the live slider.
            </div>
          </div>
          <label
            className={`cms-btn primary${
              remainingSlots === 0 || uploading ? " disabled" : ""
            }`}
            style={{
              opacity: remainingSlots === 0 || uploading ? 0.55 : 1,
              cursor:
                remainingSlots === 0 || uploading ? "not-allowed" : "pointer",
            }}
          >
            <span>
              {uploading
                ? "Uploading..."
                : remainingSlots === 0
                  ? `Limit Reached (${MAX_GRADE_IMAGES}/${MAX_GRADE_IMAGES})`
                  : "+ Upload Image(s)"}
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              disabled={remainingSlots === 0 || uploading}
              onChange={handleUploadImages}
            />
          </label>
        </div>

        {uploadError ? (
          <div className="cms-status-bar err">{uploadError}</div>
        ) : null}

        <div className="cms-promo-grid">
          {images.map((img, idx) => {
            const isActive = img.id === section.activeImageId;
            const isCloudinary = img.imageUrl.includes("res.cloudinary.com");
            return (
              <div
                key={img.id}
                className="cms-promo-card"
                style={
                  isActive
                    ? { borderColor: "var(--cms-amber)" }
                    : undefined
                }
              >
                <div className="cms-promo-card-top">
                  {isActive ? (
                    <span className="cms-pill emerald">● Active on Site</span>
                  ) : (
                    <span className="cms-pill slate">Standby</span>
                  )}
                  <span
                    className={`cms-pill ${isCloudinary ? "sky" : "amber"}`}
                  >
                    {isCloudinary ? "Cloudinary" : "Local"}
                  </span>
                </div>

                <div
                  className="cms-promo-thumb"
                  style={{ aspectRatio: "16 / 10" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.imageUrl} alt={img.title} />
                  <span className="cms-promo-frame-tag">
                    STILL {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="cms-promo-body">
                  <input
                    className="cms-input"
                    type="text"
                    value={img.title}
                    aria-label="Image title"
                    onChange={(e) => {
                      const next = [...images];
                      next[idx] = { ...img, title: e.target.value };
                      onUpdate({ images: next });
                    }}
                  />
                </div>

                <div className="cms-promo-actions">
                  <button
                    type="button"
                    className={`cms-btn${isActive ? " primary" : ""}`}
                    disabled={isActive}
                    onClick={() => onUpdate({ activeImageId: img.id })}
                  >
                    {isActive ? "Displayed" : "Set Active"}
                  </button>
                  <button
                    type="button"
                    className="cms-btn danger"
                    disabled={deletingId === img.id || images.length <= 1}
                    onClick={() => handleDeleteImage(img)}
                  >
                    {deletingId === img.id ? "..." : "Delete"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

