import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, TireInventoryStatus } from '@prisma/client';
import { API_PATHS } from '../../common/constants/api-paths.constant';
import { PrismaPaginationService } from '../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import {
  CreateInventoryBanDto,
  FindInventoryBanDto,
  UpdateInventoryBanDto,
} from './dto/inventory-ban.dto';
import { InventoryBan, InventoryBanDetail } from './entities/inventory-ban.entity';

@Injectable()
export class InventoryBansService {
  private readonly tireSizeSelect = {
    id: true,
    size_code: true,
    dimension: true,
  } satisfies Prisma.TireSizeSelect;

  private readonly warehouseSelect = {
    id: true,
    code: true,
    name: true,
    regional: { select: { id: true, code: true, name: true } },
    terminal: { select: { id: true, code: true, name: true } },
  } satisfies Prisma.WarehouseSelect;

  private readonly vehicleSelect = {
    id: true,
    fleet_code: true,
  } satisfies Prisma.VehicleSelect;

  private readonly inventoryBanSelect = {
    id: true,
    serial_number: true,
    emboss_number: true,
    brand: true,
    tire_size_id: true,
    condition: true,
    status: true,
    warehouse_id: true,
    vehicle_id: true,
    tire_position: true,
    odometer_km: true,
    manual_odometer_km: true,
    retread_count: true,
    mount_odometer_km: true,
    mounted_at: true,
    actual_rtd_mm: true,
    actual_psi: true,
    last_inspection_at: true,
    created_at: true,
    updated_at: true,
    tire_size: { select: this.tireSizeSelect },
    warehouse: { select: this.warehouseSelect },
    vehicle: { select: this.vehicleSelect },
  } satisfies Prisma.InventoryBanSelect;

