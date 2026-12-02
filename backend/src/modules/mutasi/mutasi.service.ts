import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  Prisma,
  TireCondition,
  TireInventoryStatus,
  TireTransactionType,
} from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { API_PATHS } from '../../common/constants/api-paths.constant';
import {
  MOUNTED_TIRE_SELECT,
  buildMountedTiresMap,
  normalizeTirePositions,
} from '../../common/helpers/tire-position.helper';
import { TireTransactionBaHelper } from '../../common/helpers/tire-transaction-ba.helper';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { PrismaPaginationService } from '../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import { BeritaAcaraService } from '../berita-acara/berita-acara.service';
import {
  loadStagingZoneOrThrow,
  recordStorageMovement,
} from '../settings/warehouse-storage-zones/warehouse-storage-zone.util';
import { FindMutasiVehicleDto, LepasBanDto, PasangBanDto } from './dto/mutasi.dto';
import {
  MutasiPhoto,
  MutasiPrintLog,
  MutasiRecentLog,
  MutasiVehicleListItem,
} from './entities/mutasi.entity';
import { MutasiSavedUpload, MutasiStorageService } from './mutasi-storage.service';

export type MutasiUploadFiles = {
  photosBefore: Array<{ buffer: Buffer; filename: string }>;
  photosAfter: Array<{ buffer: Buffer; filename: string }>;
};

export type LepasInternalInput = {
  vehicleId: number;
  inventoryBanId: number;
  unmountOdometerKm: number;
  statusAkhir: TireInventoryStatus;
  conditionAkhir: TireCondition;
  notes?: string | null;
  photosBefore?: MutasiSavedUpload[];
  photosAfter?: MutasiSavedUpload[];
  actor: { name: string; email: string };
  tvcId?: number | null;
  tvcFollowUpId?: number | null;
  /** When provided, skip outer $transaction and use this client */
  tx?: Prisma.TransactionClient;
  /** Skip auto BA (caller handles) */
  skipBa?: boolean;
  /** Wajib jika statusAkhir = Gudang — ban masuk zona staging gudang ini */
  warehouseId?: number;
  userId?: number;
};

export type LepasInternalResult = {
  log: { id: number; transaction_type: TireTransactionType };
  beritaAcara: { id: number; document_number: string } | null;
  serialNumber: string;
  tirePosition: string | null;
  sessionDistance: number;
  statusAkhir: TireInventoryStatus;
  conditionAkhir: TireCondition;
};

@Injectable()
export class MutasiService {
  private readonly logger = new Logger(MutasiService.name);

