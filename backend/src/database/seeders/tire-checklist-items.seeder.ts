import { PrismaClient } from '@prisma/client';
import { Seeder } from './run-seeder';

const POSITION_MAP: Record<number, string> = {
  1: '1R',
  2: '1L',
  3: '2LO',
  4: '2LI',
  5: '2RI',
  6: '2RO',
  7: '3LO',
  8: '3LI',
  9: '3RI',
  10: '3RO',
  11: '4L',
  12: '4R',
  13: '5L',
  14: '5R',
  15: '6L',
  16: '6R',
  17: 'CAD1',
  18: 'CAD2',
  19: 'CAD3',
  20: 'CAD4',
};

const COMPONENTS = [
  {
    component: 'Sidewall',
    description: 'Dinding ban dalam kondisi baik dan tidak ada luka dalam (toleransi 3mm)',
  },
  {
    component: 'Shoulder',
    description: 'Shoulder dalam kondisi baik dan tidak ada luka dalam (toleransi 3mm)',
  },
  {
    component: 'Tread',
    description:
      'Telapak (ketebalan ban) dalam kondisi layak sesuai dengan ketentuan kontrak (2mm)',
  },
  {
    component: 'Valve Core',
    description:
      'Pentil ban dalam kondisi baik dan angin tidak keluar melalui celah valve core',
  },
  {
    component: 'Valve Cap',
    description: 'Tutup pentil ban lengkap dan dalam kondisi layak',
  },
  { component: 'Velg/Rims', description: 'Velg/Rims dalam kondisi layak' },
  { component: 'Lug Nut', description: 'Baut Roda lengkap dan dalam kondisi kencang' },
  {
    component: 'Tire Pressure',
    description: 'Tekanan Angin ban dalam kondisi sesuai standar (100-120Psi)',
  },
];

export class TireChecklistItemsSeeder implements Seeder {
  async run(prisma: PrismaClient): Promise<void> {
    console.log('Seeding tire checklist items...');

    let counter = 1;

    for (const [axlePosition, tirePosition] of Object.entries(POSITION_MAP)) {
      for (const comp of COMPONENTS) {
        const itemCode = `MDB-${String(counter).padStart(3, '0')}`;
        counter++;

        const existing = await prisma.tireChecklistItem.findFirst({
          where: {
            tire_position: tirePosition,
            component: comp.component,
          },
        });

        const payload = {
          item_code: itemCode,
          axle_position: Number(axlePosition),
          tire_position: tirePosition,
          component: comp.component,
          description: comp.description,
          is_critical: true,
          is_active: true,
        };

        if (existing) {
          await prisma.tireChecklistItem.update({
            where: { id: existing.id },
            data: payload,
          });
        } else {
          await prisma.tireChecklistItem.create({ data: payload });
        }
      }
    }

    console.log(`  ${counter - 1} tire checklist items seeded.`);
  }
}
