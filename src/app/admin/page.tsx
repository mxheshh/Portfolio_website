"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { CloudinaryUsageData } from "@/app/api/cloudinary/usage/route";
import DashboardOverview from "@/components/admin/DashboardOverview";
import LivePreviewPane from "@/components/admin/LivePreviewPane";
import SectionEditor from "@/components/admin/SectionEditor";
import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type { CmsSectionKey, SiteContent } from "@/types/cms";
import "./admin.css";

type ActiveView = "dashboard" | CmsSectionKey;

const SECTIONS: {
  key: CmsSectionKey;
  label: string;
  icon: string;
}[] = [
  { key: "hero", label: "Hero Studio", icon: "⚡" },
  { key: "navbar", label: "Navbar & Links", icon: "☰" },
  { key: "stats", label: "Stats Counters", icon: "◎" },
  { key: "promotion", label: "Promotion Reels", icon: "▶" },
  { key: "aftermovies", label: "After Movies", icon: "◈" },
  { key: "marquee", label: "Marquee Strip", icon: "✦" },
  { key: "grade", label: "Colour Grade", icon: "◐" },
  { key: "about", label: "About & Bio", icon: "◉" },
  { key: "process", label: "Workflow Process", icon: "▤" },
  { key: "contact", label: "Contact & CTA", icon: "✉" },
  { key: "footer", label: "Site Footer", icon: "▁" },
];

function formatBytesShort(bytes: number): string {
  if (bytes <= 0) return "0 MB";
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  return `${Math.round(bytes / (1024 * 1024))} MB`;
}

