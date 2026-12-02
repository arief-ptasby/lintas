import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  Prisma,
  TireInventoryStatus,
  TireTransactionType,
  VehicleStatus,
} from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { API_PATHS } from '../../common/constants/api-paths.constant';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { PrismaPaginationService } from '../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import { BeritaAcaraService } from '../berita-acara/berita-acara.service';
import { BeritaAcaraSummary } from '../berita-acara/entities/berita-acara.entity';
import {
  ApproveRotasiDto,
  CancelRotasiDto,
  CreateRotasiDto,
  FindEligibleVehicleDto,
  FindRotasiDto,
  RejectRotasiDto,
  UpdateRotasiDto,
} from './dto/rotasi.dto';
import { RotasiDetail, RotasiListItem } from './entities/rotasi.entity';
import { generateRotasiLogId } from './helpers/rotasi-log-id.helper';
import { RotasiSavedUpload, RotasiStorageService } from './rotasi-storage.service';

type TirePositionJson = { name: string; type: string };

export type CreateRotasiFiles = {
  photosBefore: Array<{ buffer: Buffer; filename: string }>;
  photosAfter: Array<{ buffer: Buffer; filename: string }>;
};

const listSelect = {
  id: true,
  log_id: true,
  source_vehicle_id: true,
  target_vehicle_id: true,
  source_fleet_code: true,
  target_fleet_code: true,
  source_position: true,
  target_position: true,
  source_serial_number: true,
  target_serial_number: true,
  status_approval: true,
  submitter_name: true,
  submitted_at: true,
  regional_id: true,
  terminal_id: true,
} satisfies Prisma.LogRotasiBanSelect;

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
  photos_before: true,
  photos_after: true,
  created_at: true,
  updated_at: true,
} satisfies Prisma.LogRotasiBanSelect;

@Injectable()
export class RotasiService {
  private readonly logger = new Logger(RotasiService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
    private readonly storage: RotasiStorageService,
    private readonly beritaAcaraService: BeritaAcaraService,
  ) {}

  findAll(query: FindRotasiDto) {
    const q = query.q?.trim();
    const where: Prisma.LogRotasiBanWhereInput = {
      ...(query.status_approval ? { status_approval: query.status_approval } : {}),
      ...(query.regional_id ? { regional_id: query.regional_id } : {}),
      ...(query.terminal_id ? { terminal_id: query.terminal_id } : {}),
      ...(q
        ? {
            OR: [
              { log_id: { contains: q, mode: 'insensitive' } },
              { source_fleet_code: { contains: q, mode: 'insensitive' } },
              { target_fleet_code: { contains: q, mode: 'insensitive' } },
              { source_serial_number: { contains: q, mode: 'insensitive' } },
              { target_serial_number: { contains: q, mode: 'insensitive' } },
              { submitter_name: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return this.pagination.paginate(
      this.prisma.logRotasiBan,
      {
        where,
        orderBy: { submitted_at: 'desc' },
        select: listSelect,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.ROTASI,
        entity: RotasiListItem,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(id: number) {
    const row = await this.prisma.logRotasiBan.findUnique({
      where: { id },
      select: detailSelect,
    });
    if (!row) throw new NotFoundException(`Rotasi #${id} not found`);
    const ba = await this.beritaAcaraService.findByRotasiId(id);
    return this.toDetail(row, ba);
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
          axle: { select: { code: true } },
          _count: {
            select: {
              inventoryBans: { where: { status: TireInventoryStatus.Terpasang } },
            },
          },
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
        axle_code: v.axle.code,
        mounted_tire_count: v._count.inventoryBans,
        can_be_source: v._count.inventoryBans > 0,
      })),
      current_page: page,
      per_page: perPage,
      total,
      total_filtered: total,
    };
  }

  async loadVehicleData(vehicleId: number) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id: vehicleId },
      select: {
        id: true,
        fleet_code: true,
        plate_number: true,
        regional_id: true,
        terminal_id: true,
        odometer: true,
        is_active: true,
        company: { select: { name: true } },
        axle: {
          select: {
            code: true,
            axle_count: true,
            tire_count: true,
            axle_types: true,
            tire_positions: true,
          },
        },
        inventoryBans: {
          where: { status: TireInventoryStatus.Terpasang },
          select: {
            serial_number: true,
            brand: true,
            tire_position: true,
            tire_size: { select: { dimension: true, size_code: true } },
          },
        },
      },
    });

    if (!vehicle || !vehicle.is_active) {
      throw new NotFoundException(`Vehicle #${vehicleId} not found`);
    }

    const positions = this.normalizeTirePositions(vehicle.axle.tire_positions);
    const banByPos = new Map(
      vehicle.inventoryBans
        .filter((b) => b.tire_position)
        .map((b) => [b.tire_position!.toUpperCase(), b]),
    );

    const posisi_data: Record<
      string,
      {
        name: string;
        type: string;
        has_ban: boolean;
        ban: {
          serial_number: string;
          brand: string;
          size: string;
        } | null;
      }
    > = {};

    for (const pos of positions) {
      const ban = banByPos.get(pos.name.toUpperCase());
      posisi_data[pos.name] = {
        name: pos.name,
        type: pos.type ?? 'Utama',
        has_ban: Boolean(ban),
        ban: ban
          ? {
              serial_number: ban.serial_number,
              brand: ban.brand,
              size: ban.tire_size.dimension || ban.tire_size.size_code,
            }
          : null,
      };
    }

    return {
      vehicle: {
        id: vehicle.id,
        fleet_code: vehicle.fleet_code,
        plate_number: vehicle.plate_number,
        regional_id: vehicle.regional_id,
        terminal_id: vehicle.terminal_id,
        company_name: vehicle.company.name,
        axle_code: vehicle.axle.code,
        odometer: vehicle.odometer,
      },
      axle: {
        code: vehicle.axle.code,
        axle_count: vehicle.axle.axle_count,
        tire_count: vehicle.axle.tire_count,
        axle_types: vehicle.axle.axle_types,
        tire_positions: vehicle.axle.tire_positions,
      },
      posisi_data,
    };
  }

