import { PrismaClient } from '@prisma/client';
import { AxlesSeeder } from './axles.seeder';
import { CompaniesSeeder } from './companies.seeder';
import { DiChecklistItemsSeeder } from './di-checklist-items.seeder';
import { InventoryBansSeeder } from './inventory-bans.seeder';
import { PermissionSeeder } from './permission.seeder';
import { RegionalSeeder } from './regionals.seeder';
import { RoleSeeder } from './role.seeder';
import { runSeeder } from './run-seeder';
import { TireChecklistItemsSeeder } from './tire-checklist-items.seeder';
import { TireSizesSeeder } from './tire-sizes.seeder';
import { TvcDemoSeeder } from './tvc-demo.seeder';
import { UserSeeder } from './user.seeder';

export async function seed(prisma?: PrismaClient): Promise<void> {
  const client = prisma ?? new PrismaClient();
  const ownsClient = !prisma;

  try {
    await runSeeder(PermissionSeeder, client);
    await runSeeder(RoleSeeder, client);
    await runSeeder(RegionalSeeder, client);
    await runSeeder(CompaniesSeeder, client);
    await runSeeder(AxlesSeeder, client);
    await runSeeder(DiChecklistItemsSeeder, client);
    await runSeeder(TireSizesSeeder, client);
    await runSeeder(TireChecklistItemsSeeder, client);
    await runSeeder(InventoryBansSeeder, client);
    await runSeeder(TvcDemoSeeder, client);
    await runSeeder(UserSeeder, client);
  } finally {
    if (ownsClient) {
      await client.$disconnect();
    }
  }
}
