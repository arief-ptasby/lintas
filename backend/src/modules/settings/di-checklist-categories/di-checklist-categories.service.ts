import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../core/prisma/prisma.service';
import {
  CreateDiChecklistCategoryDto,
  FindDiChecklistCategoryDto,
  UpdateDiChecklistCategoryDto,
} from './dto/di-checklist-category.dto';

@Injectable()
export class DiChecklistCategoriesService {
  private readonly categorySelect = {
    id: true,
    code: true,
    name: true,
    description: true,
    sort_order: true,
    is_active: true,
    created_at: true,
    updated_at: true,
  } satisfies Prisma.DiChecklistCategorySelect;

  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: FindDiChecklistCategoryDto) {
    const where: Prisma.DiChecklistCategoryWhereInput = {
      ...(!query.show_inactive ? { is_active: true } : {}),
      ...(query.q
        ? {
            OR: [
              { code: { contains: query.q, mode: 'insensitive' } },
              { name: { contains: query.q, mode: 'insensitive' } },
              { description: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const rows = await this.prisma.diChecklistCategory.findMany({
      where,
      orderBy: [{ sort_order: 'asc' }, { name: 'asc' }],
      select: this.categorySelect,
    });

    const counts = await this.prisma.diChecklistItem.groupBy({
      by: ['category_id'],
      where: { is_active: true },
      _count: { _all: true },
    });

    const countMap = new Map(counts.map((row) => [row.category_id, row._count._all]));

    return rows.map((row) => ({
      ...row,
      active_item_count: countMap.get(row.id) ?? 0,
    }));
  }

  async findOne(id: number) {
    const category = await this.prisma.diChecklistCategory.findUnique({
      where: { id },
      select: this.categorySelect,
    });

    if (!category) {
      throw new NotFoundException('DI checklist category not found');
    }

    const activeItemCount = await this.prisma.diChecklistItem.count({
      where: { category_id: id, is_active: true },
    });

    return { ...category, active_item_count: activeItemCount };
  }

  async create(dto: CreateDiChecklistCategoryDto) {
    const name = dto.name.trim();
    await this.assertUniqueActiveName(name);

    const maxSort = await this.prisma.diChecklistCategory.aggregate({
      _max: { sort_order: true },
    });

    const code = await this.nextCategoryCode();

    return this.prisma.diChecklistCategory.create({
      data: {
        code,
        name,
        description: dto.description?.trim() || null,
        sort_order: dto.sort_order ?? (maxSort._max.sort_order ?? 0) + 1,
        is_active: true,
      },
      select: this.categorySelect,
    });
  }

  async update(id: number, dto: UpdateDiChecklistCategoryDto) {
    const current = await this.findOne(id);

    if (dto.name !== undefined) {
      const name = dto.name.trim();
      if (name !== current.name) {
        await this.assertUniqueActiveName(name, id);
      }
    }

    const data: Prisma.DiChecklistCategoryUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.description !== undefined) data.description = dto.description?.trim() || null;
    if (dto.sort_order !== undefined) data.sort_order = dto.sort_order;

    return this.prisma.diChecklistCategory.update({
      where: { id },
      data,
      select: this.categorySelect,
    });
  }

  async remove(id: number) {
    // Soft delete only (Daily Inspection transaksi — validasi historis ditunda).
    await this.findOne(id);

    const activeItemCount = await this.prisma.diChecklistItem.count({
      where: { category_id: id, is_active: true },
    });

    if (activeItemCount > 0) {
      throw new BadRequestException(
        `Kategori masih memiliki ${activeItemCount} item aktif. Nonaktifkan item terlebih dahulu.`,
      );
    }

    return this.prisma.diChecklistCategory.update({
      where: { id },
      data: { is_active: false },
      select: this.categorySelect,
    });
  }

  async restore(id: number) {
    const category = await this.prisma.diChecklistCategory.findUnique({
      where: { id },
      select: { id: true, name: true, is_active: true },
    });

    if (!category) {
      throw new NotFoundException('DI checklist category not found');
    }

    await this.assertUniqueActiveName(category.name, id);

    return this.prisma.diChecklistCategory.update({
      where: { id },
      data: { is_active: true },
      select: this.categorySelect,
    });
  }

  private async assertUniqueActiveName(name: string, excludeId?: number) {
    const existing = await this.prisma.diChecklistCategory.findFirst({
      where: {
        name,
        is_active: true,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException('Category with this name already exists');
    }
  }

  private async nextCategoryCode(): Promise<string> {
    const last = await this.prisma.diChecklistCategory.findFirst({
      where: { code: { startsWith: 'MDC-' } },
      orderBy: { code: 'desc' },
      select: { code: true },
    });

    return this.formatNextCode('MDC-', last?.code);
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