import { PrismaClient } from '@prisma/client';

export interface Seeder {
  run(prisma: PrismaClient): Promise<void>;
}

export async function runSeeder(
  SeederClass: new () => Seeder,
  prisma: PrismaClient,
): Promise<void> {
  const seeder = new SeederClass();
  await seeder.run(prisma);
}
