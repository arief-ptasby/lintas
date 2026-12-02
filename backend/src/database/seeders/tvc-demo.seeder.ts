import { Prisma, PrismaClient, TireCondition, TireInventoryStatus, VehicleStatus } from '@prisma/client';
import {
  computeAxleFormat,
  computeTireCount,
  generateTirePositions,
} from '../../modules/settings/axles/utils/axle-position.util';
import { Seeder } from './run-seeder';

/**
 * Demo data for Tire Visual Check:
 * - Axle AXP-TVC (Single + Dual + 1 cadangan) with standard position names
 * - Vehicle MT-TVC-01 (ACTIVE)
 * - Inventory bans Terpasang on each axle position
 *
 * Safe to re-run (upsert by code / serial_number).
 */
export class TvcDemoSeeder implements Seeder {
  async run(prisma: PrismaClient): Promise<void> {
    console.log('Seeding TVC demo (mounted tires)...');

    const terminal = await prisma.terminal.findFirst({
      where: { is_active: true },
      orderBy: { id: 'asc' },
    });
    const company = await prisma.company.findFirst({
      where: { is_active: true },
      orderBy: { id: 'asc' },
    });
    const tireSize = await prisma.tireSize.findFirst({
      where: { is_active: true },
      orderBy: { id: 'asc' },
    });

    if (!terminal || !company || !tireSize) {
      console.log('  Skipped — need terminal, company, and tire size first.');
      return;
    }

    const warehouse =
      (await prisma.warehouse.findFirst({
        where: { is_active: true },
        orderBy: { id: 'asc' },
      })) ??
      (await prisma.warehouse.create({
        data: {
          code: 'WH-TVC',
          name: 'Gudang Demo TVC',
          regional_id: terminal.regional_id,
          terminal_id: terminal.id,
        },
      }));

    const axleTypes: Array<'Single' | 'Dual'> = ['Single', 'Dual'];
    const spareCount = 1;
    const tirePositions = generateTirePositions(axleTypes, spareCount);

    const axle = await prisma.axle.upsert({
      where: { code: 'AXP-TVC' },
      update: {
        description: 'Demo TVC — 1-2 + CAD1',
        vehicle_type: 'Truk',
        capacity_kl: '16',
        axle_count: axleTypes.length,
        spare_count: spareCount,
        axle_types: axleTypes,
        axle_format: computeAxleFormat(axleTypes),
        tire_count: computeTireCount(axleTypes),
        tire_positions: tirePositions as unknown as Prisma.InputJsonValue,
        is_active: true,
      },
      create: {
        code: 'AXP-TVC',
        description: 'Demo TVC — 1-2 + CAD1',
        vehicle_type: 'Truk',
        capacity_kl: '16',
        axle_count: axleTypes.length,
        spare_count: spareCount,
        axle_types: axleTypes,
        axle_format: computeAxleFormat(axleTypes),
        tire_count: computeTireCount(axleTypes),
        tire_positions: tirePositions as unknown as Prisma.InputJsonValue,
        is_active: true,
      },
    });

    const vehicle = await prisma.vehicle.upsert({
      where: { fleet_code: 'MT-TVC-01' },
      update: {
        plate_number: 'B 9999 TVC',
        regional_id: terminal.regional_id,
        terminal_id: terminal.id,
        company_id: company.id,
        ownership: 'Milik',
        mt_status: 'Aktif',
        odometer: 125000,
        axle_id: axle.id,
        capacity: '16',
        status: VehicleStatus.ACTIVE,
        is_active: true,
      },
      create: {
        fleet_code: 'MT-TVC-01',
        plate_number: 'B 9999 TVC',
        regional_id: terminal.regional_id,
        terminal_id: terminal.id,
        company_id: company.id,
        ownership: 'Milik',
        mt_status: 'Aktif',
        odometer: 125000,
        axle_id: axle.id,
        capacity: '16',
        status: VehicleStatus.ACTIVE,
        is_active: true,
      },
    });

    const brands = ['Bridgestone', 'Michelin', 'Goodyear', 'Dunlop'];
    let mounted = 0;

    for (let i = 0; i < tirePositions.length; i++) {
      const pos = tirePositions[i];
      const n = String(i + 1).padStart(2, '0');
      const serial = `BAN-TVC-${n}`;
      const emboss = `EMB-TVC-${n}`;

      await prisma.inventoryBan.upsert({
        where: { serial_number: serial },
        update: {
          emboss_number: emboss,
          brand: brands[i % brands.length],
          tire_size_id: tireSize.id,
          condition: TireCondition.Baru,
          status: TireInventoryStatus.Terpasang,
          warehouse_id: warehouse.id,
          vehicle_id: vehicle.id,
          tire_position: pos.name,
          odometer_km: 40_000 + i * 1500,
          mount_odometer_km: 80_000,
          mounted_at: new Date(),
          actual_rtd_mm: 12 - i * 0.3,
          actual_psi: 100 + i,
          last_inspection_at: null,
        },
        create: {
          serial_number: serial,
          emboss_number: emboss,
          brand: brands[i % brands.length],
          tire_size_id: tireSize.id,
          condition: TireCondition.Baru,
          status: TireInventoryStatus.Terpasang,
          warehouse_id: warehouse.id,
          vehicle_id: vehicle.id,
          tire_position: pos.name,
          odometer_km: 40_000 + i * 1500,
          mount_odometer_km: 80_000,
          mounted_at: new Date(),
          actual_rtd_mm: 12 - i * 0.3,
          actual_psi: 100 + i,
        },
      });
      mounted++;
    }

    console.log(
      `  Vehicle ${vehicle.fleet_code} + axle ${axle.code}: ${mounted} bans Terpasang (${tirePositions
        .map((p) => p.name)
        .join(', ')}).`,
    );
  }
}
