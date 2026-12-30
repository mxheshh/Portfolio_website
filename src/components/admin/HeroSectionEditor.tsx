"use client";

import { useState } from "react";
import type { HeroContent } from "@/types/cms";

interface HeroSectionEditorProps {
  section: HeroContent;
  adminPassword?: string;
  onUpdate: (patch: Partial<HeroContent>) => void;
}

export default function HeroSectionEditor({
  section,
  adminPassword,
  onUpdate,
}: HeroSectionEditorProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const bgUrl = section.backgroundUrl || "/setup.jpg";
  const isCloudinary = bgUrl.includes("res.cloudinary.com");

  const handleUploadBackground = async (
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
        body: JSON.stringify({ folder: "portfolio/hero" }),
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

      onUpdate({ backgroundUrl: data.secure_url });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleResetBackground = async () => {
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
        body: JSON.stringify({ urls: [bgUrl] }),
      });
    }
    onUpdate({ backgroundUrl: "/setup.jpg" });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div className="cms-editor-card">
        <div className="cms-promo-bar">
          <div>
            <div className="cms-promo-count">Hero Backdrop Image</div>
            <div className="cms-promo-sub">
              Upload a wide studio setup or camera frame to Cloudinary CDN.
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <label className="cms-btn primary" style={{ fontSize: "12px" }}>
              <span>{uploading ? "Uploading..." : "+ Upload Hero Image"}</span>
              <input
                type="file"
                accept="image/*"
                hidden
                disabled={uploading}
                onChange={handleUploadBackground}
              />
            </label>
            {isCloudinary ? (
              <button
                type="button"
                className="cms-btn danger"
                style={{ fontSize: "12px" }}
                onClick={handleResetBackground}
              >
                Delete Cloudinary Image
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
            gridTemplateColumns: "180px minmax(0, 1fr)",
            gap: "16px",
            alignItems: "center",
          }}
        >
          <div
            className="cms-promo-thumb"
            style={{ aspectRatio: "16 / 9", margin: 0 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={bgUrl} alt="Hero backdrop preview" />
            <span className="cms-promo-frame-tag">
              {isCloudinary ? "CDN" : "LOCAL"}
            </span>
          </div>
          <div className="cms-field">
            <label>Hero Background URL</label>
            <input
              className="cms-input"
              type="text"
              value={section.backgroundUrl ?? "/setup.jpg"}
              onChange={(e) => onUpdate({ backgroundUrl: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="cms-editor-card">
        <div className="cms-field">
          <label>Role / Credit Tagline</label>
          <input
            className="cms-input"
            type="text"
            value={section.credit}
            onChange={(e) => onUpdate({ credit: e.target.value })}
          />
        </div>
        <div className="cms-field">
          <label>Heading Line 1</label>
          <input
            className="cms-input"
            type="text"
            value={section.titlePrefix}
            onChange={(e) => onUpdate({ titlePrefix: e.target.value })}
          />
        </div>
        <div className="cms-row-2">
          <div className="cms-field">
            <label>Heading Line 2 Prefix</label>
            <input
              className="cms-input"
              type="text"
              value={section.titleLine2}
              onChange={(e) => onUpdate({ titleLine2: e.target.value })}
            />
          </div>
          <div className="cms-field">
            <label>Heading Highlight (Italic)</label>
            <input
              className="cms-input"
              type="text"
              value={section.titleHighlight}
              onChange={(e) => onUpdate({ titleHighlight: e.target.value })}
            />
          </div>
        </div>
        <div className="cms-field">
          <label>Hero Description</label>
          <textarea
            className="cms-textarea"
            value={section.description}
            onChange={(e) => onUpdate({ description: e.target.value })}
          />
        </div>
        <div className="cms-row-2">
          <div className="cms-field">
            <label>Primary CTA Button</label>
            <input
              className="cms-input"
              type="text"
              value={section.primaryCtaLabel}
              onChange={(e) => onUpdate({ primaryCtaLabel: e.target.value })}
            />
          </div>
          <div className="cms-field">
            <label>Secondary CTA Link</label>
            <input
              className="cms-input"
              type="text"
              value={section.secondaryCtaLabel}
              onChange={(e) =>
                onUpdate({ secondaryCtaLabel: e.target.value })
              }
            />
          </div>
        </div>
        <div className="cms-row-2">
          <div className="cms-field">
            <label>Viewfinder REC Label</label>
            <input
              className="cms-input"
              type="text"
              value={section.recLabel}
              onChange={(e) => onUpdate({ recLabel: e.target.value })}
            />
          </div>
          <div className="cms-field">
            <label>Camera Metadata</label>
            <input
              className="cms-input"
              type="text"
              value={section.cameraInfo}
              onChange={(e) => onUpdate({ cameraInfo: e.target.value })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

