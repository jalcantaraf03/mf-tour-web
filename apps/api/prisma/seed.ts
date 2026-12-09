import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';
import { PROTOTYPE_CATALOG as C } from '@mftour/shared';

const prisma = new PrismaClient();

async function main() {
  for (const [key, value] of Object.entries(C.settings)) {
    // El seed no pisa lo que el dueño ya editó.
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  for (const [i, s] of C.services.entries()) {
    await prisma.service.upsert({ where: { key: s.key }, update: {}, create: { ...s, sortOrder: i } });
  }
  for (const [i, e] of C.experiences.entries()) {
    await prisma.experience.upsert({ where: { slug: e.slug }, update: {}, create: { ...e, sortOrder: i } });
  }
  for (const [i, r] of C.routes.entries()) {
    await prisma.route.upsert({
      where: { key: r.key },
      update: {},
      create: {
        key: r.key,
        label: r.label,
        icon: r.icon,
        title: r.title,
        path: r.d,
        fromPoint: r.from,
        toPoint: r.to,
        km: r.km,
        time: r.time,
        shield: r.shield,
        road: r.road,
        stops: r.stops,
        sortOrder: i,
      },
    });
  }
  for (const p of C.priceRules) {
    await prisma.priceRule.upsert({ where: { key: p.key }, update: {}, create: p });
  }
  if ((await prisma.faq.count()) === 0) {
    await prisma.faq.createMany({ data: C.faqs.map((f, i) => ({ ...f, sortOrder: i })) });
  }
  if ((await prisma.review.count()) === 0) {
    await prisma.review.createMany({
      data: C.reviews.map((r, i) => ({ source: r.source, author: r.author, text: r.text, sortOrder: i })),
    });
  }

  const username = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASSWORD;
  if (username && password) {
    const passwordHash = await argon2.hash(password);
    await prisma.adminUser.upsert({
      where: { username },
      update: { passwordHash },
      create: { username, passwordHash },
    });
    console.log(`Admin "${username}" listo.`);
  } else {
    console.warn('ADMIN_USER / ADMIN_PASSWORD no definidos: no se creó el usuario admin.');
  }
  console.log('Seed listo.');
}

main().finally(() => prisma.$disconnect());
