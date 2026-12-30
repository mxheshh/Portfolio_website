import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getSupabaseWriteClient } from "@/lib/supabase";

export function extractCloudinaryPublicId(url: string): {
  resourceType: "video" | "image";
  publicId: string;
} | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "res.cloudinary.com") return null;

    const match = parsed.pathname.match(
      /^\/[^/]+\/(video|image)\/upload\/(?:v\d+\/)?(.+)$/
    );
    if (!match) return null;

    const resourceType = match[1] as "video" | "image";
    let rest = match[2];

    // Strip transformation segments (e.g. so_1,f_jpg,q_auto/v123/...)
    const versionSplit = rest.split(/\/v\d+\//);
    if (versionSplit.length > 1) {
      rest = versionSplit[versionSplit.length - 1];
    } else if (rest.includes(",")) {
      const parts = rest.split("/");
      if (parts[0].includes(",")) {
        rest = parts.slice(1).join("/");
      }
    }

    const publicId = rest.replace(/\.[^/.]+$/, "");
    return publicId ? { resourceType, publicId } : null;
  } catch {
    return null;
  }
}

async function destroyCloudinaryAsset(
  cloudName: string,
  apiKey: string,
  apiSecret: string,
  resourceType: "video" | "image",
  publicId: string
) {
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(paramsToSign)
    .digest("hex");

  const formData = new FormData();
  formData.append("public_id", publicId);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/destroy`,
    { method: "POST", body: formData }
  );

  return res.json();
}

export async function POST(request: Request) {
  const adminPassword = process.env.CMS_ADMIN_PASSWORD;
  if (adminPassword) {
    const headerPassword = request.headers.get("x-cms-password") ?? "";
    if (headerPassword !== adminPassword) {
      return NextResponse.json(
        { error: "Invalid admin password." },
        { status: 401 }
      );
    }
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  try {
    const body = (await request.json()) as {
      filmId?: string;
      table?:
        | "promotion_films"
        | "aftermovies_films"
        | "grade_images"
        | "contact_images";
      urls?: string[];
    };

    const cloudinaryResults: unknown[] = [];

    if (cloudName && apiKey && apiSecret && Array.isArray(body.urls)) {
      const seen = new Set<string>();
      for (const url of body.urls) {
        if (!url) continue;
        const parsed = extractCloudinaryPublicId(url);
        if (!parsed) continue;
        const key = `${parsed.resourceType}:${parsed.publicId}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const result = await destroyCloudinaryAsset(
          cloudName,
          apiKey,
          apiSecret,
          parsed.resourceType,
          parsed.publicId
        );
        cloudinaryResults.push({ key, result });
      }
    }

    if (body.filmId) {
      const targetTable =
        body.table === "aftermovies_films"
          ? "aftermovies_films"
          : body.table === "grade_images"
            ? "grade_images"
            : body.table === "contact_images"
              ? "contact_images"
              : "promotion_films";
      const client = getSupabaseWriteClient();
      if (client) {
        const { error } = await client
          .from(targetTable)
          .delete()
          .eq("id", body.filmId);
        if (error) {
          return NextResponse.json(
            { error: error.message || "Failed to delete film from Supabase." },
            { status: 500 }
          );
        }
      }
      revalidatePath("/");
    }

    return NextResponse.json({
      ok: true,
      cloudinaryResults,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to delete asset.",
      },
      { status: 400 }
    );
  }
}

