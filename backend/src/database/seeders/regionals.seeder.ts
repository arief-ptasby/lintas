import { PrismaClient } from '@prisma/client';
import { normalizeRegionalCode } from '../../modules/settings/regionals/utils/regional-normalize.util';
import { Seeder } from './run-seeder';

const REGIONALS = [
  {
    code: 'MOR-1',
    name: 'MOR I Pertamina',
    terminals: ['Terminal Medan Group', 'Terminal Kisaran', 'Terminal Dumai'],
  },
  {
    code: 'MOR-2',
    name: 'MOR II Pertamina',
    terminals: ['Terminal Kertapati', 'Terminal Panjang', 'Terminal Baturaja'],
  },
  {
    code: 'MOR-3',
    name: 'MOR III Pertamina',
    terminals: [
      'Terminal Plumpang',
      'Terminal Tanjung Gerem',
      'Terminal Cikampek',
      'Terminal Bandung Group',
    ],
  },
  {
    code: 'MOR-4',
    name: 'MOR IV Pertamina',
    terminals: ['Terminal Boyolali', 'Terminal Pengapon', 'Terminal Tegal', 'Terminal Maos'],
  },
  {
    code: 'MOR-5',
    name: 'MOR V Pertamina',
    terminals: ['Terminal Surabaya', 'Terminal Malang', 'Terminal Madiun', 'Terminal Tuban'],
  },
  {
    code: 'MOR-6',
    name: 'MOR VI Pertamina',
    terminals: ['Terminal Balikpapan', 'Terminal Banjarmasin', 'Terminal Samarinda'],
  },
];

export class RegionalSeeder implements Seeder {
  async run(prisma: PrismaClient): Promise<void> {
    console.log('Seeding regionals...');

    for (const item of REGIONALS) {
      const regional = await prisma.regional.upsert({
        where: { code: item.code },
        update: { name: item.name },
        create: {
          code: item.code,
          name: item.name,
        },
      });

      for (const terminalName of item.terminals) {
        const code = normalizeRegionalCode(terminalName);
        const name = terminalName.trim().replace(/\s+/g, ' ');

        await prisma.terminal.upsert({
          where: { code },
          update: {
            name,
            regional_id: regional.id,
            is_active: true,
          },
          create: {
            code,
            name,
            regional_id: regional.id,
          },
        });
      }
    }

    console.log('  Regionals seeded.');
  }
}

export async function seedRegionals(prisma: PrismaClient): Promise<void> {
  await new RegionalSeeder().run(prisma);
}
