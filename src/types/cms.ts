export interface Film {
  id: string;
  title: string;
  meta: string;
  videoUrl?: string;
  previewUrl?: string;
  posterUrl?: string;
  gridRow?: number;
}

export interface StatItemData {
  count: number;
  suffix: string;
  label: string;
}

export interface ProcessStepData {
  num: string;
  title: string;
  description: string;
}

export interface HeroContent {
  credit: string;
  titlePrefix: string;
  titleLine2: string;
  titleHighlight: string;
  description: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  recLabel: string;
  cameraInfo: string;
  backgroundUrl?: string;
}

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface NavbarContent {
  brandPrefix: string;
  brandSuffix: string;
  hireLabel: string;
  whatsappUrl: string;
  links: NavLinkItem[];
}

export interface MarqueeContent {
  services: string[];
}

export interface StatsContent {
  items: StatItemData[];
}

export interface FilmsSectionContent {
  eyebrow: string;
  heading: string;
  description: string;
  films: Film[];
}

export interface GradeImageItem {
  id: string;
  title: string;
  imageUrl: string;
}

export interface GradeContent {
  eyebrow: string;
  headingPrefix: string;
  headingHighlight: string;
  mutedLabel: string;
  finalLabel: string;
  note: string;
  activeImageId: string;
  images: GradeImageItem[];
}

export interface AboutContent {
  eyebrow: string;
  headingPrefix: string;
  headingHighlight: string;
  paragraph1: string;
  paragraph2: string;
  photoUrl?: string;
  tools: string[];
}

export interface ProcessContent {
  eyebrow: string;
  heading: string;
  steps: ProcessStepData[];
}

export interface ContactContent {
  eyebrow: string;
  headingLine1: string;
  headingLine2Prefix: string;
  headingHighlight: string;
  email: string;
  instagramLabel: string;
  instagramUrl: string;
  whatsappLabel: string;
  whatsappUrl: string;
  activeImageId: string;
  images: GradeImageItem[];
}

export interface FooterContent {
  copyrightName: string;
  rightsText: string;
}

export interface SiteContent {
  hero: HeroContent;
  navbar: NavbarContent;
  marquee: MarqueeContent;
  stats: StatsContent;
  promotion: FilmsSectionContent;
  aftermovies: FilmsSectionContent;
  grade: GradeContent;
  about: AboutContent;
  process: ProcessContent;
  contact: ContactContent;
  footer: FooterContent;
}

export type CmsSectionKey = keyof SiteContent;

