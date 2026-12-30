"use client";

import type { CloudinaryUsageData } from "@/app/api/cloudinary/usage/route";
import type { CmsSectionKey, SiteContent } from "@/types/cms";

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

const ARCHITECTURE_ROWS: {
  num: string;
  title: string;
  identifier: string;
  key: CmsSectionKey;
  table: string;
}[] = [
  {
    num: "01",
    title: "Hero Section Studio",
    identifier: "hero-section",
    key: "hero",
    table: "public.hero_content",
  },
  {
    num: "02",
    title: "Navigation Bar & Links",
    identifier: "navbar-section",
    key: "navbar",
    table: "public.navbar_content",
  },
  {
    num: "03",
    title: "Services Marquee",
    identifier: "marquee-strip",
    key: "marquee",
    table: "public.site_content",
  },
  {
    num: "04",
    title: "Stats Counters",
    identifier: "stats-grid",
    key: "stats",
    table: "public.stats_content",
  },
  {
    num: "05",
    title: "Promotion Reels & Cloudinary",
    identifier: "promotion-reels",
    key: "promotion",
    table: "public.promotion_films",
  },
  {
    num: "06",
    title: "After Movies Showcase",
    identifier: "aftermovies-grid",
    key: "aftermovies",
    table: "public.site_content",
  },
  {
    num: "07",
    title: "Colour Grade Slider",
    identifier: "colour-grade",
    key: "grade",
    table: "public.site_content",
  },
  {
    num: "08",
    title: "About & Toolkit",
    identifier: "about-bio",
    key: "about",
    table: "public.site_content",
  },
  {
    num: "09",
    title: "Workflow Process",
    identifier: "process-steps",
    key: "process",
    table: "public.site_content",
  },
  {
    num: "10",
    title: "Contact & Socials",
    identifier: "contact-cta",
    key: "contact",
    table: "public.site_content",
  },
  {
    num: "11",
    title: "Site Footer",
    identifier: "footer-bar",
    key: "footer",
    table: "public.site_content",
  },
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

  return (
    <div className="cms-dash">
      {/* 4 KPI Cards */}
      <div className="cms-kpi-grid">
        <button
          type="button"
          className="cms-kpi-card"
          onClick={() => onSelectSection("promotion")}
        >
          <div className="cms-kpi-top">
            <span>PROMOTION REELS</span>
            <span className="cms-kpi-icon">▶</span>
          </div>
          <div className="cms-kpi-val">{content.promotion.films.length}</div>
          <div className="cms-kpi-link">Manage →</div>
        </button>

        <button
          type="button"
          className="cms-kpi-card"
          onClick={() => onSelectSection("aftermovies")}
        >
          <div className="cms-kpi-top">
            <span>AFTER MOVIES</span>
            <span className="cms-kpi-icon">◈</span>
          </div>
          <div className="cms-kpi-val">{content.aftermovies.films.length}</div>
          <div className="cms-kpi-link">Manage →</div>
        </button>

        <button
          type="button"
          className="cms-kpi-card"
          onClick={() => onSelectSection("stats")}
        >
          <div className="cms-kpi-top">
            <span>STATS METRICS</span>
            <span className="cms-kpi-icon">◎</span>
          </div>
          <div className="cms-kpi-val">{content.stats.items.length}</div>
          <div className="cms-kpi-link">Manage →</div>
        </button>

        <button
          type="button"
          className="cms-kpi-card"
          onClick={() => onSelectSection("hero")}
        >
          <div className="cms-kpi-top">
            <span>LIVE SECTIONS</span>
            <span className="cms-kpi-icon">▤</span>
          </div>
          <div className="cms-kpi-val">{ARCHITECTURE_ROWS.length}</div>
          <div className="cms-kpi-link">Manage →</div>
        </button>
      </div>

      {/* Cloudinary Storage & Asset Telemetry */}
      <div className="cms-panel">
        <div className="cms-telemetry-head">
          <div className="cms-telemetry-title">
            <div className="cms-cloud-icon">☁</div>
            <div>
              <div className="cms-telemetry-row">
                <h2>Cloudinary Storage &amp; Asset Telemetry</h2>
                <span
                  className={`cms-pill ${
                    usage?.connected ? "emerald" : "amber"
                  }`}
                >
                  ● {usage?.connected ? "LIVE CDN CONNECTED" : "CDN STANDBY"}
                </span>
                <span className="cms-pill slate">
                  PLAN: {usage?.plan ?? "FREE"}
                </span>
              </div>
              <p>
                Real-time consumption telemetry for promotion reels, previews,
                and poster assets hosted on Cloudinary.
              </p>
            </div>
          </div>

          <div className="cms-telemetry-actions">
            <span className="cms-synced-at">
              Synced: {usage?.syncedAt ?? "--:--:--"}
            </span>
            <button
              type="button"
              className="cms-btn"
              onClick={onRefreshUsage}
              disabled={refreshingUsage}
            >
              {refreshingUsage ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>
        </div>

        <div className="cms-progress-block">
          <div className="cms-progress-top">
            <span>
              STORAGE ALLOCATION USED{" "}
              <strong className="cms-pill emerald">
                {pct.toFixed(1)}% Consumed
              </strong>
            </span>
            <span>
              <strong>{formatBytes(usedBytes)}</strong> of{" "}
              {formatBytes(quotaBytes)}
            </span>
          </div>
          <div className="cms-progress-track">
            <div
              className="cms-progress-fill"
              style={{ width: `${Math.max(pct, 1.2)}%` }}
            />
          </div>
          <div className="cms-progress-sub">
            <span>Status: Optimal · Healthy Capacity</span>
            <span>
              Remaining:{" "}
              <strong style={{ color: "#f5b942" }}>
                {formatBytes(remainingBytes)}
              </strong>
            </span>
          </div>
        </div>

        <div className="cms-telemetry-metrics">
          <div className="cms-metric-box">
            <span className="cms-metric-lbl">USED STORAGE</span>
            <strong className="cms-metric-val">{formatBytes(usedBytes)}</strong>
            <small>{usedBytes.toLocaleString()} bytes</small>
          </div>
          <div className="cms-metric-box">
            <span className="cms-metric-lbl">REMAINING CAPACITY</span>
            <strong className="cms-metric-val" style={{ color: "#f5b942" }}>
              {formatBytes(remainingBytes)}
            </strong>
            <small>Ready for new uploads</small>
          </div>
          <div className="cms-metric-box">
            <span className="cms-metric-lbl">ACCOUNT QUOTA</span>
            <strong className="cms-metric-val">25 GB</strong>
            <small>25 Plan Credits Pool</small>
          </div>
          <div className="cms-metric-box">
            <span className="cms-metric-lbl">UPLOADED ASSETS</span>
            <strong className="cms-metric-val">
              {usage?.resourcesCount ?? 0}
            </strong>
            <small>Videos, previews &amp; posters</small>
          </div>
        </div>

        <div className="cms-telemetry-foot">
          <span>
            Bandwidth Delivered:{" "}
            <strong>{formatBytes(usage?.bandwidthBytes ?? 0)}</strong> ·
            Transformations: <strong>{usage?.transformations ?? 0}</strong>
          </span>
          <button
            type="button"
            className="cms-text-link"
            onClick={() => onSelectSection("promotion")}
          >
            Promotion Media Gallery →
          </button>
        </div>
      </div>

      {/* Website Content Architecture Table */}
      <div className="cms-panel">
        <div className="cms-arch-head">
          <div>
            <h2>Website Content Architecture &amp; Sections</h2>
            <p>
              Dynamic portfolio sections backed by Supabase tables and fallback
              defaults.
            </p>
          </div>
          <span className="cms-pill emerald">
            ● {source === "supabase" ? "Supabase DB Live" : "Fallback Active"}
          </span>
        </div>

        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>SECTION COMPONENT</th>
                <th>COMPONENT IDENTIFIER</th>
                <th>STORAGE TABLE</th>
                <th>STATUS</th>
                <th style={{ textAlign: "right" }}>DIRECTIVE</th>
              </tr>
            </thead>
            <tbody>
              {ARCHITECTURE_ROWS.map((row) => (
                <tr key={row.key}>
                  <td>
                    <span className="cms-row-num">{row.num}</span>
                    <strong>{row.title}</strong>
                  </td>
                  <td className="cms-mono-cell">{row.identifier}</td>
                  <td className="cms-mono-cell">{row.table}</td>
                  <td>
                    <span className="cms-pill emerald">● Live Dynamic DB</span>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      type="button"
                      className="cms-btn"
                      style={{ padding: "6px 12px", fontSize: "12px" }}
                      onClick={() => onSelectSection(row.key)}
                    >
                      Configure →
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

