"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CmsSectionKey, SiteContent } from "@/types/cms";

interface LivePreviewPaneProps {
  section: CmsSectionKey;
  content: SiteContent;
}

type ViewportPreset = "desktop" | "tablet" | "mobile" | "custom";

export default function LivePreviewPane({
  section,
  content,
}: LivePreviewPaneProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [previewAll, setPreviewAll] = useState(false);
  const [hideText, setHideText] = useState(false);
  const [preset, setPreset] = useState<ViewportPreset>("desktop");
  const [customWidth, setCustomWidth] = useState<number>(1024);
  const [ready, setReady] = useState(false);

  const pushUpdate = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      {
        type: "CMS_PREVIEW_UPDATE",
        content,
        section,
        previewAll,
        hideText,
      },
      window.location.origin
    );
  }, [content, section, previewAll, hideText]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "CMS_PREVIEW_READY") {
        setReady(true);
        pushUpdate();
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [pushUpdate]);

  useEffect(() => {
    if (ready) {
      pushUpdate();
    }
  }, [ready, pushUpdate]);

  const frameWidth =
    preset === "desktop"
      ? "100%"
      : preset === "tablet"
        ? "768px"
        : preset === "mobile"
          ? "390px"
          : `${customWidth}px`;

  const widthLabel =
    preset === "desktop"
      ? "100%"
      : preset === "tablet"
        ? "768px"
        : preset === "mobile"
          ? "390px"
          : `${customWidth}px`;

  return (
    <div className="cms-preview-panel">
      <div className="cms-preview-bar">
        <div className="cms-preview-bar-left">
          <span className="cms-monitor-tag">
            <span className="cms-rec-dot" /> Program
          </span>
          <span className="cms-monitor-meta">
            {previewAll ? "Full page" : section} · {widthLabel}
          </span>
        </div>

        <div className="cms-preview-controls">
          <div className="cms-vp-group" role="group" aria-label="Viewport size">
            <button
              type="button"
              className={`cms-vp-btn${preset === "desktop" ? " active" : ""}`}
              onClick={() => setPreset("desktop")}
            >
              Desktop
            </button>
            <button
              type="button"
              className={`cms-vp-btn${preset === "tablet" ? " active" : ""}`}
              onClick={() => {
                setPreset("tablet");
                setCustomWidth(768);
              }}
            >
              Tablet
            </button>
            <button
              type="button"
              className={`cms-vp-btn${preset === "mobile" ? " active" : ""}`}
              onClick={() => {
                setPreset("mobile");
                setCustomWidth(390);
              }}
            >
              Mobile
            </button>
          </div>

          <input
            type="range"
            className="cms-vp-slider"
            aria-label="Resize preview width"
            min={320}
            max={1280}
            value={
              preset === "desktop"
                ? 1280
                : preset === "tablet"
                  ? 768
                  : preset === "mobile"
                    ? 390
                    : customWidth
            }
            onChange={(e) => {
              setPreset("custom");
              setCustomWidth(Number(e.target.value));
            }}
          />

          <button
            type="button"
            className={`cms-btn ghost xs${hideText ? " active" : ""}`}
            onClick={() => setHideText((prev) => !prev)}
          >
            {hideText ? "Show Text" : "Hide Text"}
          </button>

          <button
            type="button"
            className={`cms-btn ghost xs${previewAll ? " active" : ""}`}
            onClick={() => setPreviewAll((prev) => !prev)}
          >
            {previewAll ? "Focus Section" : "Full Page"}
          </button>
        </div>
      </div>

      <div className="cms-preview-stage-wrap">
        <div
          className="cms-preview-frame-box"
          style={{ width: frameWidth, maxWidth: "100%" }}
        >
          <iframe
            ref={iframeRef}
            src="/preview"
            title="Live CMS Preview"
            className="cms-preview-iframe"
          />
          <span className="cms-safe-corners" aria-hidden="true" />
          {!ready ? (
            <div className="cms-preview-loading">
              <span className="cms-spinner" /> Loading monitor…
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