  async create(
    rawDto: CreateRotasiDto,
    user: JwtPayload,
    files: CreateRotasiFiles = { photosBefore: [], photosAfter: [] },
  ) {
    const dto = await this.validateDto(CreateRotasiDto, rawDto);
    const resolved = await this.resolveCreatePayload(dto);
    const actor = await this.resolveActor(user);
    const photosBefore = await this.savePhotos(files.photosBefore, 'before');
    const photosAfter = await this.savePhotos(files.photosAfter, 'after');
    const now = new Date();

    const created = await this.prisma.logRotasiBan.create({
      data: {
        log_id: generateRotasiLogId(now),
        source_vehicle_id: resolved.sourceVehicle.id,
        target_vehicle_id: resolved.targetVehicle.id,
        source_fleet_code: resolved.sourceVehicle.fleet_code,
        target_fleet_code: resolved.targetVehicle.fleet_code,
        source_position: resolved.sourcePosition,
        target_position: resolved.targetPosition,
        source_serial_number: resolved.sourceBan.serial_number,
        target_serial_number: resolved.targetBan?.serial_number ?? null,
        notes: dto.notes?.trim() || null,
        status_approval: 'PENDING',
        submitter_name: actor.name,
        submitter_email: actor.email,
        submitted_at: now,
        regional_id: resolved.sourceVehicle.regional_id,
        terminal_id: resolved.sourceVehicle.terminal_id,
        photos_before: photosBefore as Prisma.InputJsonValue,
        photos_after: photosAfter as Prisma.InputJsonValue,
      },
      select: detailSelect,
    });

    return this.toDetail(created, null);
  }

