import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { API_PATHS } from '../../../common/constants/api-paths.constant';
import { PrismaPaginationService } from '../../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { CreateRegionalDto } from './dto/create-regional.dto';
import { FindRegionalDto } from './dto/find-regional.dto';
import { UpdateRegionalDto } from './dto/update-regional.dto';
import { Regional, RegionalDetail } from './entities/regional.entity';
import { normalizeRegionalCode, normalizeTerminals } from './utils/regional-normalize.util';

@Injectable()
export class RegionalsService {
  private readonly terminalSelect = {
    id: true,
    code: true,
    name: true,
    is_active: true,
  } satisfies Prisma.TerminalSelect;

  private readonly regionalInclude = {
    terminals: {
      where: { is_active: true },
      orderBy: { name: 'asc' as const },
      select: this.terminalSelect,
    },
  } satisfies Prisma.RegionalInclude;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
  ) {}

  async findAll(query: FindRegionalDto) {
    const where: Prisma.RegionalWhereInput = { is_active: true };

    if (query.q) {
      const search = `%${query.q.trim()}%`;
      const matches = await this.prisma.$queryRaw<{ id: number }[]>`
        SELECT r.id FROM regionals r
        LEFT JOIN terminals t ON t.regional_id = r.id
        WHERE r.code ILIKE ${search}
           OR r.name ILIKE ${search}
           OR t.code ILIKE ${search}
           OR t.name ILIKE ${search}
      `;

      where.id = { in: [...new Set(matches.map((row) => row.id))] };
    }

    return this.pagination.paginate(
      this.prisma.regional,
      {
        where,
        orderBy: { created_at: 'desc' },
        include: this.regionalInclude,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.SETTINGS.REGIONALS,
        entity: Regional,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(id: number) {
    const regional = await this.prisma.regional.findUnique({
      where: { id },
      include: this.regionalInclude,
    });

    if (!regional) {
      throw new NotFoundException('Regional not found');
    }

    const [userCount, fleetCount] = await Promise.all([
      this.prisma.user.count({ where: { regional_id: id } }),
      this.prisma.vehicle.count({ where: { regional_id: id } }),
    ]);

    return {
      ...regional,
      terminal_count: regional.terminals.length,
      user_count: userCount,
      fleet_count: fleetCount,
    } satisfies RegionalDetail;
  }

  async create(dto: CreateRegionalDto) {
    const code = normalizeRegionalCode(dto.code);
    const terminals = normalizeTerminals(dto.terminals);

    if (terminals.length === 0) {
      throw new ConflictException('At least one terminal is required');
    }

    await this.assertRegionalUnique(code);

    return this.prisma.$transaction(async (tx) => {
      const regional = await tx.regional.create({
        data: {
          code,
          name: dto.name.trim(),
          is_active: dto.is_active ?? true,
        },
      });

      await this.syncTerminals(tx, regional.id, terminals);

      return tx.regional.findUniqueOrThrow({
        where: { id: regional.id },
        include: this.regionalInclude,
      });
    });
  }

  async update(id: number, dto: UpdateRegionalDto) {
    const existing = await this.findOne(id);

    const data: Prisma.RegionalUpdateInput = {};

    if (dto.code !== undefined) {
      const code = normalizeRegionalCode(dto.code);
      if (code !== existing.code) {
        await this.assertRegionalUnique(code, id);
      }
      data.code = code;
    }

    if (dto.name !== undefined) {
      data.name = dto.name.trim();
    }

    if (dto.is_active !== undefined) {
      data.is_active = dto.is_active;
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.terminals !== undefined) {
        const terminals = normalizeTerminals(dto.terminals);
        if (terminals.length === 0) {
          throw new ConflictException('At least one terminal is required');
        }
        await this.syncTerminals(tx, id, terminals);
      }

      return tx.regional.update({
        where: { id },
        data,
        include: this.regionalInclude,
      });
    });
  }

  async remove(id: number) {
    const regional = await this.findOne(id);

    if (regional.user_count > 0) {
      throw new ConflictException('Regional is still assigned to users');
    }

    if (regional.fleet_count > 0) {
      throw new ConflictException('Regional is still assigned to vehicles');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.terminal.deleteMany({ where: { regional_id: id } });
      await tx.regional.delete({ where: { id } });
    });

    return { msg: 'ok' };
  }

  private async syncTerminals(
    tx: Prisma.TransactionClient,
    regionalId: number,
    terminalCodes: string[],
  ) {
    const desired = new Set(terminalCodes);

    const existing = await tx.terminal.findMany({
      where: { regional_id: regionalId },
      select: { id: true, code: true },
    });

    for (const code of terminalCodes) {
      await tx.terminal.upsert({
        where: { code },
        update: {
          name: code,
          regional_id: regionalId,
          is_active: true,
        },
        create: {
          code,
          name: code,
          regional_id: regionalId,
        },
      });
    }

    const toDeactivate = existing.filter((terminal) => !desired.has(terminal.code));
    if (toDeactivate.length > 0) {
      await tx.terminal.updateMany({
        where: { id: { in: toDeactivate.map((terminal) => terminal.id) } },
        data: { is_active: false },
      });
    }
  }

  private async assertRegionalUnique(code: string, excludeId?: number) {
    const existing = await this.prisma.regional.findUnique({
      where: { code },
      select: { id: true },
    });

    if (existing && existing.id !== excludeId) {
      throw new ConflictException('Regional code already exists');
    }
  }
}