  private readonly transactionLogSelect = {
    id: true,
    transaction_type: true,
    tire_position: true,
    odometer: true,
    transaction_at: true,
    user_name: true,
    user_email: true,
    notes: true,
    vehicle: { select: this.vehicleSelect },
  } satisfies Prisma.TireTransactionLogSelect;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
  ) {}

  findAll(query: FindInventoryBanDto) {
    const fleetCode = query.fleet_code?.trim().toUpperCase();
    const tirePosition = query.tire_position?.trim().toUpperCase();

    const where: Prisma.InventoryBanWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.condition ? { condition: query.condition } : {}),
      ...(query.warehouse_id ? { warehouse_id: query.warehouse_id } : {}),
      ...(query.regional_id ? { warehouse: { regional_id: query.regional_id } } : {}),
      ...(fleetCode ? { vehicle: { fleet_code: fleetCode } } : {}),
      ...(tirePosition ? { tire_position: tirePosition } : {}),
      ...(query.q?.trim()
        ? {
            OR: [
              { serial_number: { contains: query.q.trim(), mode: 'insensitive' } },
              { emboss_number: { contains: query.q.trim(), mode: 'insensitive' } },
              { brand: { contains: query.q.trim(), mode: 'insensitive' } },
              { vehicle: { fleet_code: { contains: query.q.trim(), mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    return this.pagination.paginate(
      this.prisma.inventoryBan,
      {
        where,
        orderBy: { created_at: 'desc' },
        select: this.inventoryBanSelect,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.INVENTORY_BANS,
        entity: InventoryBan,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(id: number) {
    const ban = await this.prisma.inventoryBan.findUnique({
      where: { id },
      select: {
        ...this.inventoryBanSelect,
        transaction_logs: {
          select: this.transactionLogSelect,
          orderBy: { transaction_at: 'desc' },
        },
      },
    });

    if (!ban) {
      throw new NotFoundException('Inventory ban not found');
    }

    return ban as InventoryBanDetail;
  }

  async create(dto: CreateInventoryBanDto) {
    const serialNumber = this.normalizeCode(dto.serial_number);
    const embossNumber = this.normalizeCode(dto.emboss_number);

    await this.assertSerialUnique(serialNumber);
    await this.assertEmbossUnique(embossNumber);
    await this.validateTireSize(dto.tire_size_id);
    await this.validateWarehouse(dto.warehouse_id);

    return this.prisma.inventoryBan.create({
      data: {
        serial_number: serialNumber,
        emboss_number: embossNumber,
        brand: dto.brand.trim(),
        tire_size_id: dto.tire_size_id,
        condition: dto.condition,
        status: dto.status,
        warehouse_id: dto.warehouse_id,
        vehicle_id: null,
        tire_position: null,
        odometer_km: 0,
        manual_odometer_km: 0,
        retread_count: 0,
      },
      select: this.inventoryBanSelect,
    });
  }

  async update(id: number, dto: UpdateInventoryBanDto) {
    const current = await this.findOne(id);

    if (dto.serial_number !== undefined) {
      const serialNumber = this.normalizeCode(dto.serial_number);
      if (serialNumber !== current.serial_number) {
        await this.assertSerialUnique(serialNumber, id);
      }
    }

    if (dto.emboss_number !== undefined) {
      const embossNumber = this.normalizeCode(dto.emboss_number);
      if (embossNumber !== current.emboss_number) {
        await this.assertEmbossUnique(embossNumber, id);
      }
    }

    if (dto.tire_size_id !== undefined) {
      await this.validateTireSize(dto.tire_size_id);
    }

    if (dto.warehouse_id !== undefined) {
      await this.validateWarehouse(dto.warehouse_id);
    }

    const data: Prisma.InventoryBanUpdateInput = {};

    if (dto.serial_number !== undefined) data.serial_number = this.normalizeCode(dto.serial_number);
    if (dto.emboss_number !== undefined) data.emboss_number = this.normalizeCode(dto.emboss_number);
    if (dto.brand !== undefined) data.brand = dto.brand.trim();
    if (dto.tire_size_id !== undefined) data.tire_size = { connect: { id: dto.tire_size_id } };
    if (dto.condition !== undefined) data.condition = dto.condition;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.warehouse_id !== undefined) data.warehouse = { connect: { id: dto.warehouse_id } };

    return this.prisma.inventoryBan.update({
      where: { id },
      data,
      select: this.inventoryBanSelect,
    });
  }

  async remove(id: number) {
    const ban = await this.findOne(id);

    if (ban.status === TireInventoryStatus.Terpasang) {
      throw new ConflictException(
        'Ban yang sedang Terpasang tidak boleh dihapus. Lepas terlebih dahulu.',
      );
    }

    await this.prisma.inventoryBan.delete({ where: { id } });

    return { msg: 'ok' };
  }

  private normalizeCode(value: string): string {
    return value.trim().toUpperCase();
  }

  private async assertSerialUnique(serialNumber: string, excludeId?: number) {
    const existing = await this.prisma.inventoryBan.findUnique({
      where: { serial_number: serialNumber },
      select: { id: true },
    });

    if (existing && existing.id !== excludeId) {
      throw new ConflictException('Nomor Seri ini sudah terdaftar di inventory.');
    }
  }

  private async assertEmbossUnique(embossNumber: string, excludeId?: number) {
    const existing = await this.prisma.inventoryBan.findUnique({
      where: { emboss_number: embossNumber },
      select: { id: true },
    });

    if (existing && existing.id !== excludeId) {
      throw new ConflictException('Nomor Embos ini sudah terdaftar di inventory.');
    }
  }

  private async validateTireSize(tireSizeId: number) {
    const tireSize = await this.prisma.tireSize.findUnique({
      where: { id: tireSizeId },
      select: { is_active: true },
    });

    if (!tireSize || !tireSize.is_active) {
      throw new ConflictException('Ukuran ban tidak ditemukan');
    }
  }

  private async validateWarehouse(warehouseId: number) {
    const warehouse = await this.prisma.warehouse.findUnique({
      where: { id: warehouseId },
      select: { is_active: true },
    });

    if (!warehouse || !warehouse.is_active) {
      throw new ConflictException('Gudang tidak ditemukan');
    }
  }
}
