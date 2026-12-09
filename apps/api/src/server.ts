import { PrismaClient } from '@prisma/client';
import { buildApp } from './app';
import { loadConfig } from './config';

const config = loadConfig();
const prisma = new PrismaClient();
const app = await buildApp({ prisma, config, logger: true });

try {
  await app.listen({ port: config.API_PORT, host: '127.0.0.1' });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

for (const sig of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sig, async () => {
    await app.close();
    await prisma.$disconnect();
    process.exit(0);
  });
}