  async update(id: number, rawDto: UpdateRotasiDto, user: JwtPayload) {
    const row = await this.requireRow(id);
    if (row.status_approval !== 'PENDING' && row.status_approval !== 'REJECTED') {
      throw new ConflictException('Only PENDING or REJECTED rotasi can be edited');
    }

    const dto = await this.validateDto(UpdateRotasiDto, rawDto);
    const resolved = await this.resolveCreatePayload(dto);
    void user;

    const updated = await this.prisma.logRotasiBan.update({
      where: { id },
      data: {
        source_vehicle_id: resolved.sourceVehicle.id,
        target_vehicle_id: resolved.targetVehicle.id,
        source_fleet_code: resolved.sourceVehicle.fleet_code,
        target_fleet_code: resolved.targetVehicle.fleet_code,
        source_position: resolved.sourcePosition,
        target_position: resolved.targetPosition,
        source_serial_number: resolved.sourceBan.serial_number,
        target_serial_number: resolved.targetBan?.serial_number ?? null,
        notes: dto.notes?.trim() || null,
        regional_id: resolved.sourceVehicle.regional_id,
        terminal_id: resolved.sourceVehicle.terminal_id,
        ...(row.status_approval === 'REJECTED'
          ? {
              status_approval: 'PENDING',
              approver_name: null,
              approver_email: null,
              approved_at: null,
              approval_notes: null,
            }
          : {}),
      },
      select: detailSelect,
    });

    return this.toDetail(updated, await this.beritaAcaraService.findByRotasiId(id));
  }

  async approve(id: number, dto: ApproveRotasiDto, user: JwtPayload) {
    const row = await this.prisma.logRotasiBan.findUnique({
      where: { id },
      select: detailSelect,
    });
    if (!row) throw new NotFoundException(`Rotasi #${id} not found`);
    if (row.status_approval !== 'PENDING') {
      throw new ConflictException('Only PENDING rotasi can be approved');
    }

    const actor = await this.resolveActor(user);
    const now = new Date();

    const sourceBan = await this.prisma.inventoryBan.findFirst({
      where: {
        serial_number: row.source_serial_number,
        status: TireInventoryStatus.Terpasang,
        vehicle_id: row.source_vehicle_id,
        tire_position: row.source_position,
      },
      select: { id: true, serial_number: true },
    });
    if (!sourceBan) {
      throw new BadRequestException(
        'Ban asal tidak lagi terpasang di posisi yang diajukan. Rotasi tidak bisa dieksekusi.',
      );
    }

    const targetBan = await this.prisma.inventoryBan.findFirst({
      where: {
        vehicle_id: row.target_vehicle_id,
        tire_position: row.target_position,
        status: TireInventoryStatus.Terpasang,
        NOT: { id: sourceBan.id },
      },
      select: { id: true, serial_number: true },
    });

    const [sourceVehicle, targetVehicle] = await Promise.all([
      this.prisma.vehicle.findUnique({
        where: { id: row.source_vehicle_id },
        select: { id: true, regional_id: true, terminal_id: true },
      }),
      this.prisma.vehicle.findUnique({
        where: { id: row.target_vehicle_id },
        select: { id: true, regional_id: true, terminal_id: true },
      }),
    ]);
    if (!sourceVehicle || !targetVehicle) {
      throw new NotFoundException('Source or target vehicle not found');
    }

    const [sourceWarehouseId, targetWarehouseId] = await Promise.all([
      this.resolveWarehouseId(sourceVehicle.regional_id, sourceVehicle.terminal_id),
      this.resolveWarehouseId(targetVehicle.regional_id, targetVehicle.terminal_id),
    ]);

    await this.prisma.$transaction(async (tx) => {
      if (targetBan) {
        await tx.inventoryBan.update({
          where: { id: targetBan.id },
          data: {
            vehicle_id: row.source_vehicle_id,
            tire_position: row.source_position,
            ...(sourceWarehouseId ? { warehouse_id: sourceWarehouseId } : {}),
          },
        });
      }

      await tx.inventoryBan.update({
        where: { id: sourceBan.id },
        data: {
          vehicle_id: row.target_vehicle_id,
          tire_position: row.target_position,
          ...(targetWarehouseId ? { warehouse_id: targetWarehouseId } : {}),
        },
      });

      await tx.logRotasiBan.update({
        where: { id },
        data: {
          status_approval: 'APPROVED',
          target_serial_number: targetBan?.serial_number ?? null,
          approval_notes: dto.approval_notes?.trim() || null,
          approver_name: actor.name,
          approver_email: actor.email,
          approved_at: now,
        },
      });

      const notesBase = row.notes ?? '-';
      await tx.tireTransactionLog.create({
        data: {
          inventory_ban_id: sourceBan.id,
          transaction_type: TireTransactionType.ROTASI,
          vehicle_id: row.target_vehicle_id,
          tire_position: row.target_position,
          source_vehicle_id: row.source_vehicle_id,
          source_tire_position: row.source_position,
          rotasi_id: id,
          transaction_at: now,
          user_name: actor.name,
          user_email: actor.email,
          regional_id: row.regional_id,
          terminal_id: row.terminal_id,
          notes: `Rotasi (approved): ${notesBase}`,
        },
      });

      if (targetBan) {
        await tx.tireTransactionLog.create({
          data: {
            inventory_ban_id: targetBan.id,
            transaction_type: TireTransactionType.ROTASI,
            vehicle_id: row.source_vehicle_id,
            tire_position: row.source_position,
            source_vehicle_id: row.target_vehicle_id,
            source_tire_position: row.target_position,
            rotasi_id: id,
            transaction_at: now,
            user_name: actor.name,
            user_email: actor.email,
            regional_id: row.regional_id,
            terminal_id: row.terminal_id,
            notes: `Rotasi swap (approved): ${notesBase}`,
          },
        });
      }
    });

    let beritaAcara = null;
    try {
      beritaAcara = await this.beritaAcaraService.createFromRotasi({
        rotasiId: id,
        logId: row.log_id,
        sourceFleetCode: row.source_fleet_code,
        targetFleetCode: row.target_fleet_code,
        sourcePosition: row.source_position,
        targetPosition: row.target_position,
        sourceSerialNumber: row.source_serial_number,
        targetSerialNumber: targetBan?.serial_number ?? null,
        submitterName: row.submitter_name,
        approverName: actor.name,
        notes: row.notes,
        regionalId: row.regional_id,
        terminalId: row.terminal_id,
        photos: [
          ...this.asPhotoArray(row.photos_before),
          ...this.asPhotoArray(row.photos_after),
        ],
        createdByName: actor.name,
        createdByEmail: actor.email,
      });
    } catch (error) {
      this.logger.error(`BA auto-create failed for Rotasi #${id}`, error);
    }

    const updated = await this.prisma.logRotasiBan.findUniqueOrThrow({
      where: { id },
      select: detailSelect,
    });
    return this.toDetail(updated, beritaAcara);
  }

