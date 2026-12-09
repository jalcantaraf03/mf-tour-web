export type SettingsMap = {
  anfitrion: string;
  whatsapp: string;
  telefono: string;
  instagram: string;
  rating: string;
  viajes: string;
  minutos: string;
  vehiculo: string;
  patente: string;
};

export type ServiceDto = { key: string; label: string; sub: string; icon: string };

export type ExperienceDto = {
  slug: string;
  title: string;
  short: string;
  sub: string;
  icon: string;
  dest: string;
  pt: string;
  dur: string;
  durShort: string;
  who: string;
  lead: string;
  eyebrow: string;
  incl: string[];
  /** [hora, título, texto] */
  moments: [string, string, string][];
  stops: string[];
};

export type RouteDto = {
  key: string;
  label: string;
  icon: string;
  title: string;
  d: string;
  from: string;
  to: string;
  km: string;
  time: string;
  shield: string;
  road: string;
  /** [etiqueta, texto] */
  stops: [string, string][];
};

export type PriceRuleDto = {
  key: string;
  /** null = placeholder "[precio]" (sin dato real todavía) */
  basePrice: number | null;
  stopSurcharge: number | null;
  extraPaxThreshold: number | null;
  extraPaxSurcharge: number | null;
  nightSurcharge: number | null;
  nightStartHour: number;
  nightEndHour: number;
};

export type FaqDto = { question: string; answer: string };

export type ReviewDto = {
  source: string;
  author: string;
  text: string;
  rating: number | null;
  url: string | null;
};

export type Catalog = {
  settings: SettingsMap;
  services: ServiceDto[];
  experiences: ExperienceDto[];
  routes: RouteDto[];
  priceRules: PriceRuleDto[];
  faqs: FaqDto[];
  reviews: ReviewDto[];
  places: string[];
};

export const QUOTE_STATUSES = ['nuevo', 'contactado', 'confirmado', 'perdido'] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];
