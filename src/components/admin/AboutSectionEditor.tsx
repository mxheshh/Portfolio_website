"use client";

import { useState } from "react";
import type { AboutContent } from "@/types/cms";

interface AboutSectionEditorProps {
  section: AboutContent;
  adminPassword?: string;
  onUpdate: (patch: Partial<AboutContent>) => void;
}

export default function AboutSectionEditor({
  section,
  adminPassword,
  onUpdate,
}: AboutSectionEditorProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const portraitUrl = section.photoUrl || "/my-photo.jpg";
  const isCloudinary = portraitUrl.includes("res.cloudinary.com");

  const handleUploadPortrait = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);

    try {
      const signRes = await fetch("/api/cloudinary/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "portfolio/about" }),
      });
      const signData = await signRes.json();
      if (!signRes.ok) {
        setUploadError(signData.error || "Failed to sign Cloudinary upload.");
        setUploading(false);
        e.target.value = "";
        return;
      }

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

      onUpdate({ photoUrl: data.secure_url });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleResetPortrait = async () => {
    if (isCloudinary) {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (adminPassword) {
        headers["x-cms-password"] = adminPassword;
      }
      await fetch("/api/cloudinary/destroy", {
        method: "POST",
        headers,
        body: JSON.stringify({ urls: [portraitUrl] }),
      });
    }
    onUpdate({ photoUrl: "/my-photo.jpg" });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div className="cms-editor-card">
        <div className="cms-promo-bar">
          <div>
            <div className="cms-promo-count">Portrait Photo</div>
            <div className="cms-promo-sub">
              Upload a portrait to Cloudinary CDN or use the default local
              portrait.
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <label className="cms-btn primary" style={{ fontSize: "12px" }}>
              <span>{uploading ? "Uploading..." : "+ Upload Portrait"}</span>
              <input
                type="file"
                accept="image/*"
                hidden
                disabled={uploading}
                onChange={handleUploadPortrait}
              />
            </label>
            {isCloudinary ? (
              <button
                type="button"
                className="cms-btn danger"
                style={{ fontSize: "12px" }}
                onClick={handleResetPortrait}
              >
                Delete Cloudinary Photo
              </button>
            ) : null}
          </div>
        </div>

        {uploadError ? (
          <div className="cms-status-bar err">{uploadError}</div>
        ) : null}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "140px minmax(0, 1fr)",
            gap: "16px",
            alignItems: "center",
          }}
        >
          <div
            className="cms-promo-thumb"
            style={{ aspectRatio: "4 / 5", margin: 0 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={portraitUrl} alt="Portrait preview" />
            <span className="cms-promo-frame-tag">
              {isCloudinary ? "CDN" : "LOCAL"}
            </span>
          </div>
          <div className="cms-field">
            <label>Portrait Image URL</label>
            <input
              className="cms-input"
              type="text"
              value={section.photoUrl ?? "/my-photo.jpg"}
              onChange={(e) => onUpdate({ photoUrl: e.target.value })}
            />
          </div>
        </div>
      </div>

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
        <div className="cms-field">
          <label>Bio Paragraph 1</label>
          <textarea
            className="cms-textarea"
            value={section.paragraph1}
            onChange={(e) => onUpdate({ paragraph1: e.target.value })}
          />
        </div>
        <div className="cms-field">
          <label>Bio Paragraph 2</label>
          <textarea
            className="cms-textarea"
            value={section.paragraph2}
            onChange={(e) => onUpdate({ paragraph2: e.target.value })}
          />
        </div>
        <div className="cms-field">
          <label>Tools (one per line)</label>
          <textarea
            className="cms-textarea"
            value={section.tools.join("\n")}
            onChange={(e) =>
              onUpdate({
                tools: e.target.value
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </div>
        <div className="cms-inline-preview">
          <small>PREVIEW (WHAT VISITORS SEE ON HOMEPAGE)</small>
          <div className="eyebrow">{section.eyebrow}</div>
          <h3>
            {section.headingPrefix} <i>{section.headingHighlight}</i>
          </h3>
          <p>{section.paragraph1}</p>
        </div>
      </div>
    </div>
  );
}

