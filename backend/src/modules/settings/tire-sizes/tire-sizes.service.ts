import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { API_PATHS } from '../../../common/constants/api-paths.constant';
import { PrismaPaginationService } from '../../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { CreateTireSizeDto, FindTireSizeDto, UpdateTireSizeDto } from './dto/tire-size.dto';
import { TireSize } from './entities/tire-size.entity';

@Injectable()
export class TireSizesService {
  private readonly tireSizeSelect = {
    id: true,
    size_code: true,
    dimension: true,
    notes: true,
    is_active: true,
    created_at: true,
    updated_at: true,
  } satisfies Prisma.TireSizeSelect;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
  ) {}

  findAll(query: FindTireSizeDto) {
    const where: Prisma.TireSizeWhereInput = {
      ...(!query.show_inactive ? { is_active: true } : {}),
      ...(query.q
        ? {
            OR: [
              { size_code: { contains: query.q, mode: 'insensitive' } },
              { dimension: { contains: query.q, mode: 'insensitive' } },
              { notes: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return this.pagination.paginate(
      this.prisma.tireSize,
      {
        where,
        orderBy: { dimension: 'asc' },
        select: this.tireSizeSelect,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.SETTINGS.TIRE_SIZES,
        entity: TireSize,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(id: number) {
    const tireSize = await this.prisma.tireSize.findUnique({
      where: { id },
      select: this.tireSizeSelect,
    });

    if (!tireSize) {
      throw new NotFoundException('Tire size not found');
    }

    return tireSize;
  }

  async create(dto: CreateTireSizeDto) {
    const dimension = dto.dimension.trim();
    await this.assertDimensionUnique(dimension);

    const sizeCode = await this.nextSizeCode();

    return this.prisma.tireSize.create({
      data: {
        size_code: sizeCode,
        dimension,
        notes: dto.notes?.trim() || null,
        is_active: dto.is_active ?? true,
      },
      select: this.tireSizeSelect,
    });
  }

  async update(id: number, dto: UpdateTireSizeDto) {
    const current = await this.findOne(id);

    if (dto.dimension !== undefined) {
      const dimension = dto.dimension.trim();
      if (dimension !== current.dimension) {
        await this.assertDimensionUnique(dimension, id);
      }
    }

    const data: Prisma.TireSizeUpdateInput = {};

    if (dto.dimension !== undefined) data.dimension = dto.dimension.trim();
    if (dto.notes !== undefined) data.notes = dto.notes?.trim() || null;
    if (dto.is_active !== undefined) data.is_active = dto.is_active;

    return this.prisma.tireSize.update({
      where: { id },
      data,
      select: this.tireSizeSelect,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.tireSize.delete({ where: { id } });
    return { msg: 'ok' };
  }

  async restore(id: number) {
    const tireSize = await this.prisma.tireSize.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!tireSize) {
      throw new NotFoundException('Tire size not found');
    }

    return this.prisma.tireSize.update({
      where: { id },
      data: { is_active: true },
      select: this.tireSizeSelect,
    });
  }

  private async assertDimensionUnique(dimension: string, excludeId?: number) {
    const existing = await this.prisma.tireSize.findUnique({
      where: { dimension },
      select: { id: true },
    });

    if (existing && existing.id !== excludeId) {
      throw new ConflictException('Tire dimension already exists');
    }
  }

  private async nextSizeCode(): Promise<string> {
    const last = await this.prisma.tireSize.findFirst({
      where: { size_code: { startsWith: 'TS-' } },
      orderBy: { size_code: 'desc' },
      select: { size_code: true },
    });

    return this.formatNextCode('TS-', last?.size_code);
  }

  private formatNextCode(prefix: string, lastCode?: string | null): string {
    if (!lastCode) {
      return `${prefix}001`;
    }

    const match = lastCode.match(new RegExp(`^${prefix.replace('-', '\\-')}(\\d+)$`));
    if (match) {
      const next = parseInt(match[1], 10) + 1;
      return `${prefix}${String(next).padStart(3, '0')}`;
    }

    return `${prefix}001`;
  }
}
