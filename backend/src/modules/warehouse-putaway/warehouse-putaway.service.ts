import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, TireInventoryStatus } from '@prisma/client';
import { API_PATHS } from '../../common/constants/api-paths.constant';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { PrismaPaginationService } from '../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import {
  loadStagingZoneOrThrow,
  recordStorageMovement,
} from '../settings/warehouse-storage-zones/warehouse-storage-zone.util';
import { ExecuteWarehousePutawayDto, FindWarehousePutawayStagingDto } from './dto/warehouse-putaway.dto';

@Injectable()
export class WarehousePutawayService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
  ) {}

  findStagingBans(query: FindWarehousePutawayStagingDto) {
    const where: Prisma.InventoryBanWhereInput = {
      status: TireInventoryStatus.Gudang,
      warehouse_zone: { is_staging: true, is_active: true },
      ...(query.warehouse_id ? { warehouse_id: query.warehouse_id } : {}),
      ...(query.regional_id ? { warehouse: { regional_id: query.regional_id, is_active: true } } : {}),
      ...(query.q?.trim()
        ? {
            OR: [
              { serial_number: { contains: query.q.trim(), mode: 'insensitive' } },
              { brand: { contains: query.q.trim(), mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return this.pagination.paginate(
      this.prisma.inventoryBan,
      {
        where,
        orderBy: { serial_number: 'asc' },
        select: {
          id: true,
          serial_number: true,
          brand: true,
          condition: true,
          warehouse_id: true,
          warehouse_zone_id: true,
          warehouse: { select: { id: true, code: true, name: true } },
          warehouse_zone: {
            select: { id: true, code: true, name: true, capacity_current: true },
          },
          tire_size: { select: { size_code: true, dimension: true } },
        },
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.WAREHOUSE_PUTAWAY,
        entity: class StagingBanRow {},
      },
      query as Record<string, unknown>,
    );
  }

  async execute(dto: ExecuteWarehousePutawayDto, user: JwtPayload) {
    const targetZone = await this.prisma.warehouseStorageZone.findUnique({
      where: { id: dto.target_zone_id },
      select: {
        id: true,
        warehouse_id: true,
        is_staging: true,
        is_active: true,
        capacity_max: true,
        capacity_current: true,
        code: true,
        name: true,
      },
    });
    if (!targetZone?.is_active || targetZone.is_staging) {
      throw new BadRequestException('Zona tujuan tidak valid untuk putaway');
    }
    if (targetZone.warehouse_id !== dto.warehouse_id) {
      throw new BadRequestException('Zona tujuan harus pada gudang yang sama');
    }

    const staging = await loadStagingZoneOrThrow(this.prisma, dto.warehouse_id);
    const warnings: string[] = [];
    const projected = targetZone.capacity_current + dto.inventory_ban_ids.length;
    if (
      targetZone.capacity_max != null &&
      targetZone.capacity_max > 0 &&
      projected > targetZone.capacity_max
    ) {
      warnings.push(
        `Zona ${targetZone.code} akan melebihi kapasitas maksimum (${projected}/${targetZone.capacity_max})`,
      );
    }

    const uniqueIds = [...new Set(dto.inventory_ban_ids)];
    const bans = await this.prisma.inventoryBan.findMany({
      where: { id: { in: uniqueIds } },
      select: {
        id: true,
        serial_number: true,
        warehouse_id: true,
        warehouse_zone_id: true,
        status: true,
      },
    });
    if (bans.length !== uniqueIds.length) {
      throw new NotFoundException('Salah satu ban tidak ditemukan');
    }

    for (const ban of bans) {
      if (ban.status !== TireInventoryStatus.Gudang) {
        throw new BadRequestException(`Ban ${ban.serial_number} bukan status Gudang`);
      }
      if (ban.warehouse_id !== dto.warehouse_id || ban.warehouse_zone_id !== staging.id) {
        throw new BadRequestException(
          `Ban ${ban.serial_number} tidak berada di staging gudang ini`,
        );
      }
    }

    const notes = dto.notes?.trim() || 'Putaway dari staging ke zona';

    await this.prisma.$transaction(async (tx) => {
      for (const ban of bans) {
        await tx.inventoryBan.update({
          where: { id: ban.id },
          data: { warehouse_zone_id: targetZone.id },
        });

        await recordStorageMovement(tx, {
          warehouseId: dto.warehouse_id,
          zoneId: staging.id,
          inventoryBanId: ban.id,
          movementType: 'PUTAWAY',
          qtyDelta: -1,
          referenceType: 'putaway',
          notes,
          userId: user.sub,
        });

        await recordStorageMovement(tx, {
          warehouseId: dto.warehouse_id,
          zoneId: targetZone.id,
          inventoryBanId: ban.id,
          movementType: 'PUTAWAY',
          qtyDelta: 1,
          referenceType: 'putaway',
          notes,
          userId: user.sub,
        });
      }
    });

    const refreshedZone = await this.prisma.warehouseStorageZone.findUnique({
      where: { id: targetZone.id },
      select: {
        id: true,
        code: true,
        name: true,
        capacity_max: true,
        capacity_current: true,
      },
    });

    return {
      moved_count: bans.length,
      target_zone: refreshedZone,
      warnings,
    };
  }
}