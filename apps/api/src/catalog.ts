import type { PrismaClient } from '@prisma/client';
import { PROTOTYPE_CATALOG, type Catalog, type SettingsMap } from '@mftour/shared';

export async function loadCatalog(prisma: PrismaClient): Promise<Catalog> {
  const [settings, services, experiences, routes, priceRules, faqs, reviews] = await Promise.all([
    prisma.setting.findMany(),
    prisma.service.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.experience.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.route.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.priceRule.findMany(),
    prisma.faq.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.review.findMany({ where: { visible: true }, orderBy: { sortOrder: 'asc' } }),
  ]);

  const map: SettingsMap = { ...PROTOTYPE_CATALOG.settings };
  for (const s of settings) if (s.key in map) (map as Record<string, string>)[s.key] = s.value;

  return {
    settings: map,
    services: services.map((s) => ({ key: s.key, label: s.label, sub: s.sub, icon: s.icon })),
    experiences: experiences.map((e) => ({
      slug: e.slug,
      title: e.title,
      short: e.short,
      sub: e.sub,
      icon: e.icon,
      dest: e.dest,
      pt: e.pt,
      dur: e.dur,
      durShort: e.durShort,
      who: e.who,
      lead: e.lead,
      eyebrow: e.eyebrow,
      incl: e.incl,
      moments: e.moments as [string, string, string][],
      stops: e.stops,
    })),
    routes: routes.map((r) => ({
      key: r.key,
      label: r.label,
      icon: r.icon,
      title: r.title,
      d: r.path,
      from: r.fromPoint,
      to: r.toPoint,
      km: r.km,
      time: r.time,
      shield: r.shield,
      road: r.road,
      stops: r.stops as [string, string][],
    })),
    priceRules: priceRules.map((p) => ({
      key: p.key,
      basePrice: p.basePrice,
      stopSurcharge: p.stopSurcharge,
      extraPaxThreshold: p.extraPaxThreshold,
      extraPaxSurcharge: p.extraPaxSurcharge,
      nightSurcharge: p.nightSurcharge,
      nightStartHour: p.nightStartHour,
      nightEndHour: p.nightEndHour,
    })),
    faqs: faqs.map((f) => ({ question: f.question, answer: f.answer })),
    reviews: reviews.map((r) => ({
      source: r.source,
      author: r.author,
      text: r.text,
      rating: r.rating,
      url: r.url,
    })),
    // Los lugares sugeridos del cotizador son parte del contenido del prototipo.
    places: PROTOTYPE_CATALOG.places,
  };
}
