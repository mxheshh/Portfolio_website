"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CloudinaryUsageData } from "@/app/api/cloudinary/usage/route";
import CmsIcon, { type CmsIconName } from "@/components/admin/CmsIcons";
import DashboardOverview from "@/components/admin/DashboardOverview";
import LivePreviewPane from "@/components/admin/LivePreviewPane";
import SectionEditor from "@/components/admin/SectionEditor";
import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type { CmsSectionKey, SiteContent } from "@/types/cms";
import "./admin.css";

type ActiveView = "dashboard" | CmsSectionKey;

type SectionMeta = {
  key: CmsSectionKey;
  label: string;
  hint: string;
  icon: CmsIconName;
};

/* Sections are grouped into "bins", the way footage is organised in an edit. */
const BINS: { id: string; label: string; track: string; items: SectionMeta[] }[] = [
  {
    id: "open",
    label: "Opening",
    track: "v1",
    items: [
      { key: "hero", label: "Hero", hint: "Title card & backdrop", icon: "hero" },
      { key: "navbar", label: "Navigation", hint: "Brand & links", icon: "navbar" },
      { key: "marquee", label: "Marquee", hint: "Services ticker", icon: "marquee" },
      { key: "stats", label: "Stats", hint: "Counters", icon: "stats" },
    ],
  },
  {
    id: "reel",
    label: "Showreel",
    track: "v2",
    items: [
      { key: "promotion", label: "Promotion Reels", hint: "Vertical films", icon: "promotion" },
      { key: "aftermovies", label: "After Movies", hint: "Event films", icon: "aftermovies" },
      { key: "grade", label: "Colour Grade", hint: "Before / after", icon: "grade" },
    ],
  },
  {
    id: "story",
    label: "Story",
    track: "a1",
    items: [
      { key: "about", label: "About", hint: "Bio & toolkit", icon: "about" },
      { key: "process", label: "Process", hint: "Workflow steps", icon: "process" },
    ],
  },
  {
    id: "close",
    label: "End Credits",
    track: "a2",
    items: [
      { key: "contact", label: "Contact", hint: "CTA & socials", icon: "contact" },
      { key: "footer", label: "Footer", hint: "Closing bar", icon: "footer" },
    ],
  },
];

const SECTIONS = BINS.flatMap((bin) =>
  bin.items.map((item) => ({ ...item, bin: bin.label, track: bin.track }))
);

function formatBytesShort(bytes: number): string {
  if (bytes <= 0) return "0 MB";
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  return `${Math.round(bytes / (1024 * 1024))} MB`;
}

/** Running wall-clock timecode at 24fps, isolated so it doesn't re-render the page. */
function Timecode() {
  const [tc, setTc] = useState("00:00:00:00");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const ff = Math.floor((now.getMilliseconds() / 1000) * 24);
      const pad = (n: number) => String(n).padStart(2, "0");
      setTc(
        `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(
          now.getSeconds()
        )}:${pad(ff)}`
      );
    };
    tick();
    const id = window.setInterval(tick, 1000 / 24);
    return () => window.clearInterval(id);
  }, []);
  return <span className="cms-timecode">{tc}</span>;
}

