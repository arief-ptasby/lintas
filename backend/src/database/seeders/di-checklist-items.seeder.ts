import { PrismaClient } from '@prisma/client';
import { DI_CHECKLIST_DATASET } from './data/di-checklist-items.data';
import { Seeder } from './run-seeder';

export class DiChecklistItemsSeeder implements Seeder {
  async run(prisma: PrismaClient): Promise<void> {
    console.log('Seeding DI checklist items...');

    for (const [index, row] of DI_CHECKLIST_DATASET.entries()) {
      const itemCode = `MDI-${String(index + 1).padStart(3, '0')}`;

      await prisma.diChecklistItem.upsert({
        where: { item_code: itemCode },
        update: {
          category: row.category,
          name: row.name,
          description: row.description,
          group_type: row.group_type,
          is_critical: row.is_critical,
          sort_order: index + 1,
          is_active: true,
        },
        create: {
          item_code: itemCode,
          category: row.category,
          name: row.name,
          description: row.description,
          group_type: row.group_type,
          is_critical: row.is_critical,
          sort_order: index + 1,
        },
      });
    }

    console.log(`  ${DI_CHECKLIST_DATASET.length} DI checklist items seeded.`);
  }
}
