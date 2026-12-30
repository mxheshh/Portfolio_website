import type { Film, SiteContent } from "@/types/cms";

export type { Film, SiteContent };

export const PROMOTION_FILMS: Film[] = [
  {
    id: "tvs",
    title: "KartX × TVS",
    meta: "Motorsport",
    videoUrl: "/films/tvs.mp4",
    previewUrl: "/previews/tvs.mp4",
    posterUrl: "/posters/tvs.jpg",
  },
  {
    id: "style-union",
    title: "Style Union",
    meta: "Final cut",
    videoUrl: "/films/style-union.mp4",
    previewUrl: "/previews/style-union.mp4",
    posterUrl: "/posters/style-union.jpg",
  },
  {
    id: "vivo",
    title: "vivo",
    meta: "Mobile tech",
    videoUrl: "/films/vivo.mp4",
    previewUrl: "/previews/vivo.mp4",
    posterUrl: "/posters/vivo.jpg",
  },
  {
    id: "caffeine",
    title: "Caffeine Addict",
    meta: "Café",
    videoUrl: "/films/caffeine.mp4",
    previewUrl: "/previews/caffeine.mp4",
    posterUrl: "/posters/caffeine.jpg",
  },
  {
    id: "style-union-draft",
    title: "Style Union",
    meta: "Final draft",
    videoUrl: "/films/style-union-draft.mp4",
    previewUrl: "/previews/style-union-draft.mp4",
    posterUrl: "/posters/style-union-draft.jpg",
  },
];

export const AFTERMOVIE_FILMS: Film[] = [
  {
    id: "honda",
    title: "Honda After Movie",
    meta: "BigWing · Stay Ride",
    videoUrl: "/films/honda.mp4",
    previewUrl: "/previews/honda.mp4",
    posterUrl: "/posters/honda.jpg",
    gridRow: 1,
  },
  {
    id: "kartx",
    title: "KartX",
    meta: "Motorsport",
    videoUrl: "/films/kartx.mp4",
    previewUrl: "/previews/kartx.mp4",
    posterUrl: "/posters/kartx.jpg",
    gridRow: 1,
  },
  {
    id: "umang",
    title: "Umang 2026",
    meta: "Campus festival",
    videoUrl: "/films/umang.mp4",
    previewUrl: "/previews/umang.mp4",
    posterUrl: "/posters/umang.jpg",
    gridRow: 2,
  },
  {
    id: "niverve",
    title: "Niverve Sports Fest 2024",
    meta: "Sports",
    videoUrl: "/films/niverve.mp4",
    previewUrl: "/previews/niverve.mp4",
    posterUrl: "/posters/niverve.jpg",
    gridRow: 2,
  },
  {
    id: "cafe-mushroom",
    title: "Café Mushroom 2.0",
    meta: "Opening day",
    videoUrl: "/films/cafe-mushroom.mp4",
    previewUrl: "/previews/cafe-mushroom.mp4",
    posterUrl: "/posters/cafe-mushroom.jpg",
    gridRow: 2,
  },
  {
    id: "vibgyor",
    title: "VIBGYOR MUN 16",
    meta: "Model United Nations",
    videoUrl: "/films/vibgyor.mp4",
    previewUrl: "/previews/vibgyor.mp4",
    posterUrl: "/posters/vibgyor.jpg",
    gridRow: 3,
  },
  {
    id: "rim-bts",
    title: "RIM",
    meta: "Behind the scenes",
    videoUrl: "/films/rim-bts.mp4",
    previewUrl: "/previews/rim-bts.mp4",
    posterUrl: "/posters/rim-bts.jpg",
    gridRow: 3,
  },
  {
    id: "pune-metro",
    title: "Pune Metro",
    meta: "City events",
    videoUrl: "/films/pune-metro.mp4",
    previewUrl: "/previews/pune-metro.mp4",
    posterUrl: "/posters/pune-metro.jpg",
    gridRow: 3,
  },
  {
    id: "ieee",
    title: "IEEE 2026",
    meta: "Conference",
    videoUrl: "/films/ieee.mp4",
    previewUrl: "/previews/ieee.mp4",
    posterUrl: "/posters/ieee.jpg",
    gridRow: 4,
  },
  {
    id: "ventura",
    title: "Ventura",
    meta: "Campus event",
    videoUrl: "/films/ventura.mp4",
    previewUrl: "/previews/ventura.mp4",
    posterUrl: "/posters/ventura.jpg",
    gridRow: 4,
  },
];

export const FEATURED_FILM: Film =
  AFTERMOVIE_FILMS.find((f) => f.id === "kartx") ?? AFTERMOVIE_FILMS[0];

export const SERVICES = [
  "Cinematography",
  "Video Editing",
  "Colour Grading",
  "After Movies",
  "Brand Films",
  "Drone",
  "Reels",
];

