import { PrismaClient, TireCondition, TireInventoryStatus } from '@prisma/client';
import { Seeder } from './run-seeder';

function sampleBans() {
  return [
    {
      serial_number: 'BAN-00001',
      emboss_number: 'EMB-00001',
      brand: 'Bridgestone',
      dimension: '11.00 R22.5',
      condition: TireCondition.Baru,
      status: TireInventoryStatus.Gudang,
    },
    {
      serial_number: 'BAN-00002',
      emboss_number: 'EMB-00002',
      brand: 'Michelin',
      dimension: '12.00 R24',
      condition: TireCondition.Vulkanisir,
      status: TireInventoryStatus.Gudang,
    },
    {
      serial_number: 'BAN-00003',
      emboss_number: 'EMB-00003',
      brand: 'Goodyear',
      dimension: '295/85 R22.5',
      condition: TireCondition.Baru,
      status: TireInventoryStatus.Afkir,
    },
  ];
}

export class InventoryBansSeeder implements Seeder {
  async run(prisma: PrismaClient): Promise<void> {
    console.log('Seeding inventory bans...');

    const terminal = await prisma.terminal.findFirst({
      where: { is_active: true },
      orderBy: { id: 'asc' },
      include: { regional: true },
    });

    if (!terminal) {
      console.log('  Skipped — no terminal found.');
      return;
    }

    const warehouse =
      (await prisma.warehouse.findFirst({ where: { is_active: true }, orderBy: { id: 'asc' } })) ??
      (await prisma.warehouse.create({
        data: {
          code: 'WH-001',
          name: 'Gudang Utama',
          regional_id: terminal.regional_id,
          terminal_id: terminal.id,
        },
      }));

    let seeded = 0;

    for (const row of sampleBans()) {
      const tireSize = await prisma.tireSize.findFirst({
        where: { dimension: row.dimension, is_active: true },
      });

      if (!tireSize) {
        continue;
      }

      await prisma.inventoryBan.upsert({
        where: { serial_number: row.serial_number },
        update: {
          emboss_number: row.emboss_number,
          brand: row.brand,
          tire_size_id: tireSize.id,
          condition: row.condition,
          status: row.status,
          warehouse_id: warehouse.id,
        },
        create: {
          serial_number: row.serial_number,
          emboss_number: row.emboss_number,
          brand: row.brand,
          tire_size_id: tireSize.id,
          condition: row.condition,
          status: row.status,
          warehouse_id: warehouse.id,
        },
      });
      seeded++;
    }

    console.log(`  ${seeded} inventory bans seeded.`);
  }
}
