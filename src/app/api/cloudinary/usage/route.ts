import { NextResponse } from "next/server";

export interface CloudinaryUsageData {
  connected: boolean;
  plan: string;
  usedBytes: number;
  quotaBytes: number;
  percentUsed: number;
  resourcesCount: number;
  bandwidthBytes: number;
  transformations: number;
  syncedAt: string;
  error?: string;
}

const DEFAULT_QUOTA_BYTES = 25 * 1024 * 1024 * 1024; // 25 GB free plan pool

export async function GET() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  const syncedAt = new Date().toLocaleTimeString("en-GB", {
    hour12: false,
  });

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json<CloudinaryUsageData>({
      connected: false,
      plan: "FREE",
      usedBytes: 0,
      quotaBytes: DEFAULT_QUOTA_BYTES,
      percentUsed: 0,
      resourcesCount: 0,
      bandwidthBytes: 0,
      transformations: 0,
      syncedAt,
      error: "Cloudinary credentials not configured.",
    });
  }

  try {
    const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString("base64");
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/usage`,
      {
        headers: { Authorization: `Basic ${auth}` },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return NextResponse.json<CloudinaryUsageData>({
        connected: false,
        plan: "FREE",
        usedBytes: 0,
        quotaBytes: DEFAULT_QUOTA_BYTES,
        percentUsed: 0,
        resourcesCount: 0,
        bandwidthBytes: 0,
        transformations: 0,
        syncedAt,
        error: `Cloudinary usage API returned ${res.status}`,
      });
    }

    const data = (await res.json()) as {
      plan?: string;
      storage?: { usage?: number; credits_usage?: number };
      bandwidth?: { usage?: number };
      transformations?: { usage?: number };
      resources?: number;
      derived_resources?: number;
    };

    const usedBytes = data.storage?.usage ?? 0;
    const quotaBytes = DEFAULT_QUOTA_BYTES;
    const percentUsed =
      quotaBytes > 0 ? Math.min(100, (usedBytes / quotaBytes) * 100) : 0;

    return NextResponse.json<CloudinaryUsageData>({
      connected: true,
      plan: (data.plan ?? "FREE").toUpperCase(),
      usedBytes,
      quotaBytes,
      percentUsed,
      resourcesCount:
        (data.resources ?? 0) + (data.derived_resources ?? 0),
      bandwidthBytes: data.bandwidth?.usage ?? 0,
      transformations: data.transformations?.usage ?? 0,
      syncedAt,
    });
  } catch (err) {
    return NextResponse.json<CloudinaryUsageData>({
      connected: false,
      plan: "FREE",
      usedBytes: 0,
      quotaBytes: DEFAULT_QUOTA_BYTES,
      percentUsed: 0,
      resourcesCount: 0,
      bandwidthBytes: 0,
      transformations: 0,
      syncedAt,
      error: err instanceof Error ? err.message : "Failed to fetch usage.",
    });
  }
}

