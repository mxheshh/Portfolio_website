import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type {
  AboutContent,
  ContactContent,
  Film,
  FilmsSectionContent,
  GradeContent,
  GradeImageItem,
  HeroContent,
  NavbarContent,
  NavLinkItem,
  ProcessContent,
  ProcessStepData,
  SiteContent,
  StatItemData,
  StatsContent,
} from "@/types/cms";
import { getSupabaseReadClient } from "./supabase";

const CMS_ROW_ID = "main";
const SUPABASE_TIMEOUT_MS = 2500;

export const HERO_FALLBACK_CONTENT: HeroContent = DEFAULT_SITE_CONTENT.hero;
export const NAVBAR_FALLBACK_CONTENT: NavbarContent =
  DEFAULT_SITE_CONTENT.navbar;
export const STATS_FALLBACK_CONTENT: StatsContent = DEFAULT_SITE_CONTENT.stats;
export const PROMOTION_FALLBACK_CONTENT: FilmsSectionContent =
  DEFAULT_SITE_CONTENT.promotion;
export const AFTERMOVIES_FALLBACK_CONTENT: FilmsSectionContent =
  DEFAULT_SITE_CONTENT.aftermovies;
export const GRADE_FALLBACK_CONTENT: GradeContent = DEFAULT_SITE_CONTENT.grade;
export const ABOUT_FALLBACK_CONTENT: AboutContent = DEFAULT_SITE_CONTENT.about;
export const PROCESS_FALLBACK_CONTENT: ProcessContent =
  DEFAULT_SITE_CONTENT.process;
export const CONTACT_FALLBACK_CONTENT: ContactContent =
  DEFAULT_SITE_CONTENT.contact;

