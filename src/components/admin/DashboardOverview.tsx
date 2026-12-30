"use client";

import { useEffect, useState } from "react";
import type { CloudinaryUsageData } from "@/app/api/cloudinary/usage/route";
import type { CmsSectionKey, SiteContent } from "@/types/cms";
import CmsIcon, { type CmsIconName } from "./CmsIcons";

interface DashboardOverviewProps {
  content: SiteContent;
  source: "supabase" | "default";
  usage: CloudinaryUsageData | null;
  refreshingUsage: boolean;
  onRefreshUsage: () => void;
  onSelectSection: (section: CmsSectionKey) => void;
}

function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 MB";
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(2)} GB`;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(2)} MB`;
}

/** Fake but stable "record in" timecode per row, purely decorative. */
function rowTimecode(i: number): string {
  const secs = i * 47 + 12;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `00:${pad(Math.floor(secs / 60))}:${pad(secs % 60)}:${pad((i * 7) % 24)}`;
}

const EDL_ROWS: {
  title: string;
  identifier: string;
  key: CmsSectionKey;
  table: string;
  icon: CmsIconName;
  track: string;
}[] = [
  { title: "Hero Title Card", identifier: "hero-section", key: "hero", table: "hero_content", icon: "hero", track: "V1" },
  { title: "Navigation Bar", identifier: "navbar-section", key: "navbar", table: "navbar_content", icon: "navbar", track: "V1" },
  { title: "Services Marquee", identifier: "marquee-strip", key: "marquee", table: "site_content", icon: "marquee", track: "V1" },
  { title: "Stats Counters", identifier: "stats-grid", key: "stats", table: "stats_content", icon: "stats", track: "V1" },
  { title: "Promotion Reels", identifier: "promotion-reels", key: "promotion", table: "promotion_films", icon: "promotion", track: "V2" },
  { title: "After Movies", identifier: "aftermovies-grid", key: "aftermovies", table: "site_content", icon: "aftermovies", track: "V2" },
  { title: "Colour Grade", identifier: "colour-grade", key: "grade", table: "site_content", icon: "grade", track: "V2" },
  { title: "About & Toolkit", identifier: "about-bio", key: "about", table: "site_content", icon: "about", track: "A1" },
  { title: "Workflow Process", identifier: "process-steps", key: "process", table: "site_content", icon: "process", track: "A1" },
  { title: "Contact & Socials", identifier: "contact-cta", key: "contact", table: "site_content", icon: "contact", track: "A2" },
  { title: "Site Footer", identifier: "footer-bar", key: "footer", table: "site_content", icon: "footer", track: "A2" },
];