export const STATS = [
  { count: 120, suffix: "+", label: "Projects delivered" },
  { count: 5, suffix: "+", label: "Years editing" },
  { count: 60, suffix: "+", label: "Happy clients" },
  { count: 2, suffix: "M+", label: "Views generated" },
];

export const TOOLS = [
  "Adobe Premiere Pro",
  "Adobe After Effects",
  "Adobe Photoshop",
  "Adobe Audition",
  "Adobe Lightroom",
  "Adobe Media Encoder",
  "Lumetri Color",
  "Sound Design",
];

export const PROCESS_STEPS = [
  {
    num: "01",
    title: "Brief",
    description:
      "We talk about your goal, audience and the feeling the film should leave.",
  },
  {
    num: "02",
    title: "Shoot",
    description:
      "Planned shot list, cinematic lighting and camera movement on the day.",
  },
  {
    num: "03",
    title: "Edit",
    description:
      "Story-first cut, music, sound design, motion graphics and colour.",
  },
  {
    num: "04",
    title: "Deliver",
    description:
      "Final files for YouTube, Reels, ads and big screen - on time.",
  },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  hero: {
    credit: "Video editor & cinematographer",
    titlePrefix: "Stories told",
    titleLine2: "in",
    titleHighlight: "frames.",
    description:
      "I cut promotional reels and event films, from fashion shoots and café openings to nights at the racetrack.",
    primaryCtaLabel: "▶ Watch KartX",
    secondaryCtaLabel: "View Work",
    recLabel: "REC",
    cameraInfo: "4K · 24FPS · ISO 800 · f/1.8",
    backgroundUrl: "/setup.jpg",
  },
  navbar: {
    brandPrefix: "Maheshh",
    brandSuffix: "K",
    hireLabel: "Available — Hire me",
    whatsappUrl:
      "https://wa.me/919370863774?text=Hi%20Maheshh%2C%20I%20saw%20your%20portfolio%20and%20want%20to%20discuss%20a%20project.",
    links: [
      { label: "Promotion", href: "#promotion" },
      { label: "After Movies", href: "#aftermovies" },
      { label: "Colour", href: "#grade" },
      { label: "About", href: "#about" },
      { label: "Contact", href: "#contact" },
    ],
  },
  marquee: {
    services: SERVICES,
  },
  stats: {
    items: STATS,
  },
  promotion: {
    eyebrow: "01 / 02",
    heading: "Promotion",
    description: "Vertical reels for fashion, food and tech brands.",
    films: PROMOTION_FILMS,
  },
  aftermovies: {
    eyebrow: "02 / 02",
    heading: "After Movies",
    description: "Race nights, campus festivals and opening days.",
    films: AFTERMOVIE_FILMS,
  },
  grade: {
    eyebrow: "Colour",
    headingPrefix: "From flat to",
    headingHighlight: "film.",
    mutedLabel: "MUTED",
    finalLabel: "FINAL",
    note: "Drag to compare a simulated flat look with the final colours of Umang 2026.",
    activeImageId: "umang",
    images: [
      {
        id: "umang",
        title: "Umang 2026",
        imageUrl: "/posters/umang.jpg",
      },
    ],
  },
  about: {
    eyebrow: "ABOUT ME",
    headingPrefix: "Hi, I’m",
    headingHighlight: "Maheshh K.",
    paragraph1:
      "I'm a full-time video editor and cinematographer. I help brands, event organisers and creators turn raw footage into films people watch till the very end.",
    paragraph2:
      "My whole workflow lives in Adobe Creative Cloud — editing in Premiere Pro, motion graphics in After Effects, colour in Lumetri, sound in Audition — so every project goes from timeline to final export with one consistent look.",
    photoUrl: "/my-photo.jpg",
    tools: TOOLS,
  },
  process: {
    eyebrow: "How I work",
    heading: "The Process",
    steps: PROCESS_STEPS,
  },
  contact: {
    eyebrow: "Available for projects",
    headingLine1: "Let's make",
    headingLine2Prefix: "something",
    headingHighlight: "cinematic.",
    email: "mxheshhk@gmail.com",
    instagramLabel: "Instagram · @mxheshh_k11",
    instagramUrl: "https://www.instagram.com/mxheshh_k11/",
    whatsappLabel: "WhatsApp · +91 93708 63774",
    whatsappUrl: "https://wa.me/919370863774",
    activeImageId: "stage-lights",
    images: [
      {
        id: "stage-lights",
        title: "Stage Lights",
        imageUrl: "/posters/stage-lights.jpg",
      },
      {
        id: "rim-bts",
        title: "RIM Behind the Scenes",
        imageUrl: "/posters/rim-bts.jpg",
      },
    ],
  },
  footer: {
    copyrightName: "Maheshh K",
    rightsText: "All rights reserved.",
  },
};