export default function AdminCmsPage() {
  const [activeView, setActiveView] = useState<ActiveView>("dashboard");
  const [pagesOpen, setPagesOpen] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [source, setSource] = useState<"supabase" | "default">("default");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [usage, setUsage] = useState<CloudinaryUsageData | null>(null);
  const [refreshingUsage, setRefreshingUsage] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err" | "warn";
    message: string;
  } | null>(null);

  const fetchUsage = useCallback(async () => {
    setRefreshingUsage(true);
    try {
      const res = await fetch("/api/cloudinary/usage");
      if (res.ok) {
        const data = (await res.json()) as CloudinaryUsageData;
        setUsage(data);
      }
    } finally {
      setRefreshingUsage(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/cms")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data.content) setContent(data.content);
        setRequiresPassword(Boolean(data.requiresPassword));
        setSource(data.source ?? "default");
        setUpdatedAt(data.updatedAt ?? null);
        if (!data.supabaseConfigured) {
          setFeedback({
            type: "warn",
            message:
              "Supabase env vars are not configured yet. Add SUPABASE_URL & SUPABASE_PUBLISHABLE_KEY to save to DB.",
          });
        }
      })
      .catch(() => {
        if (active) {
          setFeedback({
            type: "err",
            message: "Failed to load CMS content from /api/cms.",
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    fetchUsage();

    return () => {
      active = false;
    };
  }, [fetchUsage]);

  const handleSectionChange = <K extends CmsSectionKey>(
    key: K,
    value: SiteContent[K]
  ) => {
    setContent((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetSection = () => {
    if (activeView === "dashboard") return;
    setContent((prev) => ({
      ...prev,
      [activeView]: DEFAULT_SITE_CONTENT[activeView],
    }));
    setFeedback({
      type: "warn",
      message: `Reset "${activeView}" to defaults in editor. Click Save to Supabase to persist.`,
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (requiresPassword && password) {
        headers["x-cms-password"] = password;
      }

      const res = await fetch("/api/cms", {
        method: "PUT",
        headers,
        body: JSON.stringify({ content }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "err",
          message: data.error || "Failed to save changes.",
        });
        return;
      }

      setSource("supabase");
      setUpdatedAt(data.updatedAt ?? new Date().toISOString());
      setFeedback({
        type: "ok",
        message: "Saved to Supabase DB! Live site updated.",
      });
    } catch {
      setFeedback({
        type: "err",
        message: "Network error while saving to Supabase.",
      });
    } finally {
      setSaving(false);
    }
  };

  const todayLabel = new Date()
    .toLocaleDateString("en-GB", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
    .toUpperCase();

  const activeMeta =
    activeView === "dashboard"
      ? null
      : SECTIONS.find((s) => s.key === activeView)!;

  const storagePct = usage ? `${usage.percentUsed.toFixed(1)}%` : "0.0%";
  const storageUsed = usage ? formatBytesShort(usage.usedBytes) : "0 MB";

  return (
    <div className={`cms-shell${collapsed ? " collapsed" : ""}`}>
      <aside className="cms-sidebar">
        <div className="cms-brand">
          <div className="cms-brand-mark">M</div>
          {!collapsed ? (
            <div className="cms-brand-text">
              <div className="cms-brand-title">Maheshh.K Studio</div>
              <div className="cms-brand-sub">FILM &amp; PHOTOGRAPHY CMS</div>
            </div>
          ) : null}
        </div>

        {!collapsed ? (
          <div className="cms-module-label">• TIMELINE &amp; MEDIA</div>
        ) : null}

        <div role="navigation" className="cms-nav" aria-label="CMS Sections">
          <button
            type="button"
            className={`cms-nav-btn${
              activeView === "dashboard" ? " active" : ""
            }`}
            onClick={() => setActiveView("dashboard")}
            title="Studio Overview"
          >
            <span className="cms-nav-btn-left">
              <span>⌘</span>
              {!collapsed ? <span>Studio Overview</span> : null}
            </span>
            {!collapsed ? <span className="cms-live-tag">Live</span> : null}
          </button>

          {!collapsed ? (
            <button
              type="button"
              className="cms-nav-group-btn"
              onClick={() => setPagesOpen((prev) => !prev)}
            >
              <span className="cms-nav-group-left">
                <span>🎞</span>
                <span>Scenes &amp; Sections</span>
              </span>
              <span style={{ fontSize: "11px", opacity: 0.7 }}>
                {SECTIONS.length} {pagesOpen ? "▴" : "▾"}
              </span>
            </button>
          ) : null}

          {pagesOpen || collapsed ? (
            <div className="cms-nav-sublist">
              {SECTIONS.map((sec) => (
                <button
                  key={sec.key}
                  type="button"
                  title={sec.label}
                  className={`cms-nav-btn${
                    activeView === sec.key ? " active" : ""
                  }`}
                  onClick={() => setActiveView(sec.key)}
                >
                  <span className="cms-nav-btn-left">
                    <span>{sec.icon}</span>
                    {!collapsed ? <span>{sec.label}</span> : null}
                  </span>
                  {!collapsed ? (
                    <span className="cms-live-tag">Live</span>
                  ) : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="cms-sidebar-bottom">
          {!collapsed ? (
            <button
              type="button"
              className="cms-storage-widget"
              onClick={() => setActiveView("dashboard")}
            >
              <div className="cms-storage-top">
                <span>🎞 Media Pool</span>
                <span className="cms-storage-pct">{storagePct}</span>
              </div>
              <div className="cms-storage-track">
                <div
                  className="cms-storage-fill"
                  style={{
                    width: `${Math.max(usage?.percentUsed ?? 0, 2)}%`,
                  }}
                />
              </div>
              <div className="cms-storage-sub">
                <span>{storageUsed} used</span>
                <strong>25 GB pool →</strong>
              </div>
            </button>
          ) : null}

          <div className="cms-profile-row">
            <div className="cms-profile-info">
              <div className="cms-avatar">MK</div>
              {!collapsed ? (
                <div>
                  <div className="cms-profile-name">Maheshh K</div>
                  <div className="cms-profile-role">DIRECTOR &amp; EDITOR</div>
                </div>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            className="cms-collapse-btn"
            onClick={() => setCollapsed((prev) => !prev)}
          >
            <span>{collapsed ? "»" : "«"}</span>
            {!collapsed ? <span>Collapse Sidebar</span> : null}
          </button>
        </div>
      </aside>

      <main className="cms-main">
        <header className="cms-topbar">
          <div className="cms-topbar-title">
            <small>
              <span className="cms-rec-dot" />
              REC · 24FPS · {todayLabel}
            </small>
            {activeView === "dashboard" ? (
              <>
                <h1>
                  Director&apos;s Cut, <span>Maheshh K</span>
                </h1>
                <div className="cms-topbar-sub">
                  Manage reels, photography, colour grades, and live portfolio
                  scenes.
                </div>
              </>
            ) : (
              <h1>
                {activeMeta?.label} <span>Scene</span>
              </h1>
            )}
          </div>

          <div className="cms-actions">
            {requiresPassword && activeView !== "dashboard" ? (
              <input
                type="password"
                className="cms-input"
                placeholder="Admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: "160px", padding: "8px 10px" }}
              />
            ) : null}

            <Link href="/" target="_blank" className="cms-btn">
              View site ↗
            </Link>

            {activeView === "dashboard" ? (
              <button
                type="button"
                className="cms-btn primary"
                onClick={() => setActiveView("hero")}
              >
                Edit hero
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className={`cms-btn${showPreview ? " active" : ""}`}
                  onClick={() => setShowPreview((prev) => !prev)}
                >
                  {showPreview ? "Hide Preview" : "Live Preview"}
                </button>
                <button
                  type="button"
                  className="cms-btn"
                  onClick={handleResetSection}
                  disabled={loading || saving}
                >
                  Reset
                </button>
                <button
                  type="button"
                  className="cms-btn primary"
                  onClick={handleSave}
                  disabled={loading || saving}
                >
                  {saving ? "Saving..." : "Save to Supabase"}
                </button>
              </>
            )}
          </div>
        </header>

        <div
          className={`cms-workspace${
            showPreview && activeView !== "dashboard" ? " with-preview" : ""
          }`}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {feedback ? (
              <div className={`cms-status-bar ${feedback.type}`}>
                {feedback.message}
              </div>
            ) : null}

            {updatedAt && activeView !== "dashboard" ? (
              <div className="cms-synced-at">
                Last saved: {new Date(updatedAt).toLocaleString()}
              </div>
            ) : null}

            {loading ? (
              <div className="cms-editor-card">Loading CMS content...</div>
            ) : activeView === "dashboard" ? (
              <DashboardOverview
                content={content}
                source={source}
                usage={usage}
                refreshingUsage={refreshingUsage}
                onRefreshUsage={fetchUsage}
                onSelectSection={(sec) => setActiveView(sec)}
              />
            ) : (
              <SectionEditor
                section={activeView}
                content={content}
                adminPassword={password}
                onChange={handleSectionChange}
              />
            )}
          </div>

          {showPreview && activeView !== "dashboard" ? (
            <LivePreviewPane section={activeView} content={content} />
          ) : null}
        </div>
      </main>
    </div>
  );
}
