export interface Film {
  id: string;
  title: string;
  meta: string;
}

export const PROMOTION_FILMS: Film[] = [
  { id: "tvs", title: "KartX × TVS", meta: "Motorsport" },
  { id: "style-union", title: "Style Union", meta: "Final cut" },
  { id: "vivo", title: "vivo", meta: "Mobile tech" },
  { id: "caffeine", title: "Caffeine Addict", meta: "Café" },
  { id: "style-union-draft", title: "Style Union", meta: "Final draft" },
];

export const AFTERMOVIE_FILMS: Film[] = [
  { id: "honda", title: "Honda After Movie", meta: "BigWing · Stay Ride" },
  { id: "kartx", title: "KartX", meta: "Motorsport" },
  { id: "umang", title: "Umang 2026", meta: "Campus festival" },
  { id: "niverve", title: "Niverve Sports Fest 2024", meta: "Sports" },
  { id: "cafe-mushroom", title: "Café Mushroom 2.0", meta: "Opening day" },
  { id: "vibgyor", title: "VIBGYOR MUN 16", meta: "Model United Nations" },
  { id: "rim-bts", title: "RIM", meta: "Behind the scenes" },
  { id: "pune-metro", title: "Pune Metro", meta: "City events" },
  { id: "ieee", title: "IEEE 2026", meta: "Conference" },
  { id: "ventura", title: "Ventura", meta: "Campus event" },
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

