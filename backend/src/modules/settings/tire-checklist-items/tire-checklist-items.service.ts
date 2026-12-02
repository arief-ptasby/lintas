import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../core/prisma/prisma.service';
import {
  CreateTireChecklistItemDto,
  FindTireChecklistItemDto,
  UpdateTireChecklistItemDto,
} from './dto/tire-checklist-item.dto';
import { mapTirePositionToAxle } from './utils/tire-position.util';

@Injectable()
export class TireChecklistItemsService {
  private readonly itemSelect = {
    id: true,
    item_code: true,
    axle_position: true,
    tire_position: true,
    component: true,
    description: true,
    is_critical: true,
    is_active: true,
    created_at: true,
    updated_at: true,
  } satisfies Prisma.TireChecklistItemSelect;

  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: FindTireChecklistItemDto) {
    const where: Prisma.TireChecklistItemWhereInput = {
      ...(!query.show_inactive ? { is_active: true } : {}),
      ...(query.tire_position ? { tire_position: query.tire_position } : {}),
      ...(query.component ? { component: query.component } : {}),
      ...(query.is_critical !== undefined ? { is_critical: query.is_critical } : {}),
      ...(query.q
        ? {
            OR: [
              { item_code: { contains: query.q, mode: 'insensitive' } },
              { tire_position: { contains: query.q, mode: 'insensitive' } },
              { component: { contains: query.q, mode: 'insensitive' } },
              { description: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return this.prisma.tireChecklistItem.findMany({
      where,
      orderBy: [{ axle_position: 'asc' }, { component: 'asc' }],
      select: this.itemSelect,
    });
  }

  async findOne(id: number) {
    const item = await this.prisma.tireChecklistItem.findUnique({
      where: { id },
      select: this.itemSelect,
    });

    if (!item) {
      throw new NotFoundException('Tire checklist item not found');
    }

    return item;
  }

  /** Active items grouped by tire position — for Tire Visual Check forms. */
  async findGrouped() {
    const items = await this.prisma.tireChecklistItem.findMany({
      where: { is_active: true },
      orderBy: [{ axle_position: 'asc' }, { component: 'asc' }],
      select: {
        item_code: true,
        tire_position: true,
        component: true,
        description: true,
        is_critical: true,
        axle_position: true,
      },
    });

    const grouped: Record<
      string,
      Array<{
        item_code: string;
        component: string;
        description: string | null;
        is_critical: boolean;
        axle_position: number;
      }>
    > = {};

    for (const item of items) {
      if (!grouped[item.tire_position]) {
        grouped[item.tire_position] = [];
      }
      grouped[item.tire_position].push({
        item_code: item.item_code,
        component: item.component,
        description: item.description,
        is_critical: item.is_critical,
        axle_position: item.axle_position,
      });
    }

    return grouped;
  }

  async create(dto: CreateTireChecklistItemDto) {
    const tirePosition = dto.tire_position.trim().toUpperCase();
    const component = dto.component.trim();

    await this.assertUniqueActive(tirePosition, component);

    const itemCode = await this.nextItemCode();

    return this.prisma.tireChecklistItem.create({
      data: {
        item_code: itemCode,
        axle_position: mapTirePositionToAxle(tirePosition),
        tire_position: tirePosition,
        component,
        description: dto.description?.trim() || null,
        is_critical: dto.is_critical ?? false,
        is_active: true,
      },
      select: this.itemSelect,
    });
  }

  async update(id: number, dto: UpdateTireChecklistItemDto) {
    const current = await this.findOne(id);

    const tirePosition =
      dto.tire_position !== undefined ? dto.tire_position.trim().toUpperCase() : current.tire_position;
    const component = dto.component !== undefined ? dto.component.trim() : current.component;

    if (tirePosition !== current.tire_position || component !== current.component) {
      await this.assertUniqueActive(tirePosition, component, id);
    }

    const data: Prisma.TireChecklistItemUpdateInput = {};

    if (dto.tire_position !== undefined) {
      data.tire_position = tirePosition;
      data.axle_position = mapTirePositionToAxle(tirePosition);
    }
    if (dto.component !== undefined) data.component = component;
    if (dto.description !== undefined) data.description = dto.description?.trim() || null;
    if (dto.is_critical !== undefined) data.is_critical = dto.is_critical;

    return this.prisma.tireChecklistItem.update({
      where: { id },
      data,
      select: this.itemSelect,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.tireChecklistItem.update({
      where: { id },
      data: { is_active: false },
    });

    return { msg: 'ok' };
  }

  async restore(id: number) {
    const item = await this.prisma.tireChecklistItem.findUnique({
      where: { id },
      select: { id: true, tire_position: true, component: true },
    });

    if (!item) {
      throw new NotFoundException('Tire checklist item not found');
    }

    await this.assertUniqueActive(item.tire_position, item.component, id);

    return this.prisma.tireChecklistItem.update({
      where: { id },
      data: { is_active: true },
      select: this.itemSelect,
    });
  }

  private async assertUniqueActive(tirePosition: string, component: string, excludeId?: number) {
    const existing = await this.prisma.tireChecklistItem.findFirst({
      where: {
        tire_position: tirePosition,
        component,
        is_active: true,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException('Item with this tire position and component already exists');
    }
  }

  private async nextItemCode(): Promise<string> {
    const last = await this.prisma.tireChecklistItem.findFirst({
      where: { item_code: { startsWith: 'MDB-' } },
      orderBy: { item_code: 'desc' },
      select: { item_code: true },
    });

    return this.formatNextCode('MDB-', last?.item_code);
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
