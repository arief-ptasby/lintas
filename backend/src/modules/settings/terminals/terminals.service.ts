import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { API_PATHS } from '../../../common/constants/api-paths.constant';
import { PrismaPaginationService } from '../../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { normalizeRegionalCode } from '../regionals/utils/regional-normalize.util';
import { CreateTerminalDto, FindTerminalDto, UpdateTerminalDto } from './dto/terminal.dto';
import { Terminal, TerminalDetail } from './entities/terminal.entity';

@Injectable()
export class TerminalsService {
  private readonly terminalSelect = {
    id: true,
    code: true,
    name: true,
    regional_id: true,
    is_active: true,
    created_at: true,
    updated_at: true,
    regional: {
      select: { id: true, code: true, name: true },
    },
  } satisfies Prisma.TerminalSelect;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
  ) {}

  findAll(query: FindTerminalDto) {
    const where: Prisma.TerminalWhereInput = {
      is_active: true,
      ...(query.regional_id ? { regional_id: query.regional_id } : {}),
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
      this.prisma.terminal,
      {
        where,
        orderBy: { name: 'asc' },
        select: this.terminalSelect,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.SETTINGS.TERMINALS,
        entity: Terminal,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(id: number) {
    const terminal = await this.prisma.terminal.findUnique({
      where: { id },
      select: this.terminalSelect,
    });

    if (!terminal) {
      throw new NotFoundException('Terminal not found');
    }

    const [userCount, vehicleCount] = await Promise.all([
      this.prisma.user.count({ where: { terminal_id: id } }),
      this.prisma.vehicle.count({ where: { terminal_id: id } }),
    ]);

    return {
      ...terminal,
      user_count: userCount,
      vehicle_count: vehicleCount,
    } satisfies TerminalDetail;
  }

  async create(dto: CreateTerminalDto) {
    const code = normalizeRegionalCode(dto.code);
    await this.assertCodeUnique(code);
    await this.assertRegionalExists(dto.regional_id);

    return this.prisma.terminal.create({
      data: {
        code,
        name: dto.name.trim(),
        regional_id: dto.regional_id,
        is_active: dto.is_active ?? true,
      },
      select: this.terminalSelect,
    });
  }

  async update(id: number, dto: UpdateTerminalDto) {
    await this.findOne(id);

    const data: Prisma.TerminalUpdateInput = {};

    if (dto.code !== undefined) {
      const code = normalizeRegionalCode(dto.code);
      await this.assertCodeUnique(code, id);
      data.code = code;
    }

    if (dto.name !== undefined) {
      data.name = dto.name.trim();
    }

    if (dto.regional_id !== undefined) {
      await this.assertRegionalExists(dto.regional_id);
      data.regional = { connect: { id: dto.regional_id } };
    }

    if (dto.is_active !== undefined) {
      data.is_active = dto.is_active;
    }

    return this.prisma.terminal.update({
      where: { id },
      data,
      select: this.terminalSelect,
    });
  }

  async remove(id: number) {
    const terminal = await this.findOne(id);

    if (terminal.user_count > 0) {
      throw new ConflictException('Terminal is still assigned to users');
    }

    if (terminal.vehicle_count > 0) {
      throw new ConflictException('Terminal is still assigned to vehicles');
    }

    await this.prisma.terminal.update({
      where: { id },
      data: { is_active: false },
    });

    return { msg: 'ok' };
  }

  private async assertCodeUnique(code: string, excludeId?: number) {
    const existing = await this.prisma.terminal.findUnique({
      where: { code },
      select: { id: true },
    });

    if (existing && existing.id !== excludeId) {
      throw new ConflictException('Terminal code already exists');
    }
  }

  private async assertRegionalExists(regionalId: number) {
    const regional = await this.prisma.regional.findUnique({
      where: { id: regionalId },
      select: { is_active: true },
    });

    if (!regional || !regional.is_active) {
      throw new ConflictException('Regional not found');
    }
  }
}