function withTimeout<T>(promise: PromiseLike<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Supabase timeout")), ms);
    Promise.resolve(promise).then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

interface HeroRow {
  credit: string;
  title_prefix: string;
  title_line2: string;
  title_highlight: string;
  description: string;
  primary_cta_label: string;
  secondary_cta_label: string;
  rec_label: string;
  camera_info: string;
  background_url?: string;
  updated_at?: string;
}

export function mapHeroRowToContent(row: Partial<HeroRow>): HeroContent {
  return {
    credit: row.credit ?? DEFAULT_SITE_CONTENT.hero.credit,
    titlePrefix: row.title_prefix ?? DEFAULT_SITE_CONTENT.hero.titlePrefix,
    titleLine2: row.title_line2 ?? DEFAULT_SITE_CONTENT.hero.titleLine2,
    titleHighlight:
      row.title_highlight ?? DEFAULT_SITE_CONTENT.hero.titleHighlight,
    description: row.description ?? DEFAULT_SITE_CONTENT.hero.description,
    primaryCtaLabel:
      row.primary_cta_label ?? DEFAULT_SITE_CONTENT.hero.primaryCtaLabel,
    secondaryCtaLabel:
      row.secondary_cta_label ?? DEFAULT_SITE_CONTENT.hero.secondaryCtaLabel,
    recLabel: row.rec_label ?? DEFAULT_SITE_CONTENT.hero.recLabel,
    cameraInfo: row.camera_info ?? DEFAULT_SITE_CONTENT.hero.cameraInfo,
    backgroundUrl:
      row.background_url || DEFAULT_SITE_CONTENT.hero.backgroundUrl,
  };
}

export function mapHeroContentToRow(hero: HeroContent): HeroRow {
  return {
    credit: hero.credit,
    title_prefix: hero.titlePrefix,
    title_line2: hero.titleLine2,
    title_highlight: hero.titleHighlight,
    description: hero.description,
    primary_cta_label: hero.primaryCtaLabel,
    secondary_cta_label: hero.secondaryCtaLabel,
    rec_label: hero.recLabel,
    camera_info: hero.cameraInfo,
    background_url: hero.backgroundUrl || "/setup.jpg",
  };
}

interface NavbarRow {
  brand_prefix: string;
  brand_suffix: string;
  hire_label: string;
  whatsapp_url: string;
  links: NavLinkItem[];
  updated_at?: string;
}

export function mapNavbarRowToContent(row: Partial<NavbarRow>): NavbarContent {
  return {
    brandPrefix: row.brand_prefix ?? DEFAULT_SITE_CONTENT.navbar.brandPrefix,
    brandSuffix: row.brand_suffix ?? DEFAULT_SITE_CONTENT.navbar.brandSuffix,
    hireLabel: row.hire_label ?? DEFAULT_SITE_CONTENT.navbar.hireLabel,
    whatsappUrl: row.whatsapp_url ?? DEFAULT_SITE_CONTENT.navbar.whatsappUrl,
    links: Array.isArray(row.links)
      ? row.links
      : DEFAULT_SITE_CONTENT.navbar.links,
  };
}

export function mapNavbarContentToRow(navbar: NavbarContent): NavbarRow {
  return {
    brand_prefix: navbar.brandPrefix,
    brand_suffix: navbar.brandSuffix,
    hire_label: navbar.hireLabel,
    whatsapp_url: navbar.whatsappUrl,
    links: navbar.links,
  };
}

interface StatsRow {
  items: StatItemData[];
  updated_at?: string;
}

export function mapStatsRowToContent(row: Partial<StatsRow>): StatsContent {
  return {
    items: Array.isArray(row.items)
      ? row.items
      : DEFAULT_SITE_CONTENT.stats.items,
  };
}

export function mapStatsContentToRow(stats: StatsContent): StatsRow {
  return {
    items: stats.items,
  };
}

interface PromotionRow {
  eyebrow: string;
  heading: string;
  description: string;
  updated_at?: string;
}

interface PromotionFilmRow {
  id: string;
  title: string;
  meta: string;
  video_url: string;
  preview_url?: string | null;
  poster_url?: string | null;
  sort_order: number;
  updated_at?: string;
}

export function mapPromotionRowsToContent(
  headerRow: Partial<PromotionRow> | null | undefined,
  filmRows: PromotionFilmRow[] | null | undefined
): FilmsSectionContent {
  const films: Film[] =
    Array.isArray(filmRows) && filmRows.length > 0
      ? filmRows.map((row) => ({
          id: row.id,
          title: row.title,
          meta: row.meta,
          videoUrl: row.video_url || `/films/${row.id}.mp4`,
          previewUrl: row.preview_url || `/previews/${row.id}.mp4`,
          posterUrl: row.poster_url || `/posters/${row.id}.jpg`,
        }))
      : DEFAULT_SITE_CONTENT.promotion.films;

  return {
    eyebrow: headerRow?.eyebrow ?? DEFAULT_SITE_CONTENT.promotion.eyebrow,
    heading: headerRow?.heading ?? DEFAULT_SITE_CONTENT.promotion.heading,
    description:
      headerRow?.description ?? DEFAULT_SITE_CONTENT.promotion.description,
    films,
  };
}

export function mapPromotionHeaderToRow(
  promotion: FilmsSectionContent
): PromotionRow {
  return {
    eyebrow: promotion.eyebrow,
    heading: promotion.heading,
    description: promotion.description,
  };
}

export function mapPromotionFilmsToRows(
  films: Film[],
  updatedAt: string
): PromotionFilmRow[] {
  return films.map((film, idx) => ({
    id: film.id,
    title: film.title,
    meta: film.meta,
    video_url: film.videoUrl || `/films/${film.id}.mp4`,
    preview_url: film.previewUrl || null,
    poster_url: film.posterUrl || null,
    sort_order: idx,
    updated_at: updatedAt,
  }));
}

interface AftermovieFilmRow {
  id: string;
  title: string;
  meta: string;
  video_url: string;
  preview_url?: string | null;
  poster_url?: string | null;
  grid_row: number;
  sort_order: number;
  updated_at?: string;
}

export function mapAftermoviesRowsToContent(
  headerRow: Partial<PromotionRow> | null | undefined,
  filmRows: AftermovieFilmRow[] | null | undefined
): FilmsSectionContent {
  const films: Film[] =
    Array.isArray(filmRows) && filmRows.length > 0
      ? filmRows.map((row) => ({
          id: row.id,
          title: row.title,
          meta: row.meta,
          videoUrl: row.video_url || `/films/${row.id}.mp4`,
          previewUrl: row.preview_url || `/previews/${row.id}.mp4`,
          posterUrl: row.poster_url || `/posters/${row.id}.jpg`,
          gridRow: row.grid_row ?? 2,
        }))
      : DEFAULT_SITE_CONTENT.aftermovies.films;

  return {
    eyebrow: headerRow?.eyebrow ?? DEFAULT_SITE_CONTENT.aftermovies.eyebrow,
    heading: headerRow?.heading ?? DEFAULT_SITE_CONTENT.aftermovies.heading,
    description:
      headerRow?.description ?? DEFAULT_SITE_CONTENT.aftermovies.description,
    films,
  };
}

export function mapAftermoviesHeaderToRow(
  aftermovies: FilmsSectionContent
): PromotionRow {
  return {
    eyebrow: aftermovies.eyebrow,
    heading: aftermovies.heading,
    description: aftermovies.description,
  };
}

export function mapAftermoviesFilmsToRows(
  films: Film[],
  updatedAt: string
): AftermovieFilmRow[] {
  const gridCounters = new Map<number, number>();
  return films.map((film) => {
    const gridRow = film.gridRow ?? 2;
    const orderInGrid = gridCounters.get(gridRow) ?? 0;
    gridCounters.set(gridRow, orderInGrid + 1);
    return {
      id: film.id,
      title: film.title,
      meta: film.meta,
      video_url: film.videoUrl || `/films/${film.id}.mp4`,
      preview_url: film.previewUrl || null,
      poster_url: film.posterUrl || null,
      grid_row: gridRow,
      sort_order: orderInGrid,
      updated_at: updatedAt,
    };
  });
}

interface GradeRow {
  eyebrow: string;
  heading_prefix: string;
  heading_highlight: string;
  muted_label: string;
  final_label: string;
  note: string;
  active_image_id: string;
  updated_at?: string;
}

interface GradeImageRow {
  id: string;
  title: string;
  image_url: string;
  sort_order: number;
  updated_at?: string;
}

export function mapGradeRowsToContent(
  headerRow: Partial<GradeRow> | null | undefined,
  imageRows: GradeImageRow[] | null | undefined
): GradeContent {
  const images: GradeImageItem[] =
    Array.isArray(imageRows) && imageRows.length > 0
      ? imageRows.slice(0, 6).map((row) => ({
          id: row.id,
          title: row.title,
          imageUrl: row.image_url || "/posters/umang.jpg",
        }))
      : DEFAULT_SITE_CONTENT.grade.images;

  const activeId =
    headerRow?.active_image_id &&
    images.some((img) => img.id === headerRow.active_image_id)
      ? headerRow.active_image_id
      : images[0]?.id ?? DEFAULT_SITE_CONTENT.grade.activeImageId;

  return {
    eyebrow: headerRow?.eyebrow ?? DEFAULT_SITE_CONTENT.grade.eyebrow,
    headingPrefix:
      headerRow?.heading_prefix ?? DEFAULT_SITE_CONTENT.grade.headingPrefix,
    headingHighlight:
      headerRow?.heading_highlight ??
      DEFAULT_SITE_CONTENT.grade.headingHighlight,
    mutedLabel: headerRow?.muted_label ?? DEFAULT_SITE_CONTENT.grade.mutedLabel,
    finalLabel: headerRow?.final_label ?? DEFAULT_SITE_CONTENT.grade.finalLabel,
    note: headerRow?.note ?? DEFAULT_SITE_CONTENT.grade.note,
    activeImageId: activeId,
    images,
  };
}

export function mapGradeHeaderToRow(grade: GradeContent): GradeRow {
  return {
    eyebrow: grade.eyebrow,
    heading_prefix: grade.headingPrefix,
    heading_highlight: grade.headingHighlight,
    muted_label: grade.mutedLabel,
    final_label: grade.finalLabel,
    note: grade.note,
    active_image_id: grade.activeImageId || grade.images[0]?.id || "umang",
  };
}

export function mapGradeImagesToRows(
  images: GradeImageItem[],
  updatedAt: string
): GradeImageRow[] {
  return images.slice(0, 6).map((img, idx) => ({
    id: img.id,
    title: img.title,
    image_url: img.imageUrl || "/posters/umang.jpg",
    sort_order: idx,
    updated_at: updatedAt,
  }));
}

interface AboutRow {
  eyebrow: string;
  heading_prefix: string;
  heading_highlight: string;
  paragraph1: string;
  paragraph2: string;
  photo_url: string;
  tools: string[];
  updated_at?: string;
}

export function mapAboutRowToContent(row: Partial<AboutRow>): AboutContent {
  return {
    eyebrow: row.eyebrow ?? DEFAULT_SITE_CONTENT.about.eyebrow,
    headingPrefix:
      row.heading_prefix ?? DEFAULT_SITE_CONTENT.about.headingPrefix,
    headingHighlight:
      row.heading_highlight ?? DEFAULT_SITE_CONTENT.about.headingHighlight,
    paragraph1: row.paragraph1 ?? DEFAULT_SITE_CONTENT.about.paragraph1,
    paragraph2: row.paragraph2 ?? DEFAULT_SITE_CONTENT.about.paragraph2,
    photoUrl: row.photo_url || DEFAULT_SITE_CONTENT.about.photoUrl,
    tools: Array.isArray(row.tools)
      ? row.tools
      : DEFAULT_SITE_CONTENT.about.tools,
  };
}

export function mapAboutContentToRow(about: AboutContent): AboutRow {
  return {
    eyebrow: about.eyebrow,
    heading_prefix: about.headingPrefix,
    heading_highlight: about.headingHighlight,
    paragraph1: about.paragraph1,
    paragraph2: about.paragraph2,
    photo_url: about.photoUrl || "/my-photo.jpg",
    tools: about.tools,
  };
}

interface ProcessRow {
  eyebrow: string;
  heading: string;
  steps: ProcessStepData[];
  updated_at?: string;
}

export function mapProcessRowToContent(
  row: Partial<ProcessRow>
): ProcessContent {
  return {
    eyebrow: row.eyebrow ?? DEFAULT_SITE_CONTENT.process.eyebrow,
    heading: row.heading ?? DEFAULT_SITE_CONTENT.process.heading,
    steps: Array.isArray(row.steps)
      ? row.steps
      : DEFAULT_SITE_CONTENT.process.steps,
  };
}

export function mapProcessContentToRow(process: ProcessContent): ProcessRow {
  return {
    eyebrow: process.eyebrow,
    heading: process.heading,
    steps: process.steps,
  };
}

interface ContactRow {
  eyebrow: string;
  heading_line1: string;
  heading_line2_prefix: string;
  heading_highlight: string;
  email: string;
  instagram_label: string;
  instagram_url: string;
  whatsapp_label: string;
  whatsapp_url: string;
  active_image_id: string;
  updated_at?: string;
}

export function mapContactRowsToContent(
  headerRow: Partial<ContactRow> | null | undefined,
  imageRows: GradeImageRow[] | null | undefined
): ContactContent {
  const images: GradeImageItem[] =
    Array.isArray(imageRows) && imageRows.length > 0
      ? imageRows.slice(0, 6).map((row) => ({
          id: row.id,
          title: row.title,
          imageUrl: row.image_url || "/posters/stage-lights.jpg",
        }))
      : DEFAULT_SITE_CONTENT.contact.images;

  const activeId =
    headerRow?.active_image_id &&
    images.some((img) => img.id === headerRow.active_image_id)
      ? headerRow.active_image_id
      : images[0]?.id ?? DEFAULT_SITE_CONTENT.contact.activeImageId;

  return {
    eyebrow: headerRow?.eyebrow ?? DEFAULT_SITE_CONTENT.contact.eyebrow,
    headingLine1:
      headerRow?.heading_line1 ?? DEFAULT_SITE_CONTENT.contact.headingLine1,
    headingLine2Prefix:
      headerRow?.heading_line2_prefix ??
      DEFAULT_SITE_CONTENT.contact.headingLine2Prefix,
    headingHighlight:
      headerRow?.heading_highlight ??
      DEFAULT_SITE_CONTENT.contact.headingHighlight,
    email: headerRow?.email ?? DEFAULT_SITE_CONTENT.contact.email,
    instagramLabel:
      headerRow?.instagram_label ?? DEFAULT_SITE_CONTENT.contact.instagramLabel,
    instagramUrl:
      headerRow?.instagram_url ?? DEFAULT_SITE_CONTENT.contact.instagramUrl,
    whatsappLabel:
      headerRow?.whatsapp_label ?? DEFAULT_SITE_CONTENT.contact.whatsappLabel,
    whatsappUrl:
      headerRow?.whatsapp_url ?? DEFAULT_SITE_CONTENT.contact.whatsappUrl,
    activeImageId: activeId,
    images,
  };
}

export function mapContactHeaderToRow(contact: ContactContent): ContactRow {
  return {
    eyebrow: contact.eyebrow,
    heading_line1: contact.headingLine1,
    heading_line2_prefix: contact.headingLine2Prefix,
    heading_highlight: contact.headingHighlight,
    email: contact.email,
    instagram_label: contact.instagramLabel,
    instagram_url: contact.instagramUrl,
    whatsapp_label: contact.whatsappLabel,
    whatsapp_url: contact.whatsappUrl,
    active_image_id:
      contact.activeImageId || contact.images[0]?.id || "stage-lights",
  };
}

export function mapContactImagesToRows(
  images: GradeImageItem[],
  updatedAt: string
): GradeImageRow[] {
  return images.slice(0, 6).map((img, idx) => ({
    id: img.id,
    title: img.title,
    image_url: img.imageUrl || "/posters/stage-lights.jpg",
    sort_order: idx,
    updated_at: updatedAt,
  }));
}

export function mergeSiteContent(
  raw: Partial<SiteContent> | null | undefined
): SiteContent {
  if (!raw) return DEFAULT_SITE_CONTENT;
  return {
    hero: { ...DEFAULT_SITE_CONTENT.hero, ...raw.hero },
    navbar: {
      ...DEFAULT_SITE_CONTENT.navbar,
      ...raw.navbar,
      links: Array.isArray(raw.navbar?.links)
        ? raw.navbar.links
        : DEFAULT_SITE_CONTENT.navbar.links,
    },
    marquee: {
      services: Array.isArray(raw.marquee?.services)
        ? raw.marquee.services
        : DEFAULT_SITE_CONTENT.marquee.services,
    },
    stats: {
      items: Array.isArray(raw.stats?.items)
        ? raw.stats.items
        : DEFAULT_SITE_CONTENT.stats.items,
    },
    promotion: {
      ...DEFAULT_SITE_CONTENT.promotion,
      ...raw.promotion,
      films: Array.isArray(raw.promotion?.films)
        ? raw.promotion.films
        : DEFAULT_SITE_CONTENT.promotion.films,
    },
    aftermovies: {
      ...DEFAULT_SITE_CONTENT.aftermovies,
      ...raw.aftermovies,
      films: Array.isArray(raw.aftermovies?.films)
        ? raw.aftermovies.films
        : DEFAULT_SITE_CONTENT.aftermovies.films,
    },
    grade: {
      ...DEFAULT_SITE_CONTENT.grade,
      ...raw.grade,
      images: Array.isArray(raw.grade?.images)
        ? raw.grade.images.slice(0, 6)
        : DEFAULT_SITE_CONTENT.grade.images,
    },
    about: {
      ...DEFAULT_SITE_CONTENT.about,
      ...raw.about,
      tools: Array.isArray(raw.about?.tools)
        ? raw.about.tools
        : DEFAULT_SITE_CONTENT.about.tools,
    },
    process: {
      ...DEFAULT_SITE_CONTENT.process,
      ...raw.process,
      steps: Array.isArray(raw.process?.steps)
        ? raw.process.steps
        : DEFAULT_SITE_CONTENT.process.steps,
    },
    contact: {
      ...DEFAULT_SITE_CONTENT.contact,
      ...raw.contact,
      images: Array.isArray(raw.contact?.images)
        ? raw.contact.images.slice(0, 6)
        : DEFAULT_SITE_CONTENT.contact.images,
    },
    footer: { ...DEFAULT_SITE_CONTENT.footer, ...raw.footer },
  };
}

export interface CmsFetchResult {
  content: SiteContent;
  source: "supabase" | "default";
  updatedAt: string | null;
}

export async function getSiteContent(): Promise<CmsFetchResult> {
  const client = getSupabaseReadClient();
  if (!client) {
    return { content: DEFAULT_SITE_CONTENT, source: "default", updatedAt: null };
  }

  try {
    const [
      heroRes,
      navbarRes,
      statsRes,
      promotionRes,
      promotionFilmsRes,
      aftermoviesRes,
      aftermoviesFilmsRes,
      gradeRes,
      gradeImagesRes,
      aboutRes,
      processRes,
      contactRes,
      contactImagesRes,
      siteRes,
    ] = await withTimeout(
      Promise.all([
        client
          .from("hero_content")
          .select("*")
          .eq("id", CMS_ROW_ID)
          .maybeSingle(),
        client
          .from("navbar_content")
          .select("*")
          .eq("id", CMS_ROW_ID)
          .maybeSingle(),
        client
          .from("stats_content")
          .select("*")
          .eq("id", CMS_ROW_ID)
          .maybeSingle(),
        client
          .from("promotion_content")
          .select("*")
          .eq("id", CMS_ROW_ID)
          .maybeSingle(),
        client
          .from("promotion_films")
          .select("*")
          .order("sort_order", { ascending: true }),
        client
          .from("aftermovies_content")
          .select("*")
          .eq("id", CMS_ROW_ID)
          .maybeSingle(),
        client
          .from("aftermovies_films")
          .select("*")
          .order("grid_row", { ascending: true })
          .order("sort_order", { ascending: true }),
        client
          .from("grade_content")
          .select("*")
          .eq("id", CMS_ROW_ID)
          .maybeSingle(),
        client
          .from("grade_images")
          .select("*")
          .order("sort_order", { ascending: true }),
        client
          .from("about_content")
          .select("*")
          .eq("id", CMS_ROW_ID)
          .maybeSingle(),
        client
          .from("process_content")
          .select("*")
          .eq("id", CMS_ROW_ID)
          .maybeSingle(),
        client
          .from("contact_content")
          .select("*")
          .eq("id", CMS_ROW_ID)
          .maybeSingle(),
        client
          .from("contact_images")
          .select("*")
          .order("sort_order", { ascending: true }),
        client
          .from("site_content")
          .select("content, updated_at")
          .eq("id", CMS_ROW_ID)
          .maybeSingle(),
      ]),
      SUPABASE_TIMEOUT_MS
    );

    const hasHero = !heroRes.error && Boolean(heroRes.data);
    const hasNavbar = !navbarRes.error && Boolean(navbarRes.data);
    const hasStats = !statsRes.error && Boolean(statsRes.data);
    const hasPromotion = !promotionRes.error && Boolean(promotionRes.data);
    const hasPromotionFilms =
      !promotionFilmsRes.error &&
      Array.isArray(promotionFilmsRes.data) &&
      promotionFilmsRes.data.length > 0;
    const hasAftermovies =
      !aftermoviesRes.error && Boolean(aftermoviesRes.data);
    const hasAftermoviesFilms =
      !aftermoviesFilmsRes.error &&
      Array.isArray(aftermoviesFilmsRes.data) &&
      aftermoviesFilmsRes.data.length > 0;
    const hasGrade = !gradeRes.error && Boolean(gradeRes.data);
    const hasGradeImages =
      !gradeImagesRes.error &&
      Array.isArray(gradeImagesRes.data) &&
      gradeImagesRes.data.length > 0;
    const hasAbout = !aboutRes.error && Boolean(aboutRes.data);
    const hasProcess = !processRes.error && Boolean(processRes.data);
    const hasContact = !contactRes.error && Boolean(contactRes.data);
    const hasContactImages =
      !contactImagesRes.error &&
      Array.isArray(contactImagesRes.data) &&
      contactImagesRes.data.length > 0;
    const hasSite = !siteRes.error && Boolean(siteRes.data?.content);

    if (
      !hasHero &&
      !hasNavbar &&
      !hasStats &&
      !hasPromotion &&
      !hasPromotionFilms &&
      !hasAftermovies &&
      !hasAftermoviesFilms &&
      !hasGrade &&
      !hasGradeImages &&
      !hasAbout &&
      !hasProcess &&
      !hasContact &&
      !hasContactImages &&
      !hasSite
    ) {
      return {
        content: {
          ...DEFAULT_SITE_CONTENT,
          hero: HERO_FALLBACK_CONTENT,
          navbar: NAVBAR_FALLBACK_CONTENT,
          stats: STATS_FALLBACK_CONTENT,
          promotion: PROMOTION_FALLBACK_CONTENT,
          aftermovies: AFTERMOVIES_FALLBACK_CONTENT,
          grade: GRADE_FALLBACK_CONTENT,
          about: ABOUT_FALLBACK_CONTENT,
          process: PROCESS_FALLBACK_CONTENT,
          contact: CONTACT_FALLBACK_CONTENT,
        },
        source: "default",
        updatedAt: null,
      };
    }

    const baseContent = hasSite
      ? mergeSiteContent(siteRes.data!.content as Partial<SiteContent>)
      : DEFAULT_SITE_CONTENT;

    const merged: SiteContent = {
      ...baseContent,
      hero: hasHero
        ? mapHeroRowToContent(heroRes.data as HeroRow)
        : HERO_FALLBACK_CONTENT,
      navbar: hasNavbar
        ? mapNavbarRowToContent(navbarRes.data as NavbarRow)
        : NAVBAR_FALLBACK_CONTENT,
      stats: hasStats
        ? mapStatsRowToContent(statsRes.data as StatsRow)
        : STATS_FALLBACK_CONTENT,
      promotion:
        hasPromotion || hasPromotionFilms
          ? mapPromotionRowsToContent(
              promotionRes.data as PromotionRow | null,
              promotionFilmsRes.data as PromotionFilmRow[] | null
            )
          : PROMOTION_FALLBACK_CONTENT,
      aftermovies:
        hasAftermovies || hasAftermoviesFilms
          ? mapAftermoviesRowsToContent(
              aftermoviesRes.data as PromotionRow | null,
              aftermoviesFilmsRes.data as AftermovieFilmRow[] | null
            )
          : AFTERMOVIES_FALLBACK_CONTENT,
      grade:
        hasGrade || hasGradeImages
          ? mapGradeRowsToContent(
              gradeRes.data as GradeRow | null,
              gradeImagesRes.data as GradeImageRow[] | null
            )
          : GRADE_FALLBACK_CONTENT,
      about: hasAbout
        ? mapAboutRowToContent(aboutRes.data as AboutRow)
        : ABOUT_FALLBACK_CONTENT,
      process: hasProcess
        ? mapProcessRowToContent(processRes.data as ProcessRow)
        : PROCESS_FALLBACK_CONTENT,
      contact:
        hasContact || hasContactImages
          ? mapContactRowsToContent(
              contactRes.data as ContactRow | null,
              contactImagesRes.data as GradeImageRow[] | null
            )
          : CONTACT_FALLBACK_CONTENT,
    };

    const updatedAt =
      (heroRes.data as HeroRow | null)?.updated_at ??
      (navbarRes.data as NavbarRow | null)?.updated_at ??
      (statsRes.data as StatsRow | null)?.updated_at ??
      (promotionRes.data as PromotionRow | null)?.updated_at ??
      (aftermoviesRes.data as PromotionRow | null)?.updated_at ??
      (gradeRes.data as GradeRow | null)?.updated_at ??
      (aboutRes.data as AboutRow | null)?.updated_at ??
      (processRes.data as ProcessRow | null)?.updated_at ??
      (contactRes.data as ContactRow | null)?.updated_at ??
      siteRes.data?.updated_at ??
      null;

    return {
      content: merged,
      source: "supabase",
      updatedAt,
    };
  } catch {
    return { content: DEFAULT_SITE_CONTENT, source: "default", updatedAt: null };
  }
}
