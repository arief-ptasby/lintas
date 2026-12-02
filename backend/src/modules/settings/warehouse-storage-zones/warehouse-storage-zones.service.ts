import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { API_PATHS } from '../../../common/constants/api-paths.constant';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { ensureStagingZone } from './warehouse-storage-zone.util';
import {
  CreateWarehouseStorageZoneDto,
  FindWarehouseStorageMovementsDto,
  FindWarehouseStorageZonesDto,
  UpdateWarehouseStorageZoneDto,
} from './dto/warehouse-storage-zone.dto';

@Injectable()
export class WarehouseStorageZonesService {
  private readonly zoneSelect = {
    id: true,
    warehouse_id: true,
    code: true,
    name: true,
    storage_type: true,
    is_staging: true,
    capacity_max: true,
    capacity_current: true,
    sort_order: true,
    is_active: true,
    notes: true,
    created_at: true,
    updated_at: true,
  } satisfies Prisma.WarehouseStorageZoneSelect;

  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: FindWarehouseStorageZonesDto) {
    await this.assertWarehouse(query.warehouse_id);

    const rows = await this.prisma.warehouseStorageZone.findMany({
      where: {
        warehouse_id: query.warehouse_id,
        ...(!query.show_inactive ? { is_active: true } : {}),
      },
      orderBy: [{ is_staging: 'desc' }, { sort_order: 'asc' }, { name: 'asc' }],
      select: this.zoneSelect,
    });

    return rows.map((row) => ({
      ...row,
      utilization_percent:
        row.capacity_max && row.capacity_max > 0
          ? Math.round((row.capacity_current / row.capacity_max) * 1000) / 10
          : null,
    }));
  }

  async findMovements(query: FindWarehouseStorageMovementsDto) {
    await this.findZone(query.zone_id);

    const page = query.page ?? 1;
    const perPage = Math.min(query.per_page ?? 20, 100);
    const skip = (page - 1) * perPage;

    const where: Prisma.WarehouseStorageMovementWhereInput = {
      warehouse_id: query.warehouse_id,
      zone_id: query.zone_id,
    };

    const [data, total] = await Promise.all([
      this.prisma.warehouseStorageMovement.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip,
        take: perPage,
        select: {
          id: true,
          movement_type: true,
          qty_delta: true,
          balance_after: true,
          notes: true,
          created_at: true,
          inventory_ban: {
            select: { id: true, serial_number: true },
          },
        },
      }),
      this.prisma.warehouseStorageMovement.count({ where }),
    ]);

    return {
      data,
      total,
      current_page: page,
      per_page: perPage,
      path: API_PATHS.SETTINGS.WAREHOUSE_STORAGE_ZONES,
    };
  }

  async create(dto: CreateWarehouseStorageZoneDto) {
    await this.assertWarehouse(dto.warehouse_id);

    const maxSort = await this.prisma.warehouseStorageZone.aggregate({
      where: { warehouse_id: dto.warehouse_id, is_staging: false },
      _max: { sort_order: true },
    });

    const code = await this.nextZoneCode(dto.warehouse_id, dto.storage_type);

    return this.prisma.warehouseStorageZone.create({
      data: {
        warehouse_id: dto.warehouse_id,
        code,
        name: dto.name.trim(),
        storage_type: dto.storage_type,
        is_staging: false,
        capacity_max: dto.capacity_max ?? null,
        sort_order: dto.sort_order ?? (maxSort._max.sort_order ?? 0) + 1,
        notes: dto.notes?.trim() || null,
      },
      select: this.zoneSelect,
    });
  }

  async update(id: number, dto: UpdateWarehouseStorageZoneDto) {
    const current = await this.findZone(id);
    if (current.is_staging) {
      throw new BadRequestException('Zona staging tidak dapat diubah melalui endpoint ini');
    }

    const data: Prisma.WarehouseStorageZoneUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.storage_type !== undefined) data.storage_type = dto.storage_type;
    if (dto.capacity_max !== undefined) data.capacity_max = dto.capacity_max;
    if (dto.sort_order !== undefined) data.sort_order = dto.sort_order;
    if (dto.notes !== undefined) data.notes = dto.notes?.trim() || null;

    return this.prisma.warehouseStorageZone.update({
      where: { id },
      data,
      select: this.zoneSelect,
    });
  }

  async remove(id: number) {
    const zone = await this.findZone(id);
    if (zone.is_staging) {
      throw new BadRequestException('Zona staging tidak dapat dinonaktifkan');
    }
    if (zone.capacity_current > 0) {
      throw new BadRequestException(
        `Zona masih berisi ${zone.capacity_current} ban. Kosongkan zona terlebih dahulu.`,
      );
    }

    return this.prisma.warehouseStorageZone.update({
      where: { id },
      data: { is_active: false },
      select: this.zoneSelect,
    });
  }

  async restore(id: number) {
    await this.findZone(id);
    return this.prisma.warehouseStorageZone.update({
      where: { id },
      data: { is_active: true },
      select: this.zoneSelect,
    });
  }

  async ensureStagingForWarehouse(warehouseId: number) {
    return ensureStagingZone(this.prisma, warehouseId);
  }

  private async findZone(id: number) {
    const zone = await this.prisma.warehouseStorageZone.findUnique({
      where: { id },
      select: this.zoneSelect,
    });
    if (!zone) throw new NotFoundException('Zona penyimpanan tidak ditemukan');
    return zone;
  }

  private async assertWarehouse(warehouseId: number) {
    const wh = await this.prisma.warehouse.findUnique({
      where: { id: warehouseId },
      select: { id: true, is_active: true },
    });
    if (!wh?.is_active) throw new NotFoundException('Gudang tidak ditemukan');
  }

  private async nextZoneCode(warehouseId: number, storageType: string) {
    const prefix = `Z-${storageType.split('_')[0].slice(0, 4).toUpperCase()}`;
    const last = await this.prisma.warehouseStorageZone.findFirst({
      where: { warehouse_id: warehouseId, code: { startsWith: prefix } },
      orderBy: { code: 'desc' },
      select: { code: true },
    });

    if (!last?.code) return `${prefix}-01`;

    const match = last.code.match(/-(\d+)$/);
    const next = match ? parseInt(match[1], 10) + 1 : 1;
    return `${prefix}-${String(next).padStart(2, '0')}`;
  }
}