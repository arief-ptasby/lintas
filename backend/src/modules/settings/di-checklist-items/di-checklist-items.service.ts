import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../core/prisma/prisma.service';
import {
  CreateDiChecklistItemDto,
  FindDiChecklistItemDto,
  UpdateDiChecklistItemDto,
} from './dto/di-checklist-item.dto';

@Injectable()
export class DiChecklistItemsService {
  private readonly itemSelect = {
    id: true,
    item_code: true,
    category_id: true,
    name: true,
    description: true,
    group_type: true,
    is_critical: true,
    sort_order: true,
    is_active: true,
    created_at: true,
    updated_at: true,
    category: {
      select: {
        id: true,
        code: true,
        name: true,
        is_active: true,
      },
    },
  } satisfies Prisma.DiChecklistItemSelect;

  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: FindDiChecklistItemDto) {
    const where: Prisma.DiChecklistItemWhereInput = {
      ...(!query.show_inactive ? { is_active: true } : {}),
      ...(query.category_id !== undefined ? { category_id: query.category_id } : {}),
      ...(query.group_type ? { group_type: query.group_type } : {}),
      ...(query.is_critical !== undefined ? { is_critical: query.is_critical } : {}),
      ...(query.q
        ? {
            OR: [
              { item_code: { contains: query.q, mode: 'insensitive' } },
              { name: { contains: query.q, mode: 'insensitive' } },
              { description: { contains: query.q, mode: 'insensitive' } },
              { group_type: { contains: query.q, mode: 'insensitive' } },
              {
                category: {
                  OR: [
                    { name: { contains: query.q, mode: 'insensitive' } },
                    { code: { contains: query.q, mode: 'insensitive' } },
                  ],
                },
              },
            ],
          }
        : {}),
    };

    return this.prisma.diChecklistItem.findMany({
      where,
      orderBy: [
        { category: { sort_order: 'asc' } },
        { category: { name: 'asc' } },
        { sort_order: 'asc' },
        { name: 'asc' },
      ],
      select: this.itemSelect,
    });
  }

  async findOne(id: number) {
    const item = await this.prisma.diChecklistItem.findUnique({
      where: { id },
      select: this.itemSelect,
    });

    if (!item) {
      throw new NotFoundException('DI checklist item not found');
    }

    return item;
  }

  /** Active categories with active items — for Daily Inspection forms. */
  async findGrouped() {
    const categories = await this.prisma.diChecklistCategory.findMany({
      where: { is_active: true },
      orderBy: [{ sort_order: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        code: true,
        name: true,
        sort_order: true,
        items: {
          where: { is_active: true },
          orderBy: [{ sort_order: 'asc' }, { name: 'asc' }],
          select: {
            item_code: true,
            name: true,
            description: true,
            group_type: true,
            is_critical: true,
            sort_order: true,
          },
        },
      },
    });

    const withItems = categories.filter((cat) => cat.items.length > 0);

    const by_category_name: Record<
      string,
      Array<{
        item_code: string;
        name: string;
        description: string | null;
        group_type: string | null;
        is_critical: boolean;
        sort_order: number;
      }>
    > = {};

    for (const cat of withItems) {
      by_category_name[cat.name] = cat.items;
    }

    return {
      categories: withItems.map(({ items, ...meta }) => ({ ...meta, items })),
      by_category_name,
    };
  }

  /** Item codes marked critical — for GO/NO GO logic in Daily Inspection. */
  async findCriticalItemCodes() {
    const items = await this.prisma.diChecklistItem.findMany({
      where: { is_active: true, is_critical: true },
      select: { item_code: true },
      orderBy: { item_code: 'asc' },
    });

    return items.map((item) => item.item_code);
  }

  async create(dto: CreateDiChecklistItemDto) {
    const category = await this.prisma.diChecklistCategory.findUnique({
      where: { id: dto.category_id },
      select: { id: true, is_active: true },
    });

    if (!category || !category.is_active) {
      throw new NotFoundException('DI checklist category not found or inactive');
    }

    const name = dto.name.trim();
    await this.assertUniqueActive(dto.category_id, name);

    const maxSortOrder = await this.prisma.diChecklistItem.aggregate({
      where: { category_id: dto.category_id },
      _max: { sort_order: true },
    });

    const itemCode = await this.nextItemCode();

    return this.prisma.diChecklistItem.create({
      data: {
        item_code: itemCode,
        category_id: dto.category_id,
        name,
        description: dto.description?.trim() || null,
        group_type: dto.group_type?.trim() || null,
        is_critical: dto.is_critical ?? false,
        sort_order: (maxSortOrder._max.sort_order ?? 0) + 1,
        is_active: true,
      },
      select: this.itemSelect,
    });
  }

  async update(id: number, dto: UpdateDiChecklistItemDto) {
    const current = await this.findOne(id);

    const categoryId = dto.category_id ?? current.category_id;
    const name = dto.name !== undefined ? dto.name.trim() : current.name;

    if (categoryId !== current.category_id || name !== current.name) {
      await this.assertUniqueActive(categoryId, name, id);
    }

    if (dto.category_id !== undefined && dto.category_id !== current.category_id) {
      const category = await this.prisma.diChecklistCategory.findUnique({
        where: { id: dto.category_id },
        select: { id: true, is_active: true },
      });
      if (!category || !category.is_active) {
        throw new NotFoundException('DI checklist category not found or inactive');
      }
    }

    const data: Prisma.DiChecklistItemUpdateInput = {};

    if (dto.category_id !== undefined) data.category = { connect: { id: dto.category_id } };
    if (dto.name !== undefined) data.name = name;
    if (dto.description !== undefined) data.description = dto.description?.trim() || null;
    if (dto.group_type !== undefined) data.group_type = dto.group_type?.trim() || null;
    if (dto.is_critical !== undefined) data.is_critical = dto.is_critical;
    if (dto.sort_order !== undefined) data.sort_order = dto.sort_order;

    return this.prisma.diChecklistItem.update({
      where: { id },
      data,
      select: this.itemSelect,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.diChecklistItem.update({
      where: { id },
      data: { is_active: false },
    });

    return { msg: 'ok' };
  }

  async restore(id: number) {
    const item = await this.prisma.diChecklistItem.findUnique({
      where: { id },
      select: { id: true, category_id: true, name: true, is_active: true },
    });

    if (!item) {
      throw new NotFoundException('DI checklist item not found');
    }

    await this.assertUniqueActive(item.category_id, item.name, id);

    return this.prisma.diChecklistItem.update({
      where: { id },
      data: { is_active: true },
      select: this.itemSelect,
    });
  }

  private async assertUniqueActive(categoryId: number, name: string, excludeId?: number) {
    const existing = await this.prisma.diChecklistItem.findFirst({
      where: {
        category_id: categoryId,
        name,
        is_active: true,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException('Item with this category and name already exists');
    }
  }

  private async nextItemCode(): Promise<string> {
    const last = await this.prisma.diChecklistItem.findFirst({
      where: { item_code: { startsWith: 'MDI-' } },
      orderBy: { item_code: 'desc' },
      select: { item_code: true },
    });

    return this.formatNextCode('MDI-', last?.item_code);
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