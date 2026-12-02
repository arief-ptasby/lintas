import { PrismaClient } from '@prisma/client';
import { Seeder } from './run-seeder';

const TIRE_SIZE_DATA = [
  { size_code: 'TS-001', dimension: '11.00 R22.5', notes: 'Standar tubeless 22.5' },
  { size_code: 'TS-002', dimension: '12.00 R24', notes: 'Standar tubeless 24' },
  { size_code: 'TS-003', dimension: '11.00 20 16 PR', notes: 'Standar tube type' },
  { size_code: 'TS-004', dimension: '235/75 R17.5', notes: 'Light truck tubeless' },
  { size_code: 'TS-005', dimension: '295/85 R22.5', notes: 'Heavy duty tubeless' },
  { size_code: 'TS-006', dimension: '11.00-20', notes: 'Legacy format' },
  { size_code: 'TS-007', dimension: '10.00-20', notes: 'Legacy format' },
  { size_code: 'TS-008', dimension: '295/80R22.5', notes: 'Legacy format' },
];

export class TireSizesSeeder implements Seeder {
  async run(prisma: PrismaClient): Promise<void> {
    console.log('Seeding tire sizes...');

    for (const row of TIRE_SIZE_DATA) {
      await prisma.tireSize.upsert({
        where: { size_code: row.size_code },
        update: { dimension: row.dimension, notes: row.notes, is_active: true },
        create: row,
      });
    }

    console.log(`  ${TIRE_SIZE_DATA.length} tire sizes seeded.`);
  }
}