  private readonly vehicleListSelect = {
    id: true,
    fleet_code: true,
    plate_number: true,
    odometer: true,
    regional: { select: { id: true, code: true, name: true } },
    terminal: { select: { id: true, code: true, name: true } },
    axle: { select: { id: true, code: true } },
  } satisfies Prisma.VehicleSelect;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
    private readonly storage: MutasiStorageService,
    private readonly beritaAcaraService: BeritaAcaraService,
    private readonly tireTxnBa: TireTransactionBaHelper,
  ) {}

  findAll(query: FindMutasiVehicleDto) {
    const where: Prisma.VehicleWhereInput = {
      is_active: true,
      status: 'ACTIVE',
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

    return this.pagination.paginate(
      this.prisma.vehicle,
      {
        where,
        orderBy: { fleet_code: 'asc' },
        select: this.vehicleListSelect,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.MUTASI,
        entity: MutasiVehicleListItem,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(vehicleId: number) {
    const vehicle = await this.loadVehicle(vehicleId);

    const [mountedRows, warehouseRows, recentLogs] = await Promise.all([
      this.prisma.inventoryBan.findMany({
        where: { vehicle_id: vehicleId, status: TireInventoryStatus.Terpasang },
        select: MOUNTED_TIRE_SELECT,
      }),
      this.prisma.inventoryBan.findMany({
        where: {
          status: TireInventoryStatus.Gudang,
          warehouse: { regional_id: vehicle.regional_id, is_active: true },
          warehouse_zone_id: { not: null },
          warehouse_zone: {
            is_staging: false,
            is_active: true,
          },
        },
        orderBy: { serial_number: 'asc' },
        select: {
          id: true,
          serial_number: true,
          emboss_number: true,
          brand: true,
          status: true,
          condition: true,
          warehouse: { select: { id: true, code: true, name: true } },
          tire_size: {
            select: {
              id: true,
              size_code: true,
              dimension: true,
            },
          },
        },
      }),
      this.prisma.tireTransactionLog.findMany({
        where: { vehicle_id: vehicleId },
        orderBy: { transaction_at: 'desc' },
        take: 10,
        select: {
          id: true,
          transaction_type: true,
          tire_position: true,
          odometer: true,
          session_distance_km: true,
          transaction_at: true,
          user_name: true,
          notes: true,
          inventory_ban: { select: { serial_number: true } },
        },
      }),
    ]);

    const baByLogId = await this.tireTxnBa.loadBaIdsForMutasiLogs(recentLogs.map((l) => l.id));

    const mounted_tires = buildMountedTiresMap(mountedRows);

    return {
      vehicle: {
        id: vehicle.id,
        fleet_code: vehicle.fleet_code,
        plate_number: vehicle.plate_number,
        regional_id: vehicle.regional_id,
        terminal_id: vehicle.terminal_id,
        odometer: vehicle.odometer,
        company_name: vehicle.company.name,
        regional: vehicle.regional,
        terminal: vehicle.terminal,
      },
      axle: {
        code: vehicle.axle.code,
        axle_count: vehicle.axle.axle_count,
        tire_count: vehicle.axle.tire_count,
        axle_types: vehicle.axle.axle_types,
        tire_positions: vehicle.axle.tire_positions,
      },
      mounted_tires,
      warehouse_tires: warehouseRows,
      recent_logs: plainToInstance(
        MutasiRecentLog,
        recentLogs.map((log) => ({
          id: log.id,
          transaction_type: log.transaction_type,
          tire_position: log.tire_position,
          odometer: log.odometer,
          session_distance_km: log.session_distance_km,
          transaction_at: log.transaction_at,
          user_name: log.user_name,
          notes: log.notes,
          serial_number: log.inventory_ban.serial_number,
          berita_acara_id: baByLogId.get(log.id) ?? null,
        })),
        { excludeExtraneousValues: true },
      ),
    };
  }

  async pasang(
    vehicleId: number,
    rawDto: PasangBanDto,
    user: JwtPayload,
    files: MutasiUploadFiles = { photosBefore: [], photosAfter: [] },
  ) {
    const dto = await this.validateDto(PasangBanDto, rawDto);
    const vehicle = await this.loadVehicle(vehicleId);
    const ban = await this.prisma.inventoryBan.findUnique({
      where: { id: dto.inventory_ban_id },
      select: {
        id: true,
        serial_number: true,
        status: true,
        warehouse_id: true,
        warehouse_zone_id: true,
        warehouse: { select: { regional_id: true } },
        warehouse_zone: { select: { is_staging: true, is_active: true } },
      },
    });
    if (!ban) throw new NotFoundException(`Inventory ban #${dto.inventory_ban_id} not found`);
    if (ban.status !== TireInventoryStatus.Gudang) {
      throw new BadRequestException('Ban tidak tersedia di Gudang');
    }
    if (
      !ban.warehouse_zone_id ||
      !ban.warehouse_zone ||
      ban.warehouse_zone.is_staging ||
      !ban.warehouse_zone.is_active
    ) {
      throw new BadRequestException(
        'Ban belum di-putaway ke zona penyimpanan (masih staging atau tanpa lokasi)',
      );
    }
    if (ban.warehouse?.regional_id !== vehicle.regional_id) {
      throw new BadRequestException('Ban gudang harus satu regional dengan armada');
    }

    const positions = normalizeTirePositions(vehicle.axle.tire_positions);
    const positionNames = positions.map((p) => p.name);
    if (positionNames.length > 0 && !positionNames.includes(dto.tire_position)) {
      throw new BadRequestException(
        `Posisi ${dto.tire_position} tidak ada di konfigurasi axle ${vehicle.axle.code}`,
      );
    }

    const occupied = await this.prisma.inventoryBan.findFirst({
      where: {
        vehicle_id: vehicleId,
        status: TireInventoryStatus.Terpasang,
        tire_position: dto.tire_position,
      },
      select: { id: true, serial_number: true },
    });
    if (occupied) {
      throw new ConflictException(
        `Posisi ${dto.tire_position} sudah terisi (${occupied.serial_number}). Lepas ban lama terlebih dahulu.`,
      );
    }

    const actor = await this.resolveActor(user);
    const photosBefore = await this.savePhotos(files.photosBefore, 'before');
    const photosAfter = await this.savePhotos(files.photosAfter, 'after');
    const notes = dto.notes?.trim() || 'Pasang ban dari gudang ke armada';
    const now = new Date();

    const log = await this.prisma.$transaction(async (tx) => {
      const zoneId = ban.warehouse_zone_id!;
      const warehouseId = ban.warehouse_id!;

      await tx.inventoryBan.update({
        where: { id: ban.id },
        data: {
          status: TireInventoryStatus.Terpasang,
          vehicle: { connect: { id: vehicleId } },
          tire_position: dto.tire_position,
          mount_odometer_km: dto.mount_odometer_km,
          mounted_at: now,
          warehouse: { disconnect: true },
          warehouse_zone: { disconnect: true },
        },
      });

      await recordStorageMovement(tx, {
        warehouseId,
        zoneId,
        inventoryBanId: ban.id,
        movementType: 'PICK',
        qtyDelta: -1,
        referenceType: 'mutasi',
        notes: `Pasang ke armada ${vehicle.fleet_code}`,
        userId: user.sub,
      });

      if (dto.mount_odometer_km > vehicle.odometer) {
        await tx.vehicle.update({
          where: { id: vehicleId },
          data: { odometer: dto.mount_odometer_km },
        });
      }

      return tx.tireTransactionLog.create({
        data: {
          inventory_ban_id: ban.id,
          transaction_type: TireTransactionType.PASANG,
          vehicle_id: vehicleId,
          tire_position: dto.tire_position,
          odometer: dto.mount_odometer_km,
          transaction_at: now,
          user_name: actor.name,
          user_email: actor.email,
          regional_id: vehicle.regional_id,
          terminal_id: vehicle.terminal_id,
          notes,
          photos_before: photosBefore as Prisma.InputJsonValue,
          photos_after: photosAfter as Prisma.InputJsonValue,
        },
      });
    });

    let beritaAcara: { id: number; document_number: string } | null = null;
    try {
      const ba = await this.beritaAcaraService.createFromMutasi({
        tireTransactionLogId: log.id,
        transactionType: 'PASANG',
        fleetCode: vehicle.fleet_code,
        plateNumber: vehicle.plate_number,
        companyName: vehicle.company.name,
        axleCode: vehicle.axle.code,
        serialNumber: ban.serial_number,
        tirePosition: dto.tire_position,
        odometer: dto.mount_odometer_km,
        sessionDistanceKm: null,
        notes,
        statusAkhir: TireInventoryStatus.Terpasang,
        conditionAkhir: null,
        regionalId: vehicle.regional_id,
        terminalId: vehicle.terminal_id,
        photos: [...photosBefore, ...photosAfter],
        createdByName: actor.name,
        createdByEmail: actor.email,
      });
      beritaAcara = { id: ba.id, document_number: ba.document_number };
    } catch (error) {
      this.logger.error(`Failed auto BA for PASANG log #${log.id}`, error);
    }

    const workspace = await this.findOne(vehicleId);
    return {
      ...workspace,
      log: { id: log.id, transaction_type: log.transaction_type },
      berita_acara: beritaAcara,
    };
  }

  async lepas(
    vehicleId: number,
    rawDto: LepasBanDto,
    user: JwtPayload,
    files: MutasiUploadFiles = { photosBefore: [], photosAfter: [] },
  ) {
    const dto = await this.validateDto(LepasBanDto, rawDto);
    if (dto.status_akhir === TireInventoryStatus.Gudang && !dto.warehouse_id) {
      throw new BadRequestException('warehouse_id wajib dipilih untuk status akhir Gudang');
    }
    const actor = await this.resolveActor(user);
    const photosBefore = await this.savePhotos(files.photosBefore, 'before');
    const photosAfter = await this.savePhotos(files.photosAfter, 'after');

    const result = await this.lepasInternal({
      vehicleId,
      inventoryBanId: dto.inventory_ban_id,
      unmountOdometerKm: dto.unmount_odometer_km,
      statusAkhir: dto.status_akhir,
      conditionAkhir: dto.condition_akhir,
      notes: dto.notes,
      photosBefore,
      photosAfter,
      actor,
      warehouseId: dto.warehouse_id,
      userId: user.sub,
    });

    const workspace = await this.findOne(vehicleId);
    return {
      ...workspace,
      log: result.log,
      berita_acara: result.beritaAcara,
    };
  }

  /**
   * Shared lepas implementation for Mutasi UI and TVC follow-up.
   * When `tx` is provided, runs inside that transaction (BA still created after commit by caller if skipBa).
   */
  async lepasInternal(input: LepasInternalInput): Promise<LepasInternalResult> {
    const vehicle = await this.loadVehicle(input.vehicleId);
    const db = input.tx ?? this.prisma;

    const ban = await db.inventoryBan.findUnique({
      where: { id: input.inventoryBanId },
      select: {
        id: true,
        serial_number: true,
        status: true,
        vehicle_id: true,
        tire_position: true,
        mount_odometer_km: true,
        odometer_km: true,
      },
    });
    if (!ban) throw new NotFoundException(`Inventory ban #${input.inventoryBanId} not found`);
    if (ban.status !== TireInventoryStatus.Terpasang || ban.vehicle_id !== input.vehicleId) {
      throw new BadRequestException('Ban tidak sedang terpasang di armada ini');
    }

    const sessionDistance = Math.max(
      0,
      input.unmountOdometerKm - (ban.mount_odometer_km ?? 0),
    );
    const cumulativeKm = ban.odometer_km + sessionDistance;
    const posisiLama = ban.tire_position;
    const notes = input.notes?.trim() || 'Lepas ban dari armada';
    const now = new Date();
    const photosBefore = (input.photosBefore ?? []) as Prisma.InputJsonValue;
    const photosAfter = (input.photosAfter ?? []) as Prisma.InputJsonValue;

    let stagingZoneId: number | null = null;
    let stagingWarehouseId: number | null = null;

    if (input.statusAkhir === TireInventoryStatus.Gudang) {
      if (!input.warehouseId) {
        throw new BadRequestException('warehouse_id wajib dipilih untuk status akhir Gudang');
      }
      const wh = await db.warehouse.findUnique({
        where: { id: input.warehouseId },
        select: { id: true, is_active: true, regional_id: true },
      });
      if (!wh?.is_active) {
        throw new NotFoundException('Gudang tidak ditemukan');
      }
      if (wh.regional_id !== vehicle.regional_id) {
        throw new BadRequestException('Gudang harus berada di regional yang sama dengan armada');
      }
      stagingWarehouseId = wh.id;
      const staging = await loadStagingZoneOrThrow(db, wh.id);
      stagingZoneId = staging.id;
    }

    const run = async (tx: Prisma.TransactionClient) => {
      const banData: Prisma.InventoryBanUpdateInput = {
        status: input.statusAkhir,
        condition: input.conditionAkhir,
        vehicle: { disconnect: true },
        tire_position: null,
        odometer_km: cumulativeKm,
        mount_odometer_km: null,
        mounted_at: null,
      };

      if (input.statusAkhir === TireInventoryStatus.Gudang && stagingWarehouseId && stagingZoneId) {
        banData.warehouse = { connect: { id: stagingWarehouseId } };
        banData.warehouse_zone = { connect: { id: stagingZoneId } };
      } else {
        banData.warehouse = { disconnect: true };
        banData.warehouse_zone = { disconnect: true };
      }

      await tx.inventoryBan.update({
        where: { id: ban.id },
        data: banData,
      });

      if (input.unmountOdometerKm > vehicle.odometer) {
        await tx.vehicle.update({
          where: { id: input.vehicleId },
          data: { odometer: input.unmountOdometerKm },
        });
      }

      const log = await tx.tireTransactionLog.create({
        data: {
          inventory_ban_id: ban.id,
          transaction_type: TireTransactionType.LEPAS,
          vehicle_id: input.vehicleId,
          tire_position: posisiLama,
          odometer: input.unmountOdometerKm,
          session_distance_km: sessionDistance,
          transaction_at: now,
          user_name: input.actor.name,
          user_email: input.actor.email,
          regional_id: vehicle.regional_id,
          terminal_id: vehicle.terminal_id,
          notes,
          photos_before: photosBefore,
          photos_after: photosAfter,
          tvc_id: input.tvcId ?? null,
          tvc_follow_up_id: input.tvcFollowUpId ?? null,
        },
      });

      if (input.statusAkhir === TireInventoryStatus.Gudang && stagingWarehouseId && stagingZoneId) {
        await recordStorageMovement(tx, {
          warehouseId: stagingWarehouseId,
          zoneId: stagingZoneId,
          inventoryBanId: ban.id,
          movementType: 'IN_STAGING',
          qtyDelta: 1,
          referenceType: 'mutasi',
          referenceId: log.id,
          notes: notes,
          userId: input.userId ?? null,
        });
      }

      return log;
    };

    const log = input.tx ? await run(input.tx) : await this.prisma.$transaction(run);

    let beritaAcara: { id: number; document_number: string } | null = null;
    if (!input.skipBa) {
      try {
        const ba = await this.beritaAcaraService.createFromMutasi({
          tireTransactionLogId: log.id,
          transactionType: 'LEPAS',
          fleetCode: vehicle.fleet_code,
          plateNumber: vehicle.plate_number,
          companyName: vehicle.company.name,
          axleCode: vehicle.axle.code,
          serialNumber: ban.serial_number,
          tirePosition: posisiLama,
          odometer: input.unmountOdometerKm,
          sessionDistanceKm: sessionDistance,
          notes,
          statusAkhir: input.statusAkhir,
          conditionAkhir: input.conditionAkhir,
          regionalId: vehicle.regional_id,
          terminalId: vehicle.terminal_id,
          photos: [...(input.photosBefore ?? []), ...(input.photosAfter ?? [])],
          createdByName: input.actor.name,
          createdByEmail: input.actor.email,
        });
        beritaAcara = { id: ba.id, document_number: ba.document_number };
      } catch (error) {
        this.logger.error(`Failed auto BA for LEPAS log #${log.id}`, error);
      }
    }

    return {
      log: { id: log.id, transaction_type: log.transaction_type },
      beritaAcara,
      serialNumber: ban.serial_number,
      tirePosition: posisiLama,
      sessionDistance,
      statusAkhir: input.statusAkhir,
      conditionAkhir: input.conditionAkhir,
    };
  }

  async printLog(logId: number) {
    const log = await this.prisma.tireTransactionLog.findUnique({
      where: { id: logId },
      select: {
        id: true,
        transaction_type: true,
        tire_position: true,
        odometer: true,
        session_distance_km: true,
        transaction_at: true,
        user_name: true,
        user_email: true,
        notes: true,
        photos_before: true,
        photos_after: true,
        inventory_ban: { select: { serial_number: true, brand: true } },
        vehicle: { select: { fleet_code: true, plate_number: true } },
      },
    });
    if (!log) throw new NotFoundException(`Transaction log #${logId} not found`);

    const ba = await this.beritaAcaraService.findByMutasiLogId(logId);

    return plainToInstance(
      MutasiPrintLog,
      {
        id: log.id,
        transaction_type: log.transaction_type,
        tire_position: log.tire_position,
        odometer: log.odometer,
        session_distance_km: log.session_distance_km,
        transaction_at: log.transaction_at,
        user_name: log.user_name,
        user_email: log.user_email,
        notes: log.notes,
        serial_number: log.inventory_ban.serial_number,
        brand: log.inventory_ban.brand,
        fleet_code: log.vehicle?.fleet_code ?? null,
        plate_number: log.vehicle?.plate_number ?? null,
        photos_before: this.parsePhotos(log.photos_before),
        photos_after: this.parsePhotos(log.photos_after),
        berita_acara_id: ba?.id ?? null,
        berita_acara_number: ba?.document_number ?? null,
      },
      { excludeExtraneousValues: true },
    );
  }

  async prepareLepasPhotos(files: MutasiUploadFiles): Promise<{
    photosBefore: MutasiSavedUpload[];
    photosAfter: MutasiSavedUpload[];
  }> {
    return {
      photosBefore: await this.savePhotos(files.photosBefore, 'before'),
      photosAfter: await this.savePhotos(files.photosAfter, 'after'),
    };
  }

  private async loadVehicle(vehicleId: number) {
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
        regional: { select: { id: true, code: true, name: true } },
        terminal: { select: { id: true, code: true, name: true } },
        axle: {
          select: {
            code: true,
            axle_count: true,
            tire_count: true,
            axle_types: true,
            tire_positions: true,
          },
        },
      },
    });
    if (!vehicle || !vehicle.is_active) {
      throw new NotFoundException(`Vehicle #${vehicleId} not found`);
    }
    return vehicle;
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
  ): Promise<MutasiSavedUpload[]> {
    const saved: MutasiSavedUpload[] = [];
    for (const file of files.slice(0, 5)) {
      const result = await this.storage.savePhoto(kind, file.buffer, file.filename);
      if (result) saved.push(result);
    }
    return saved;
  }

  private async validateDto<T extends object>(Cls: new () => T, raw: object): Promise<T> {
    const dto = plainToInstance(Cls, raw);
    const errors = await validate(dto as object, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });
    if (errors.length > 0) {
      throw new BadRequestException(errors);
    }
    return dto;
  }

  private parsePhotos(raw: unknown): MutasiPhoto[] {
    if (!Array.isArray(raw)) return [];
    return plainToInstance(
      MutasiPhoto,
      raw.filter((item) => item && typeof item === 'object' && 'path' in item),
      { excludeExtraneousValues: true },
    );
  }
}