export default function DashboardOverview({
  content,
  source,
  usage,
  refreshingUsage,
  onRefreshUsage,
  onSelectSection,
}: DashboardOverviewProps) {
  const usedBytes = usage?.usedBytes ?? 0;
  const quotaBytes = usage?.quotaBytes ?? 25 * 1024 * 1024 * 1024;
  const remainingBytes = Math.max(0, quotaBytes - usedBytes);
  const pct = usage?.percentUsed ?? 0;
  const promoCount = content.promotion.films.length;
  const afterCount = content.aftermovies.films.length;
  const totalFilms = promoCount + afterCount;

  const [dateLabel, setDateLabel] = useState("--.--.----");
  useEffect(() => {
    setDateLabel(
      new Date().toLocaleDateString("en-GB").replace(/\//g, ".")
    );
  }, []);

  const kpis: {
    label: string;
    value: number;
    sub: string;
    icon: CmsIconName;
    key: CmsSectionKey;
  }[] = [
    { label: "Promotion Reels", value: promoCount, sub: "Vertical films", icon: "promotion", key: "promotion" },
    { label: "After Movies", value: afterCount, sub: "Event films", icon: "aftermovies", key: "aftermovies" },
    { label: "Stats Counters", value: content.stats.items.length, sub: "Headline numbers", icon: "stats", key: "stats" },
    { label: "Grade Frames", value: content.grade.images.length, sub: "Before / after stills", icon: "grade", key: "grade" },
  ];

  const segCount = 40;
  const litSegs = Math.max(1, Math.round((pct / 100) * segCount));

  return (
    <div className="cms-dash">
      {/* Production slate */}
      <div className="cms-slate">
        <div className="cms-slate-sticks" aria-hidden="true" />
        <div className="cms-slate-body">
          <div className="cms-slate-intro">
            <span className="cms-eyebrow">Production · Portfolio 2026</span>
            <h2>
              Welcome back, <em>Maheshh</em>.
            </h2>
            <p>
              Every scene of your portfolio lives here. Pick a scene to cut,
              watch it update in the program monitor, then publish to the
              live site.
            </p>
            <div className="cms-slate-actions">
              <button
                type="button"
                className="cms-btn primary"
                onClick={() => onSelectSection("promotion")}
              >
                <CmsIcon name="upload" size={14} /> Add a new reel
              </button>
              <button
                type="button"
                className="cms-btn ghost"
                onClick={() => onSelectSection("hero")}
              >
                <CmsIcon name="hero" size={14} /> Edit hero
              </button>
            </div>
          </div>

          <dl className="cms-slate-grid">
            <div>
              <dt>Scenes</dt>
              <dd>{EDL_ROWS.length}</dd>
            </div>
            <div>
              <dt>Films</dt>
              <dd>{totalFilms}</dd>
            </div>
            <div>
              <dt>Roll</dt>
              <dd className="sm">{source === "supabase" ? "LIVE DB" : "FALLBACK"}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd className="sm">{dateLabel}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Clip KPIs */}
      <div className="cms-kpi-grid">
        {kpis.map((kpi) => (
          <button
            key={kpi.key}
            type="button"
            className="cms-kpi-card"
            onClick={() => onSelectSection(kpi.key)}
          >
            <div className="cms-kpi-top">
              <span>{kpi.label}</span>
              <span className="cms-kpi-icon">
                <CmsIcon name={kpi.icon} size={15} />
              </span>
            </div>
            <div className="cms-kpi-val">{String(kpi.value).padStart(2, "0")}</div>
            <div className="cms-kpi-link">
              <span>{kpi.sub}</span>
              <span className="cms-kpi-go">
                Open <CmsIcon name="arrow" size={12} />
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Media pool telemetry */}
      <div className="cms-panel">
        <div className="cms-panel-head">
          <div className="cms-panel-title">
            <span className="cms-panel-icon">
              <CmsIcon name="cloud" size={18} />
            </span>
            <div>
              <h2>Media Pool</h2>
              <p>Cloudinary storage for your reels, previews and posters.</p>
            </div>
          </div>
          <div className="cms-panel-tools">
            <span className={`cms-pill ${usage?.connected ? "emerald" : "amber"}`}>
              ● {usage?.connected ? "CDN connected" : "CDN standby"}
            </span>
            <span className="cms-pill slate">Plan {usage?.plan ?? "FREE"}</span>
            <button
              type="button"
              className="cms-btn ghost sm"
              onClick={onRefreshUsage}
              disabled={refreshingUsage}
            >
              <CmsIcon
                name="refresh"
                size={13}
                className={refreshingUsage ? "cms-spin" : undefined}
              />
              {refreshingUsage ? "Syncing" : "Sync"}
            </button>
          </div>
        </div>

        <div className="cms-meter">
          <div className="cms-meter-top">
            <span>
              <strong>{formatBytes(usedBytes)}</strong> of {formatBytes(quotaBytes)}
            </span>
            <span className="cms-meter-pct">{pct.toFixed(1)}%</span>
          </div>
          <div className="cms-meter-bar" role="img" aria-label={`${pct.toFixed(1)}% used`}>
            {Array.from({ length: segCount }).map((_, i) => (
              <span
                key={i}
                className={`cms-meter-seg${i < litSegs ? " on" : ""}${
                  i >= segCount * 0.85 ? " hot" : i >= segCount * 0.65 ? " warm" : ""
                }`}
              />
            ))}
          </div>
          <div className="cms-meter-scale" aria-hidden="true">
            <span>0</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </div>

        <div className="cms-telemetry-metrics">
          <div className="cms-metric-box">
            <span className="cms-metric-lbl">Used</span>
            <strong className="cms-metric-val">{formatBytes(usedBytes)}</strong>
            <small>{usedBytes.toLocaleString()} bytes</small>
          </div>
          <div className="cms-metric-box">
            <span className="cms-metric-lbl">Headroom</span>
            <strong className="cms-metric-val accent">{formatBytes(remainingBytes)}</strong>
            <small>Ready for new uploads</small>
          </div>
          <div className="cms-metric-box">
            <span className="cms-metric-lbl">Assets</span>
            <strong className="cms-metric-val">{usage?.resourcesCount ?? 0}</strong>
            <small>Videos, previews &amp; posters</small>
          </div>
          <div className="cms-metric-box">
            <span className="cms-metric-lbl">Delivered</span>
            <strong className="cms-metric-val">
              {formatBytes(usage?.bandwidthBytes ?? 0)}
            </strong>
            <small>{usage?.transformations ?? 0} transformations</small>
          </div>
        </div>

        <div className="cms-telemetry-foot">
          <span className="cms-synced-at">Synced {usage?.syncedAt ?? "--:--:--"}</span>
          <button
            type="button"
            className="cms-text-link"
            onClick={() => onSelectSection("promotion")}
          >
            Open promotion gallery <CmsIcon name="arrow" size={12} />
          </button>
        </div>
      </div>

      {/* Edit decision list */}
      <div className="cms-panel">
        <div className="cms-panel-head">
          <div className="cms-panel-title">
            <span className="cms-panel-icon">
              <CmsIcon name="database" size={18} />
            </span>
            <div>
              <h2>Edit Decision List</h2>
              <p>Every section of the site, in running order.</p>
            </div>
          </div>
          <span className={`cms-pill ${source === "supabase" ? "emerald" : "amber"}`}>
            ● {source === "supabase" ? "Supabase live" : "Fallback active"}
          </span>
        </div>

        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Scene</th>
                <th>Track</th>
                <th>Rec in</th>
                <th>Source</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {EDL_ROWS.map((row, i) => (
                <tr
                  key={row.key}
                  onClick={() => onSelectSection(row.key)}
                  className="cms-edl-row"
                >
                  <td className="cms-row-num">{String(i + 1).padStart(3, "0")}</td>
                  <td>
                    <span className="cms-edl-scene">
                      <span className="cms-edl-icon">
                        <CmsIcon name={row.icon} size={14} />
                      </span>
                      <span>
                        <strong>{row.title}</strong>
                        <span className="cms-edl-id">{row.identifier}</span>
                      </span>
                    </span>
                  </td>
                  <td>
                    <span className={`cms-track-tag track-${row.track.toLowerCase()}`}>
                      {row.track}
                    </span>
                  </td>
                  <td className="cms-mono-cell">{rowTimecode(i)}</td>
                  <td className="cms-mono-cell">{row.table}</td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      type="button"
                      className="cms-btn ghost sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectSection(row.key);
                      }}
                    >
                      Cut <CmsIcon name="arrow" size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