  async reject(id: number, dto: RejectRotasiDto, user: JwtPayload) {
    const row = await this.requireRow(id);
    if (row.status_approval !== 'PENDING') {
      throw new ConflictException('Only PENDING rotasi can be rejected');
    }

    const actor = await this.resolveActor(user);
    const updated = await this.prisma.logRotasiBan.update({
      where: { id },
      data: {
        status_approval: 'REJECTED',
        approval_notes: dto.approval_notes,
        approver_name: actor.name,
        approver_email: actor.email,
        approved_at: new Date(),
      },
      select: detailSelect,
    });

    return this.toDetail(updated, null);
  }

  async cancel(id: number, dto: CancelRotasiDto, user: JwtPayload) {
    const row = await this.requireRow(id);
    if (row.status_approval !== 'PENDING') {
      throw new ConflictException('Only PENDING rotasi can be cancelled');
    }

    const actor = await this.resolveActor(user);
    const isAdmin =
      Boolean(user.is_superadmin) || user.role === 'admin' || user.role === 'super_admin';
    if (!isAdmin && row.submitter_email !== actor.email) {
      throw new ForbiddenException('Only the original submitter or admin can cancel');
    }

    const updated = await this.prisma.logRotasiBan.update({
      where: { id },
      data: {
        status_approval: 'CANCELLED',
        cancelled_by: actor.name,
        cancelled_email: actor.email,
        cancelled_at: new Date(),
        cancel_reason: dto.cancel_reason?.trim() || null,
      },
      select: detailSelect,
    });

    return this.toDetail(updated, null);
  }

