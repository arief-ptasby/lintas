import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { API_PATHS } from '../../../common/constants/api-paths.constant';
import { PrismaPaginationService } from '../../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../../core/prisma/prisma.service';
import {
  AddAxlePositionDto,
  CreateAxleDto,
  FindAxleDto,
  UpdateAxleDto,
} from './dto/axle.dto';
import { Axle } from './entities/axle.entity';
import {
  AxleType,
  computeAxleFormat,
  computeTireCount,
  generateTirePositions,
  isAxleStructureChanged,
  mergeTirePositions,
  TirePosition,
} from './utils/axle-position.util';

@Injectable()
export class AxlesService {
  private readonly axleSelect = {
    id: true,
    code: true,
    description: true,
    vehicle_type: true,
    capacity_kl: true,
    axle_count: true,
    spare_count: true,
    axle_types: true,
    axle_format: true,
    tire_count: true,
    tire_positions: true,
    is_active: true,
    created_at: true,
    updated_at: true,
  } satisfies Prisma.AxleSelect;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
  ) {}

  findAll(query: FindAxleDto) {
    const where: Prisma.AxleWhereInput = {
      is_active: true,
      ...(query.q ? { code: { contains: query.q, mode: 'insensitive' } } : {}),
    };

    return this.pagination.paginate(
      this.prisma.axle,
      {
        where,
        orderBy: { created_at: 'desc' },
        select: this.axleSelect,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.SETTINGS.AXLES,
        entity: Axle,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(id: number) {
    const axle = await this.prisma.axle.findUnique({
      where: { id },
      select: this.axleSelect,
    });

    if (!axle) {
      throw new NotFoundException('Axle not found');
    }

    const vehicleCount = await this.prisma.vehicle.count({ where: { axle_id: id } });

    return {
      ...axle,
      axle_types: axle.axle_types as string[],
      tire_positions: axle.tire_positions as { name: string; type: string }[],
      vehicle_count: vehicleCount,
    };
  }

  async create(dto: CreateAxleDto) {
    const code = dto.code.trim().toUpperCase();
    await this.assertCodeUnique(code);

    const axleTypes = dto.axle_types as AxleType[];
    this.assertAxleTypesMatchCount(dto.axle_count, axleTypes);
    const spareCount = dto.spare_count ?? 1;
    const tirePositions = generateTirePositions(axleTypes, spareCount);

    return this.prisma.axle.create({
      data: {
        code,
        description: dto.description?.trim() || null,
        vehicle_type: dto.vehicle_type?.trim() || null,
        capacity_kl: dto.capacity_kl?.trim() || null,
        axle_count: dto.axle_count,
        spare_count: spareCount,
        axle_types: axleTypes,
        axle_format: computeAxleFormat(axleTypes),
        tire_count: computeTireCount(axleTypes),
        tire_positions: tirePositions as unknown as Prisma.InputJsonValue,
        is_active: true,
      },
      select: this.axleSelect,
    });
  }

  async update(id: number, dto: UpdateAxleDto) {
    const current = await this.findOne(id);
    const currentAxleTypes = current.axle_types as AxleType[];
    const currentPositions = current.tire_positions as unknown as TirePosition[];

    const nextAxleCount = dto.axle_count ?? current.axle_count;
    const nextAxleTypes = (dto.axle_types ?? currentAxleTypes) as AxleType[];
    this.assertAxleTypesMatchCount(nextAxleCount, nextAxleTypes);
    const nextSpareCount = dto.spare_count ?? current.spare_count;
    const structureChanged = isAxleStructureChanged(currentAxleTypes, nextAxleTypes);
    const regenerate = dto.regenerate_positions === true || structureChanged;

    let nextCode = current.code;
    if (dto.code !== undefined) {
      nextCode = dto.code.trim().toUpperCase();
      if (nextCode !== current.code) {
        await this.assertCodeUnique(nextCode, id);
      }
    }

    const tirePositions = mergeTirePositions(
      currentPositions,
      nextAxleTypes,
      nextSpareCount,
      regenerate,
    );

    const updated = await this.prisma.axle.update({
      where: { id },
      data: {
        code: nextCode,
        description: dto.description !== undefined ? dto.description?.trim() || null : undefined,
        vehicle_type: dto.vehicle_type !== undefined ? dto.vehicle_type?.trim() || null : undefined,
        capacity_kl:
          dto.capacity_kl !== undefined ? dto.capacity_kl.trim() || null : undefined,
        axle_count: nextAxleCount,
        spare_count: nextSpareCount,
        axle_types: nextAxleTypes,
        axle_format: computeAxleFormat(nextAxleTypes),
        tire_count: computeTireCount(nextAxleTypes),
        tire_positions: tirePositions as unknown as Prisma.InputJsonValue,
      },
      select: this.axleSelect,
    });

    return updated;
  }

  async addPosition(id: number, dto: AddAxlePositionDto) {
    const axle = await this.findOne(id);
    const positions = [...(axle.tire_positions as unknown as TirePosition[])];
    const name = dto.name.trim().toUpperCase();

    if (positions.some((pos) => pos.name === name)) {
      throw new ConflictException('Tire position already exists');
    }

    positions.push({ name, type: dto.type });

    return this.prisma.axle.update({
      where: { id },
      data: {
        tire_positions: positions as unknown as Prisma.InputJsonValue,
        tire_count: axle.tire_count + 1,
      },
      select: this.axleSelect,
    });
  }

  async removePosition(id: number, name: string) {
    const axle = await this.findOne(id);
    const positions = axle.tire_positions as unknown as TirePosition[];
    const filtered = positions.filter((pos) => pos.name !== name);

    if (filtered.length === positions.length) {
      throw new NotFoundException('Tire position not found');
    }

    return this.prisma.axle.update({
      where: { id },
      data: {
        tire_positions: filtered as unknown as Prisma.InputJsonValue,
        tire_count: Math.max(0, axle.tire_count - 1),
      },
      select: this.axleSelect,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    const vehicleCount = await this.prisma.vehicle.count({ where: { axle_id: id } });
    if (vehicleCount > 0) {
      throw new ConflictException('Axle is assigned to vehicles');
    }

    await this.prisma.axle.delete({ where: { id } });
    return { msg: 'ok' };
  }

  private assertAxleTypesMatchCount(axleCount: number, axleTypes: AxleType[]) {
    if (axleTypes.length !== axleCount) {
      throw new BadRequestException(
        `Jumlah tipe sumbu (${axleTypes.length}) harus sama dengan jumlah sumbu (${axleCount})`,
      );
    }
  }

  private async assertCodeUnique(code: string, excludeId?: number) {
    const existing = await this.prisma.axle.findUnique({
      where: { code },
      select: { id: true },
    });

    if (existing && existing.id !== excludeId) {
      throw new ConflictException('Axle code already exists');
    }
  }
}
