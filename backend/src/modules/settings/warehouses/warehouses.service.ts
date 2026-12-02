import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { API_PATHS } from '../../../common/constants/api-paths.constant';
import { PrismaPaginationService } from '../../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { ensureStagingZone } from '../warehouse-storage-zones/warehouse-storage-zone.util';
import { CreateWarehouseDto, FindWarehouseDto, UpdateWarehouseDto } from './dto/warehouse.dto';
import { Warehouse, WarehouseDetail } from './entities/warehouse.entity';

@Injectable()
export class WarehousesService {
  private readonly warehouseSelect = {
    id: true,
    code: true,
    name: true,
    address: true,
    capacity_tire: true,
    storage_type: true,
    regional_id: true,
    terminal_id: true,
    is_active: true,
    created_at: true,
    updated_at: true,
    regional: {
      select: { id: true, code: true, name: true },
    },
    terminal: {
      select: { id: true, code: true, name: true },
    },
  } satisfies Prisma.WarehouseSelect;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
  ) {}

  findAll(query: FindWarehouseDto) {
    const where: Prisma.WarehouseWhereInput = {
      is_active: true,
      ...(query.regional_id ? { regional_id: query.regional_id } : {}),
      ...(query.terminal_id ? { terminal_id: query.terminal_id } : {}),
      ...(query.q
        ? {
            OR: [
              { code: { contains: query.q, mode: 'insensitive' } },
              { name: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return this.pagination.paginate(
      this.prisma.warehouse,
      {
        where,
        orderBy: { name: 'asc' },
        select: this.warehouseSelect,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.SETTINGS.WAREHOUSES,
        entity: Warehouse,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(id: number) {
    const warehouse = await this.prisma.warehouse.findUnique({
      where: { id },
      select: this.warehouseSelect,
    });

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    return warehouse satisfies WarehouseDetail;
  }

  async create(dto: CreateWarehouseDto) {
    const code = dto.code.trim().toUpperCase();
    await this.assertCodeUnique(code);
    await this.validateRegionalTerminal(dto.regional_id, dto.terminal_id);

    return this.prisma.$transaction(async (tx) => {
      const warehouse = await tx.warehouse.create({
        data: {
          code,
          name: dto.name.trim(),
          address: dto.address?.trim() || null,
          capacity_tire: dto.capacity_tire ?? null,
          storage_type: dto.storage_type ?? null,
          regional_id: dto.regional_id,
          terminal_id: dto.terminal_id,
          is_active: dto.is_active ?? true,
        },
        select: this.warehouseSelect,
      });

      await ensureStagingZone(tx, warehouse.id);
      return warehouse;
    });
  }

  async update(id: number, dto: UpdateWarehouseDto) {
    const current = await this.findOne(id);

    if (dto.code !== undefined) {
      const code = dto.code.trim().toUpperCase();
      if (code !== current.code) {
        await this.assertCodeUnique(code, id);
      }
    }

    const regionalId = dto.regional_id ?? current.regional_id;
    const terminalId = dto.terminal_id ?? current.terminal_id;

    if (dto.regional_id !== undefined || dto.terminal_id !== undefined) {
      await this.validateRegionalTerminal(regionalId, terminalId);
    }

    const data: Prisma.WarehouseUpdateInput = {};

    if (dto.code !== undefined) data.code = dto.code.trim().toUpperCase();
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.address !== undefined) data.address = dto.address?.trim() || null;
    if (dto.capacity_tire !== undefined) data.capacity_tire = dto.capacity_tire;
    if (dto.storage_type !== undefined) data.storage_type = dto.storage_type;
    if (dto.regional_id !== undefined) data.regional = { connect: { id: dto.regional_id } };
    if (dto.terminal_id !== undefined) data.terminal = { connect: { id: dto.terminal_id } };
    if (dto.is_active !== undefined) data.is_active = dto.is_active;

    return this.prisma.warehouse.update({
      where: { id },
      data,
      select: this.warehouseSelect,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.warehouse.update({
      where: { id },
      data: { is_active: false },
    });

    return { msg: 'ok' };
  }

  private async assertCodeUnique(code: string, excludeId?: number) {
    const existing = await this.prisma.warehouse.findUnique({
      where: { code },
      select: { id: true },
    });

    if (existing && existing.id !== excludeId) {
      throw new ConflictException('Warehouse code already exists');
    }
  }

  private async validateRegionalTerminal(regionalId: number, terminalId: number) {
    const terminal = await this.prisma.terminal.findUnique({
      where: { id: terminalId },
      select: { regional_id: true, is_active: true },
    });

    if (!terminal || !terminal.is_active) {
      throw new ConflictException('Terminal not found');
    }

    if (terminal.regional_id !== regionalId) {
      throw new ConflictException('Terminal does not belong to the selected regional');
    }

    const regional = await this.prisma.regional.findUnique({
      where: { id: regionalId },
      select: { is_active: true },
    });

    if (!regional || !regional.is_active) {
      throw new ConflictException('Regional not found');
    }
  }
}
