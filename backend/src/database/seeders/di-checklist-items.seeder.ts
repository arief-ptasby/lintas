import { PrismaClient } from '@prisma/client';
import { DI_CHECKLIST_DATASET } from './data/di-checklist-items.data';
import { Seeder } from './run-seeder';

export class DiChecklistItemsSeeder implements Seeder {
  async run(prisma: PrismaClient): Promise<void> {
    console.log('Seeding DI checklist categories & items...');

    const categoryNames = [...new Set(DI_CHECKLIST_DATASET.map((row) => row.category))].sort();
    const categoryIdByName = new Map<string, number>();

    for (const [index, name] of categoryNames.entries()) {
      const code = `MDC-${String(index + 1).padStart(3, '0')}`;
      const category = await prisma.diChecklistCategory.upsert({
        where: { name },
        update: {
          sort_order: index + 1,
          is_active: true,
        },
        create: {
          code,
          name,
          sort_order: index + 1,
        },
      });
      categoryIdByName.set(name, category.id);
    }

    for (const [index, row] of DI_CHECKLIST_DATASET.entries()) {
      const itemCode = `MDI-${String(index + 1).padStart(3, '0')}`;
      const categoryId = categoryIdByName.get(row.category);
      if (!categoryId) {
        throw new Error(`Missing category for DI checklist item: ${row.category}`);
      }

      await prisma.diChecklistItem.upsert({
        where: { item_code: itemCode },
        update: {
          category_id: categoryId,
          name: row.name,
          description: row.description,
          group_type: row.group_type,
          is_critical: row.is_critical,
          sort_order: index + 1,
          is_active: true,
        },
        create: {
          item_code: itemCode,
          category_id: categoryId,
          name: row.name,
          description: row.description,
          group_type: row.group_type,
          is_critical: row.is_critical,
          sort_order: index + 1,
        },
      });
    }

    console.log(
      `  ${categoryNames.length} DI checklist categories, ${DI_CHECKLIST_DATASET.length} items seeded.`,
    );
  }
}