import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, TireInventoryStatus, VehicleStatus } from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { API_PATHS } from '../../common/constants/api-paths.constant';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { PrismaPaginationService } from '../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import {
  ApproveAlihSupplyDto,
  CancelAlihSupplyDto,
  CreateAlihSupplyDto,
  FindAlihSupplyDto,
  FindEligibleVehicleDto,
  FinishAlihSupplyDto,
  RejectAlihSupplyDto,
} from './dto/alih-supply.dto';
import { AlihSupplyDetail, AlihSupplyListItem } from './entities/alih-supply.entity';
import { generateAlihSupplyLogId } from './helpers/alih-supply-log-id.helper';

const listSelect = {
  id: true,
  log_id: true,
  vehicle_id: true,
  fleet_code: true,
  plate_number: true,
  from_regional_id: true,
  from_terminal_id: true,
  to_regional_id: true,
  to_terminal_id: true,
  from_regional_code: true,
  from_terminal_code: true,
  to_regional_code: true,
  to_terminal_code: true,
  start_date: true,
  end_date: true,
  status: true,
  submitter_name: true,
  submitted_at: true,
} satisfies Prisma.LogAlihSupplySelect;

const detailSelect = {
  ...listSelect,
  notes: true,
  submitter_email: true,
  approver_name: true,
  approver_email: true,
  approved_at: true,
  approval_notes: true,
  cancelled_by: true,
  cancelled_email: true,
  cancelled_at: true,
  cancel_reason: true,
  finished_by: true,
  finished_email: true,
  finished_at: true,
  finish_notes: true,
  created_at: true,
  updated_at: true,
} satisfies Prisma.LogAlihSupplySelect;

