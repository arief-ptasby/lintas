import { Prisma, PrismaClient } from '@prisma/client';
import {
  computeAxleFormat,
  computeTireCount,
  generateTirePositions,
} from '../../modules/settings/axles/utils/axle-position.util';
import { Seeder } from './run-seeder';

type AxleSeed = {
  code: string;
  description: string;
  vehicle_type: string;
  capacity_kl: string;
  axle_count: number;
  spare_count: number;
  axle_types: ('Single' | 'Dual')[];
};

const AXLE_SEED: AxleSeed[] = [
  {
    code: 'AXP-01',
    description: '1-2 | Truk 8 KL (6 Roda)',
    vehicle_type: 'Truk',
    capacity_kl: '8',
    axle_count: 2,
    spare_count: 1,
    axle_types: ['Single', 'Dual'],
  },
  {
    code: 'AXP-02',
    description: '1-2-2 | Truk 16 KL (10 Roda)',
    vehicle_type: 'Truk',
    capacity_kl: '16',
    axle_count: 3,
    spare_count: 2,
    axle_types: ['Single', 'Dual', 'Dual'],
  },
  {
    code: 'AXP-03',
    description: '1-22-2 | Truk 24 KL (14 Roda)',
    vehicle_type: 'Truk',
    capacity_kl: '24',
    axle_count: 4,
    spare_count: 2,
    axle_types: ['Single', 'Dual', 'Dual', 'Dual'],
  },
  {
    code: 'AXP-04',
    description: '1-22-22 | Trailer 32 KL (18 Roda)',
    vehicle_type: 'Trailer',
    capacity_kl: '32',
    axle_count: 5,
    spare_count: 3,
    axle_types: ['Single', 'Dual', 'Dual', 'Dual', 'Dual'],
  },
  {
    code: 'AXP-05',
    description: '1-22-222 | Trailer 40 KL (22 Roda)',
    vehicle_type: 'Trailer',
    capacity_kl: '40',
    axle_count: 6,
    spare_count: 3,
    axle_types: ['Single', 'Dual', 'Dual', 'Dual', 'Dual', 'Dual'],
  },
];

export class AxlesSeeder implements Seeder {
  async run(prisma: PrismaClient): Promise<void> {
    console.log('Seeding axles...');

    const legacyCodes = ['1.2', '1.2.2', '1.1.2', '1.2-2', '1.1', '1.2.2.2'];
    await prisma.axle.deleteMany({ where: { code: { in: legacyCodes } } });

    for (const axle of AXLE_SEED) {
      const axleTypes = axle.axle_types;
      const tirePositions = generateTirePositions(axleTypes, axle.spare_count);

      await prisma.axle.upsert({
        where: { code: axle.code },
        update: {
          description: axle.description,
          vehicle_type: axle.vehicle_type,
          capacity_kl: axle.capacity_kl,
          axle_count: axle.axle_count,
          axle_types: axleTypes,
          axle_format: computeAxleFormat(axleTypes),
          tire_count: computeTireCount(axleTypes),
          spare_count: axle.spare_count,
          tire_positions: tirePositions as unknown as Prisma.InputJsonValue,
          is_active: true,
        },
        create: {
          code: axle.code,
          description: axle.description,
          vehicle_type: axle.vehicle_type,
          capacity_kl: axle.capacity_kl,
          axle_count: axle.axle_count,
          axle_types: axleTypes,
          axle_format: computeAxleFormat(axleTypes),
          tire_count: computeTireCount(axleTypes),
          spare_count: axle.spare_count,
          tire_positions: tirePositions as unknown as Prisma.InputJsonValue,
        },
      });
    }

    console.log(`  ${AXLE_SEED.length} axles seeded.`);
  }
}
