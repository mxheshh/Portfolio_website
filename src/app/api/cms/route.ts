import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  getSiteContent,
  mapAboutContentToRow,
  mapAftermoviesFilmsToRows,
  mapAftermoviesHeaderToRow,
  mapContactHeaderToRow,
  mapContactImagesToRows,
  mapGradeHeaderToRow,
  mapGradeImagesToRows,
  mapHeroContentToRow,
  mapNavbarContentToRow,
  mapProcessContentToRow,
  mapPromotionFilmsToRows,
  mapPromotionHeaderToRow,
  mapStatsContentToRow,
  mergeSiteContent,
} from "@/lib/cms";
import { getSupabaseWriteClient, isSupabaseConfigured } from "@/lib/supabase";
import type { SiteContent } from "@/types/cms";

const CMS_ROW_ID = "main";

export async function GET() {
  const result = await getSiteContent();
  return NextResponse.json({
    ...result,
    supabaseConfigured: isSupabaseConfigured(),
    requiresPassword: Boolean(process.env.CMS_ADMIN_PASSWORD),
  });
}

export async function PUT(request: Request) {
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

  const client = getSupabaseWriteClient();
  if (!client) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (or SUPABASE_SERVICE_ROLE_KEY) in your environment.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as
      | { content?: Partial<SiteContent> }
      | Partial<SiteContent>;
    const rawContent =
      "content" in body && body.content
        ? body.content
        : (body as Partial<SiteContent>);
    const merged = mergeSiteContent(rawContent);
    const updatedAt = new Date().toISOString();

    const promotionFilmRows = mapPromotionFilmsToRows(
      merged.promotion.films,
      updatedAt
    );
    const aftermoviesFilmRows = mapAftermoviesFilmsToRows(
      merged.aftermovies.films,
      updatedAt
    );
    const gradeImageRows = mapGradeImagesToRows(merged.grade.images, updatedAt);
    const contactImageRows = mapContactImagesToRows(
      merged.contact.images,
      updatedAt
    );

    const promotionIds = promotionFilmRows.map((r) => r.id);
    const aftermovieIds = aftermoviesFilmRows.map((r) => r.id);
    const gradeImageIds = gradeImageRows.map((r) => r.id);
    const contactImageIds = contactImageRows.map((r) => r.id);

    const [
      { data: existingPromoRows },
      { data: existingAfterRows },
      { data: existingGradeRows },
      { data: existingContactRows },
    ] = await Promise.all([
      client.from("promotion_films").select("id"),
      client.from("aftermovies_films").select("id"),
      client.from("grade_images").select("id"),
      client.from("contact_images").select("id"),
    ]);

    const promoIdsToDelete = (existingPromoRows ?? [])
      .map((r) => r.id as string)
      .filter((id) => !promotionIds.includes(id));

    const afterIdsToDelete = (existingAfterRows ?? [])
      .map((r) => r.id as string)
      .filter((id) => !aftermovieIds.includes(id));

    const gradeIdsToDelete = (existingGradeRows ?? [])
      .map((r) => r.id as string)
      .filter((id) => !gradeImageIds.includes(id));

    const contactIdsToDelete = (existingContactRows ?? [])
      .map((r) => r.id as string)
      .filter((id) => !contactImageIds.includes(id));

    const [
      heroRes,
      navbarRes,
      statsRes,
      promotionRes,
      promoFilmsRes,
      promoDeleteRes,
      aftermoviesRes,
      afterFilmsRes,
      afterDeleteRes,
      gradeRes,
      gradeImagesRes,
      gradeDeleteRes,
      aboutRes,
      processRes,
      contactRes,
      contactImagesRes,
      contactDeleteRes,
      siteRes,
    ] = await Promise.all([
      client.from("hero_content").upsert(
        {
          id: CMS_ROW_ID,
          ...mapHeroContentToRow(merged.hero),
          updated_at: updatedAt,
        },
        { onConflict: "id" }
      ),
      client.from("navbar_content").upsert(
        {
          id: CMS_ROW_ID,
          ...mapNavbarContentToRow(merged.navbar),
          updated_at: updatedAt,
        },
        { onConflict: "id" }
      ),
      client.from("stats_content").upsert(
        {
          id: CMS_ROW_ID,
          ...mapStatsContentToRow(merged.stats),
          updated_at: updatedAt,
        },
        { onConflict: "id" }
      ),
      client.from("promotion_content").upsert(
        {
          id: CMS_ROW_ID,
          ...mapPromotionHeaderToRow(merged.promotion),
          updated_at: updatedAt,
        },
        { onConflict: "id" }
      ),
      promotionFilmRows.length > 0
        ? client
            .from("promotion_films")
            .upsert(promotionFilmRows, { onConflict: "id" })
        : Promise.resolve({ error: null }),
      promoIdsToDelete.length > 0
        ? client.from("promotion_films").delete().in("id", promoIdsToDelete)
        : Promise.resolve({ error: null }),
      client.from("aftermovies_content").upsert(
        {
          id: CMS_ROW_ID,
          ...mapAftermoviesHeaderToRow(merged.aftermovies),
          updated_at: updatedAt,
        },
        { onConflict: "id" }
      ),
      aftermoviesFilmRows.length > 0
        ? client
            .from("aftermovies_films")
            .upsert(aftermoviesFilmRows, { onConflict: "id" })
        : Promise.resolve({ error: null }),
      afterIdsToDelete.length > 0
        ? client.from("aftermovies_films").delete().in("id", afterIdsToDelete)
        : Promise.resolve({ error: null }),
      client.from("grade_content").upsert(
        {
          id: CMS_ROW_ID,
          ...mapGradeHeaderToRow(merged.grade),
          updated_at: updatedAt,
        },
        { onConflict: "id" }
      ),
      gradeImageRows.length > 0
        ? client
            .from("grade_images")
            .upsert(gradeImageRows, { onConflict: "id" })
        : Promise.resolve({ error: null }),
      gradeIdsToDelete.length > 0
        ? client.from("grade_images").delete().in("id", gradeIdsToDelete)
        : Promise.resolve({ error: null }),
      client.from("about_content").upsert(
        {
          id: CMS_ROW_ID,
          ...mapAboutContentToRow(merged.about),
          updated_at: updatedAt,
        },
        { onConflict: "id" }
      ),
      client.from("process_content").upsert(
        {
          id: CMS_ROW_ID,
          ...mapProcessContentToRow(merged.process),
          updated_at: updatedAt,
        },
        { onConflict: "id" }
      ),
      client.from("contact_content").upsert(
        {
          id: CMS_ROW_ID,
          ...mapContactHeaderToRow(merged.contact),
          updated_at: updatedAt,
        },
        { onConflict: "id" }
      ),
      contactImageRows.length > 0
        ? client
            .from("contact_images")
            .upsert(contactImageRows, { onConflict: "id" })
        : Promise.resolve({ error: null }),
      contactIdsToDelete.length > 0
        ? client.from("contact_images").delete().in("id", contactIdsToDelete)
        : Promise.resolve({ error: null }),
      client.from("site_content").upsert(
        {
          id: CMS_ROW_ID,
          content: merged,
          updated_at: updatedAt,
        },
        { onConflict: "id" }
      ),
    ]);

    const error =
      heroRes.error ??
      navbarRes.error ??
      statsRes.error ??
      promotionRes.error ??
      promoFilmsRes.error ??
      promoDeleteRes.error ??
      aftermoviesRes.error ??
      afterFilmsRes.error ??
      afterDeleteRes.error ??
      gradeRes.error ??
      gradeImagesRes.error ??
      gradeDeleteRes.error ??
      aboutRes.error ??
      processRes.error ??
      contactRes.error ??
      contactImagesRes.error ??
      contactDeleteRes.error ??
      siteRes.error;
    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to save content to Supabase." },
        { status: 500 }
      );
    }

    revalidatePath("/");

    return NextResponse.json({
      ok: true,
      content: merged,
      updatedAt,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Invalid request payload.",
      },
      { status: 400 }
    );
  }
}