  private async resolveCreatePayload(dto: CreateRotasiDto) {
    const sourcePosition = dto.source_position.trim();
    const targetPosition = dto.target_position.trim();

    if (
      dto.source_vehicle_id === dto.target_vehicle_id &&
      sourcePosition.toUpperCase() === targetPosition.toUpperCase()
    ) {
      throw new BadRequestException('Posisi target tidak boleh sama dengan posisi asal');
    }

    const [sourceVehicle, targetVehicle] = await Promise.all([
      this.prisma.vehicle.findUnique({
        where: { id: dto.source_vehicle_id },
        select: {
          id: true,
          fleet_code: true,
          regional_id: true,
          terminal_id: true,
          is_active: true,
          status: true,
        },
      }),
      this.prisma.vehicle.findUnique({
        where: { id: dto.target_vehicle_id },
        select: {
          id: true,
          fleet_code: true,
          regional_id: true,
          terminal_id: true,
          is_active: true,
          status: true,
        },
      }),
    ]);

    if (!sourceVehicle || !sourceVehicle.is_active) {
      throw new NotFoundException(`Source vehicle #${dto.source_vehicle_id} not found`);
    }
    if (!targetVehicle || !targetVehicle.is_active) {
      throw new NotFoundException(`Target vehicle #${dto.target_vehicle_id} not found`);
    }

    const sourceBan = await this.prisma.inventoryBan.findFirst({
      where: {
        serial_number: dto.source_serial_number.trim(),
        status: TireInventoryStatus.Terpasang,
        vehicle_id: dto.source_vehicle_id,
        tire_position: sourcePosition,
      },
      select: { id: true, serial_number: true },
    });
    if (!sourceBan) {
      throw new BadRequestException('Ban asal tidak ditemukan di posisi yang dipilih');
    }

    const targetBan = await this.prisma.inventoryBan.findFirst({
      where: {
        vehicle_id: dto.target_vehicle_id,
        tire_position: targetPosition,
        status: TireInventoryStatus.Terpasang,
      },
      select: { id: true, serial_number: true },
    });

    return {
      sourceVehicle,
      targetVehicle,
      sourcePosition,
      targetPosition,
      sourceBan,
      targetBan,
    };
  }

  private async resolveWarehouseId(
    regionalId: number,
    terminalId: number,
  ): Promise<number | null> {
    const warehouse = await this.prisma.warehouse.findFirst({
      where: { regional_id: regionalId, terminal_id: terminalId, is_active: true },
      select: { id: true },
      orderBy: { id: 'asc' },
    });
    return warehouse?.id ?? null;
  }

  private async requireRow(id: number) {
    const row = await this.prisma.logRotasiBan.findUnique({
      where: { id },
      select: { id: true, status_approval: true, submitter_email: true },
    });
    if (!row) throw new NotFoundException(`Rotasi #${id} not found`);
    return row;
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

  private async savePhotos(
    files: Array<{ buffer: Buffer; filename: string }>,
    kind: 'before' | 'after',
  ): Promise<RotasiSavedUpload[]> {
    const saved: RotasiSavedUpload[] = [];
    for (const file of files.slice(0, 5)) {
      const result = await this.storage.savePhoto(kind, file.buffer, file.filename);
      if (result) saved.push(result);
    }
    return saved;
  }

  private asPhotoArray(value: unknown): unknown[] {
    return Array.isArray(value) ? value : [];
  }

  private normalizeTirePositions(raw: unknown): TirePositionJson[] {
    if (!Array.isArray(raw)) return [];
    return raw
      .map((item) => {
        if (!item || typeof item !== 'object') return null;
        const row = item as Record<string, unknown>;
        const name = String(row.name ?? '').trim();
        if (!name) return null;
        return { name, type: String(row.type ?? 'Utama') };
      })
      .filter((item): item is TirePositionJson => Boolean(item));
  }

  private async validateDto<T extends object>(
    Cls: new () => T,
    raw: object,
  ): Promise<T> {
    const dto = plainToInstance(Cls, raw);
    const errors = await validate(dto as object, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });
    if (errors.length > 0) {
      const messages = errors.flatMap((e) => Object.values(e.constraints ?? {}));
      throw new BadRequestException(messages.join('; ') || 'Validation failed');
    }
    return dto;
  }

  private toDetail(
    row: Prisma.LogRotasiBanGetPayload<{ select: typeof detailSelect }>,
    ba: Awaited<ReturnType<BeritaAcaraService['findByRotasiId']>> | null,
  ) {
    const summary: BeritaAcaraSummary | null = ba
      ? plainToInstance(
          BeritaAcaraSummary,
          {
            id: ba.id,
            document_number: ba.document_number,
            type: ba.type,
            issued_at: ba.issued_at,
          },
          { excludeExtraneousValues: true },
        )
      : null;

    return plainToInstance(
      RotasiDetail,
      { ...row, berita_acara: summary },
      { excludeExtraneousValues: true },
    );
  }
}