@Injectable()
export class AlihSupplyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
  ) {}

  findAll(query: FindAlihSupplyDto) {
    const q = query.q?.trim();
    const where: Prisma.LogAlihSupplyWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.from_regional_id ? { from_regional_id: query.from_regional_id } : {}),
      ...(query.from_terminal_id ? { from_terminal_id: query.from_terminal_id } : {}),
      ...(q
        ? {
            OR: [
              { log_id: { contains: q, mode: 'insensitive' } },
              { fleet_code: { contains: q, mode: 'insensitive' } },
              { plate_number: { contains: q, mode: 'insensitive' } },
              { submitter_name: { contains: q, mode: 'insensitive' } },
              { from_regional_code: { contains: q, mode: 'insensitive' } },
              { from_terminal_code: { contains: q, mode: 'insensitive' } },
              { to_regional_code: { contains: q, mode: 'insensitive' } },
              { to_terminal_code: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return this.pagination.paginate(
      this.prisma.logAlihSupply,
      {
        where,
        orderBy: { submitted_at: 'desc' },
        select: listSelect,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.ALIH_SUPPLY,
        entity: AlihSupplyListItem,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(id: number) {
    const row = await this.prisma.logAlihSupply.findUnique({
      where: { id },
      select: detailSelect,
    });
    if (!row) throw new NotFoundException(`Alih Supply #${id} not found`);
    return this.toDetail(row);
  }

  async findEligibleVehicles(query: FindEligibleVehicleDto) {
    const baseWhere: Prisma.VehicleWhereInput = {
      is_active: true,
      status: VehicleStatus.ACTIVE,
      ...(query.regional_id ? { regional_id: query.regional_id } : {}),
      ...(query.terminal_id ? { terminal_id: query.terminal_id } : {}),
      ...(query.q?.trim()
        ? {
            OR: [
              { fleet_code: { contains: query.q.trim(), mode: 'insensitive' } },
              { plate_number: { contains: query.q.trim(), mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const page = query.page ?? 1;
    const perPage = query.per_page ?? 100;
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.vehicle.count({ where: baseWhere }),
      this.prisma.vehicle.findMany({
        where: baseWhere,
        skip: (page - 1) * perPage,
        take: perPage,
        orderBy: { fleet_code: 'asc' },
        select: {
          id: true,
          fleet_code: true,
          plate_number: true,
          regional_id: true,
          terminal_id: true,
          regional: { select: { code: true, name: true } },
          terminal: { select: { code: true, name: true } },
        },
      }),
    ]);

    return {
      data: rows.map((v) => ({
        id: v.id,
        fleet_code: v.fleet_code,
        plate_number: v.plate_number,
        regional_id: v.regional_id,
        terminal_id: v.terminal_id,
        regional_code: v.regional.code,
        regional_name: v.regional.name,
        terminal_code: v.terminal.code,
        terminal_name: v.terminal.name,
      })),
      current_page: page,
      per_page: perPage,
      total,
      total_filtered: total,
    };
  }

  async create(dto: CreateAlihSupplyDto, user: JwtPayload) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id: dto.vehicle_id },
      select: {
        id: true,
        fleet_code: true,
        plate_number: true,
        regional_id: true,
        terminal_id: true,
        status: true,
        is_active: true,
        regional: { select: { id: true, code: true } },
        terminal: { select: { id: true, code: true, regional_id: true } },
      },
    });

    if (!vehicle || !vehicle.is_active || vehicle.status !== VehicleStatus.ACTIVE) {
      throw new BadRequestException('Armada tidak ditemukan atau tidak aktif');
    }

    const [toRegional, toTerminal] = await Promise.all([
      this.prisma.regional.findUnique({
        where: { id: dto.to_regional_id },
        select: { id: true, code: true, is_active: true },
      }),
      this.prisma.terminal.findUnique({
        where: { id: dto.to_terminal_id },
        select: { id: true, code: true, regional_id: true, is_active: true },
      }),
    ]);

    if (!toRegional?.is_active) {
      throw new BadRequestException('Regional tujuan tidak valid');
    }
    if (!toTerminal?.is_active || toTerminal.regional_id !== toRegional.id) {
      throw new BadRequestException('Terminal tujuan tidak valid untuk regional tersebut');
    }

    if (
      vehicle.regional_id === dto.to_regional_id &&
      vehicle.terminal_id === dto.to_terminal_id
    ) {
      throw new BadRequestException(
        'Regional & terminal tujuan tidak boleh sama dengan asal',
      );
    }

    const startDate = this.parseDateOnly(dto.start_date);
    const endDate =
      dto.end_date === undefined || dto.end_date === null || dto.end_date === ''
        ? null
        : this.parseDateOnly(dto.end_date);

    if (endDate && endDate < startDate) {
      throw new BadRequestException('Tanggal selesai harus sama atau setelah tanggal mulai');
    }

    const actor = await this.resolveActor(user);
    const now = new Date();

    const created = await this.prisma.logAlihSupply.create({
      data: {
        log_id: generateAlihSupplyLogId(now),
        vehicle_id: vehicle.id,
        fleet_code: vehicle.fleet_code,
        plate_number: vehicle.plate_number,
        from_regional_id: vehicle.regional_id,
        from_terminal_id: vehicle.terminal_id,
        to_regional_id: toRegional.id,
        to_terminal_id: toTerminal.id,
        from_regional_code: vehicle.regional.code,
        from_terminal_code: vehicle.terminal.code,
        to_regional_code: toRegional.code,
        to_terminal_code: toTerminal.code,
        start_date: startDate,
        end_date: endDate,
        notes: dto.notes?.trim() || null,
        status: 'PENDING',
        submitter_name: actor.name,
        submitter_email: actor.email,
        submitted_at: now,
      },
      select: detailSelect,
    });

    return this.toDetail(created);
  }

  async approve(id: number, dto: ApproveAlihSupplyDto, user: JwtPayload) {
    const row = await this.requireRow(id);
    if (row.status !== 'PENDING') {
      throw new ConflictException('Pengajuan ini sudah diproses sebelumnya');
    }

    const warehouse = await this.requireWarehouse(row.to_regional_id, row.to_terminal_id, 'tujuan');
    const actor = await this.resolveActor(user);
    const now = new Date();

    await this.prisma.$transaction(async (tx) => {
      await tx.vehicle.update({
        where: { id: row.vehicle_id },
        data: {
          regional_id: row.to_regional_id,
          terminal_id: row.to_terminal_id,
          supply_transfer_date: now,
        },
      });

      await tx.inventoryBan.updateMany({
        where: {
          vehicle_id: row.vehicle_id,
          status: TireInventoryStatus.Terpasang,
        },
        data: { warehouse_id: warehouse.id },
      });

      await tx.logAlihSupply.update({
        where: { id },
        data: {
          status: 'APPROVED',
          approver_name: actor.name,
          approver_email: actor.email,
          approved_at: now,
          approval_notes: dto.approval_notes?.trim() || null,
        },
      });
    });

    return this.findOne(id);
  }

  async reject(id: number, dto: RejectAlihSupplyDto, user: JwtPayload) {
    const row = await this.requireRow(id);
    if (row.status !== 'PENDING') {
      throw new ConflictException('Pengajuan ini sudah diproses sebelumnya');
    }

    const actor = await this.resolveActor(user);
    const updated = await this.prisma.logAlihSupply.update({
      where: { id },
      data: {
        status: 'REJECTED',
        approver_name: actor.name,
        approver_email: actor.email,
        approved_at: new Date(),
        approval_notes: dto.approval_notes.trim(),
      },
      select: detailSelect,
    });

    return this.toDetail(updated);
  }

  async cancel(id: number, dto: CancelAlihSupplyDto, user: JwtPayload) {
    const row = await this.requireRow(id);
    if (row.status !== 'PENDING') {
      throw new ConflictException('Hanya pengajuan PENDING yang dapat dibatalkan');
    }

    const actor = await this.resolveActor(user);
    const isAdmin =
      Boolean(user.is_superadmin) || user.role === 'admin' || user.role === 'super_admin';
    if (!isAdmin && row.submitter_email !== actor.email) {
      throw new ForbiddenException('Hanya pengaju atau admin yang dapat membatalkan');
    }

    const updated = await this.prisma.logAlihSupply.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        cancelled_by: actor.name,
        cancelled_email: actor.email,
        cancelled_at: new Date(),
        cancel_reason: dto.cancel_reason?.trim() || null,
      },
      select: detailSelect,
    });

    return this.toDetail(updated);
  }

  async finish(id: number, dto: FinishAlihSupplyDto, user: JwtPayload) {
    const row = await this.requireRow(id);
    if (row.status !== 'APPROVED') {
      throw new ConflictException('Hanya pengajuan APPROVED yang dapat diselesaikan');
    }

    const warehouse = await this.requireWarehouse(
      row.from_regional_id,
      row.from_terminal_id,
      'asal',
    );
    const actor = await this.resolveActor(user);
    const now = new Date();

    await this.prisma.$transaction(async (tx) => {
      await tx.vehicle.update({
        where: { id: row.vehicle_id },
        data: {
          regional_id: row.from_regional_id,
          terminal_id: row.from_terminal_id,
        },
      });

      await tx.inventoryBan.updateMany({
        where: {
          vehicle_id: row.vehicle_id,
          status: TireInventoryStatus.Terpasang,
        },
        data: { warehouse_id: warehouse.id },
      });

      await tx.logAlihSupply.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          finished_by: actor.name,
          finished_email: actor.email,
          finished_at: now,
          finish_notes: dto.finish_notes?.trim() || null,
        },
      });
    });

    return this.findOne(id);
  }

  private async requireRow(id: number) {
    const row = await this.prisma.logAlihSupply.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        submitter_email: true,
        vehicle_id: true,
        from_regional_id: true,
        from_terminal_id: true,
        to_regional_id: true,
        to_terminal_id: true,
      },
    });
    if (!row) throw new NotFoundException(`Alih Supply #${id} not found`);
    return row;
  }

  private async requireWarehouse(regionalId: number, terminalId: number, label: string) {
    const warehouse = await this.prisma.warehouse.findFirst({
      where: {
        regional_id: regionalId,
        terminal_id: terminalId,
        is_active: true,
      },
      select: { id: true },
      orderBy: { id: 'asc' },
    });
    if (!warehouse) {
      throw new BadRequestException(
        `Gudang aktif di regional/terminal ${label} tidak ditemukan`,
      );
    }
    return warehouse;
  }

  private async resolveActor(user: JwtPayload) {
    const row = await this.prisma.user.findUnique({
      where: { id: user.sub },
      select: { name: true, email: true },
    });
    return {
      name: row?.name ?? user.username,
      email: row?.email ?? user.email,
    };
  }

  private parseDateOnly(value: string): Date {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (!match) {
      throw new BadRequestException(`Tanggal tidak valid: ${value}`);
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    return new Date(Date.UTC(year, month - 1, day));
  }

  private toDetail(row: Prisma.LogAlihSupplyGetPayload<{ select: typeof detailSelect }>) {
    return plainToInstance(AlihSupplyDetail, row, { excludeExtraneousValues: true });
  }
}
