import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnv();

const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
const supabaseUrl =
  process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ??
  process.env.SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

if (!cloudName || !apiKey || !apiSecret) {
  console.error("Missing Cloudinary credentials in .env");
  process.exit(1);
}
if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

const PROMOTION_ITEMS = [
  { id: "tvs", title: "KartX × TVS", meta: "Motorsport" },
  { id: "style-union", title: "Style Union", meta: "Final cut" },
  { id: "vivo", title: "vivo", meta: "Mobile tech" },
  { id: "caffeine", title: "Caffeine Addict", meta: "Café" },
  { id: "style-union-draft", title: "Style Union", meta: "Final draft" },
];

async function uploadToCloudinary(filePath, resourceType, folder, publicId) {
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = `folder=${folder}&overwrite=true&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(paramsToSign)
    .digest("hex");

  const buffer = fs.readFileSync(filePath);
  const blob = new Blob([buffer]);
  const formData = new FormData();
  formData.append("file", blob, path.basename(filePath));
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("signature", signature);
  formData.append("folder", folder);
  formData.append("public_id", publicId);
  formData.append("overwrite", "true");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
    { method: "POST", body: formData }
  );

  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      `Cloudinary upload failed for ${filePath}: ${JSON.stringify(data)}`
    );
  }
  return data.secure_url;
}

async function main() {
  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
  });

  const updatedFilms = [];
  const updatedAt = new Date().toISOString();

  for (let i = 0; i < PROMOTION_ITEMS.length; i++) {
    const item = PROMOTION_ITEMS[i];
    const filmPath = path.join(process.cwd(), "public", "films", `${item.id}.mp4`);
    const previewPath = path.join(
      process.cwd(),
      "public",
      "previews",
      `${item.id}.mp4`
    );
    const posterPath = path.join(
      process.cwd(),
      "public",
      "posters",
      `${item.id}.jpg`
    );

    console.log(`Uploading [${i + 1}/${PROMOTION_ITEMS.length}] ${item.title} (${item.id})...`);

    const [videoUrl, previewUrl, posterUrl] = await Promise.all([
      uploadToCloudinary(
        filmPath,
        "video",
        "portfolio/promotions/films",
        item.id
      ),
      uploadToCloudinary(
        previewPath,
        "video",
        "portfolio/promotions/previews",
        item.id
      ),
      uploadToCloudinary(
        posterPath,
        "image",
        "portfolio/promotions/posters",
        item.id
      ),
    ]);

    console.log(`  videoUrl:   ${videoUrl}`);
    console.log(`  previewUrl: ${previewUrl}`);
    console.log(`  posterUrl:  ${posterUrl}`);

    updatedFilms.push({
      id: item.id,
      title: item.title,
      meta: item.meta,
      videoUrl,
      previewUrl,
      posterUrl,
      sortOrder: i,
    });
  }

  // Upsert into public.promotion_content & public.promotion_films
  const { error: headerErr } = await supabase.from("promotion_content").upsert(
    {
      id: "main",
      eyebrow: "01 / 02",
      heading: "Promotion",
      description: "Vertical reels for fashion, food and tech brands.",
      updated_at: updatedAt,
    },
    { onConflict: "id" }
  );
  if (headerErr) throw headerErr;

  const { error: filmsErr } = await supabase.from("promotion_films").upsert(
    updatedFilms.map((f) => ({
      id: f.id,
      title: f.title,
      meta: f.meta,
      video_url: f.videoUrl,
      preview_url: f.previewUrl,
      poster_url: f.posterUrl,
      sort_order: f.sortOrder,
      updated_at: updatedAt,
    })),
    { onConflict: "id" }
  );
  if (filmsErr) throw filmsErr;

  console.log("Synced all 5 promotion items with Cloudinary URLs into Supabase!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