export default function AdminCmsPage() {
  const [activeView, setActiveView] = useState<ActiveView>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [openBins, setOpenBins] = useState<Record<string, boolean>>({
    open: true,
    reel: true,
    story: true,
    close: true,
  });
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [showPreview, setShowPreview] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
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
  const [todayLabel, setTodayLabel] = useState("");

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
    setTodayLabel(
      new Date()
        .toLocaleDateString("en-GB", {
          weekday: "short",
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
        .toUpperCase()
    );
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

  // Warn before leaving with unpublished edits.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  // Auto-dismiss success messages.
  useEffect(() => {
    if (feedback?.type !== "ok") return;
    const id = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(id);
  }, [feedback]);

  const handleSectionChange = <K extends CmsSectionKey>(
    key: K,
    value: SiteContent[K]
  ) => {
    setContent((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const handleResetSection = () => {
    if (activeView === "dashboard") return;
    setContent((prev) => ({
      ...prev,
      [activeView]: DEFAULT_SITE_CONTENT[activeView],
    }));
    setDirty(true);
    setFeedback({
      type: "warn",
      message: `Reset "${activeView}" to defaults in the editor. Publish to make it live.`,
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
      setDirty(false);
      setUpdatedAt(data.updatedAt ?? new Date().toISOString());
      setFeedback({
        type: "ok",
        message: "Published. Your live site is updated.",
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

  // ⌘S / Ctrl+S publishes, like saving a project in an NLE.
  const saveRef = useRef(handleSave);
  saveRef.current = handleSave;
  const canSaveRef = useRef(false);
  canSaveRef.current = !loading && !saving;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (canSaveRef.current) saveRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const activeIndex =
    activeView === "dashboard"
      ? -1
      : SECTIONS.findIndex((s) => s.key === activeView);
  const activeMeta = activeIndex >= 0 ? SECTIONS[activeIndex] : null;

  const storagePct = usage ? `${usage.percentUsed.toFixed(1)}%` : "0.0%";
  const storageUsed = usage ? formatBytesShort(usage.usedBytes) : "0 MB";
  const playhead =
    activeIndex < 0 ? 0 : ((activeIndex + 0.5) / SECTIONS.length) * 100;

  return (
    <div className={`cms-shell${collapsed ? " collapsed" : ""}`}>
      <aside className="cms-sidebar">
        <div className="cms-brand">
          <div className="cms-brand-mark">
            <CmsIcon name="clapper" size={18} />
          </div>
          {!collapsed ? (
            <div className="cms-brand-text">
              <div className="cms-brand-title">
                Maheshh<span>.K</span>
              </div>
              <div className="cms-brand-sub">Edit Suite · CMS</div>
            </div>
          ) : null}
        </div>

        <div role="navigation" className="cms-nav" aria-label="CMS Sections">
          <button
            type="button"
            className={`cms-nav-btn overview${
              activeView === "dashboard" ? " active" : ""
            }`}
            onClick={() => setActiveView("dashboard")}
            title="Studio Overview"
          >
            <span className="cms-nav-icon">
              <CmsIcon name="dashboard" />
            </span>
            {!collapsed ? (
              <span className="cms-nav-text">
                <span className="cms-nav-label">Studio Overview</span>
                <span className="cms-nav-hint">Project dashboard</span>
              </span>
            ) : null}
          </button>

          {BINS.map((bin) => {
            const isOpen = openBins[bin.id] || collapsed;
            return (
              <div key={bin.id} className={`cms-bin track-${bin.track}`}>
                {!collapsed ? (
                  <button
                    type="button"
                    className="cms-bin-head"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenBins((prev) => ({ ...prev, [bin.id]: !prev[bin.id] }))
                    }
                  >
                    <span className="cms-bin-track">{bin.track.toUpperCase()}</span>
                    <span className="cms-bin-label">{bin.label}</span>
                    <span className="cms-bin-count">{bin.items.length}</span>
                    <CmsIcon
                      name="chevron"
                      size={14}
                      className={`cms-bin-chevron${isOpen ? " open" : ""}`}
                    />
                  </button>
                ) : (
                  <div className="cms-bin-divider" />
                )}

                {isOpen ? (
                  <div className="cms-bin-list">
                    {bin.items.map((sec) => {
                      const clipNo = SECTIONS.findIndex((s) => s.key === sec.key) + 1;
                      return (
                        <button
                          key={sec.key}
                          type="button"
                          title={sec.label}
                          className={`cms-nav-btn${
                            activeView === sec.key ? " active" : ""
                          }`}
                          onClick={() => setActiveView(sec.key)}
                        >
                          <span className="cms-nav-icon">
                            <CmsIcon name={sec.icon} />
                          </span>
                          {!collapsed ? (
                            <>
                              <span className="cms-nav-text">
                                <span className="cms-nav-label">{sec.label}</span>
                                <span className="cms-nav-hint">{sec.hint}</span>
                              </span>
                              <span className="cms-nav-clip">
                                C{String(clipNo).padStart(2, "0")}
                              </span>
                            </>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="cms-sidebar-bottom">
          {!collapsed ? (
            <button
              type="button"
              className="cms-storage-widget"
              onClick={() => setActiveView("dashboard")}
            >
              <div className="cms-storage-top">
                <span>
                  <CmsIcon name="cloud" size={14} /> Media Pool
                </span>
                <span className="cms-storage-pct">{storagePct}</span>
              </div>
              <div className="cms-storage-track">
                {Array.from({ length: 20 }).map((_, i) => (
                  <span
                    key={i}
                    className={`cms-storage-seg${
                      (i + 1) * 5 <= Math.max(usage?.percentUsed ?? 0, 5)
                        ? " on"
                        : ""
                    }${i >= 16 ? " hot" : i >= 12 ? " warm" : ""}`}
                  />
                ))}
              </div>
              <div className="cms-storage-sub">
                <span>{storageUsed} used</span>
                <span>25 GB</span>
              </div>
            </button>
          ) : null}

          <div className="cms-profile-row">
            <div className="cms-avatar">MK</div>
            {!collapsed ? (
              <div className="cms-profile-text">
                <div className="cms-profile-name">Maheshh K</div>
                <div className="cms-profile-role">Director · Editor</div>
              </div>
            ) : null}
            <button
              type="button"
              className="cms-collapse-btn"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <CmsIcon
                name="collapse"
                size={15}
                style={{ transform: collapsed ? "scaleX(-1)" : undefined }}
              />
            </button>
          </div>
        </div>
      </aside>

      <main className="cms-main">
        <header className="cms-topbar">
          <div className="cms-topbar-row">
            <div className="cms-topbar-title">
              <div className="cms-crumbs">
                <span className="cms-rec">
                  <span className="cms-rec-dot" />
                  REC
                </span>
                <span>Portfolio</span>
                <span className="cms-crumb-sep">/</span>
                <span>{activeMeta ? activeMeta.bin : "Overview"}</span>
                {activeMeta ? (
                  <>
                    <span className="cms-crumb-sep">/</span>
                    <span className="cms-crumb-current">{activeMeta.label}</span>
                  </>
                ) : null}
              </div>
              {activeView === "dashboard" ? (
                <h1>
                  Director&apos;s <em>Cut</em>
                </h1>
              ) : (
                <h1>
                  {activeMeta?.label} <em>scene</em>
                </h1>
              )}
            </div>

            <div className="cms-topbar-meta">
              <div className="cms-tc-block">
                <Timecode />
                <span className="cms-tc-sub">24 FPS · {todayLabel}</span>
              </div>
            </div>
          </div>

          <div className="cms-topbar-row cms-toolbar">
            <div className="cms-save-state">
              {saving ? (
                <span className="cms-state-chip rendering">
                  <span className="cms-spinner" /> Rendering…
                </span>
              ) : dirty ? (
                <span className="cms-state-chip dirty">● Unpublished changes</span>
              ) : (
                <span className="cms-state-chip clean">
                  ● {source === "supabase" ? "In sync with live site" : "Fallback content"}
                </span>
              )}
              {updatedAt ? (
                <span className="cms-synced-at">
                  Last publish {new Date(updatedAt).toLocaleString()}
                </span>
              ) : null}
            </div>

            <div className="cms-actions">
              {requiresPassword ? (
                <label className="cms-password">
                  <CmsIcon name="lock" size={14} />
                  <input
                    type="password"
                    placeholder="Admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
              ) : null}

              <Link href="/" target="_blank" className="cms-btn ghost">
                <CmsIcon name="external" size={14} /> View site
              </Link>

              {activeView !== "dashboard" ? (
                <>
                  <button
                    type="button"
                    className={`cms-btn ghost${showPreview ? " active" : ""}`}
                    onClick={() => setShowPreview((prev) => !prev)}
                  >
                    <CmsIcon name="monitor" size={14} />
                    {showPreview ? "Hide monitor" : "Program monitor"}
                  </button>
                  <button
                    type="button"
                    className="cms-btn ghost"
                    onClick={handleResetSection}
                    disabled={loading || saving}
                  >
                    <CmsIcon name="reset" size={14} /> Reset
                  </button>
                </>
              ) : null}

              <button
                type="button"
                className="cms-btn primary"
                onClick={handleSave}
                disabled={loading || saving}
                title="Publish to live site (⌘S / Ctrl+S)"
              >
                <CmsIcon name="upload" size={14} />
                {saving ? "Publishing…" : "Publish"}
                <kbd>⌘S</kbd>
              </button>
            </div>
          </div>

          <div className="cms-ruler" aria-hidden="true">
            {SECTIONS.map((s, i) => (
              <button
                key={s.key}
                type="button"
                tabIndex={-1}
                className={`cms-ruler-seg track-${s.track}${
                  i === activeIndex ? " active" : ""
                }`}
                onClick={() => setActiveView(s.key)}
                title={s.label}
              />
            ))}
            {activeIndex >= 0 ? (
              <span
                className="cms-playhead"
                style={{ "--p": playhead / 100 } as React.CSSProperties}
              />
            ) : null}
          </div>
        </header>

        <div
          className={`cms-workspace${
            showPreview && activeView !== "dashboard" ? " with-preview" : ""
          }`}
        >
          <div className="cms-editor-col">
            {feedback ? (
              <div className={`cms-status-bar ${feedback.type}`} role="status">
                <span>{feedback.message}</span>
                <button
                  type="button"
                  className="cms-status-close"
                  onClick={() => setFeedback(null)}
                  aria-label="Dismiss"
                >
                  ×
                </button>
              </div>
            ) : null}

            {loading ? (
              <div className="cms-editor-card cms-loading">
                <span className="cms-spinner" /> Loading project…
              </div>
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
