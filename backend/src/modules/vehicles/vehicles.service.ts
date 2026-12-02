import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, TireInventoryStatus, TireTransactionType } from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { API_PATHS } from '../../common/constants/api-paths.constant';
import {
  MOUNTED_TIRE_SELECT,
  computePositionSummary,
  normalizeTirePositions,
  splitOrphanTires,
} from '../../common/helpers/tire-position.helper';
import { TireTransactionBaHelper } from '../../common/helpers/tire-transaction-ba.helper';
import { PrismaPaginationService } from '../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import { FindVehicleTireOverviewDto } from './dto/vehicle-tire-overview.dto';
import { CreateVehicleDto, FindVehicleDto, UpdateVehicleDto } from './dto/vehicle.dto';
import {
  VehicleMountedTire,
  VehicleTireOverview,
  VehicleTireTransactionLog,
} from './entities/vehicle-tire-overview.entity';
import { Vehicle } from './entities/vehicle.entity';

@Injectable()
export class VehiclesService {
  private readonly vehicleSelect = {
    id: true,
    fleet_code: true,
    plate_number: true,
    current_plate_number: true,
    regional_id: true,
    terminal_id: true,
    company_id: true,
    ownership: true,
    mt_status: true,
    odometer: true,
    axle_id: true,
    capacity: true,
    status: true,
    supply_transfer_date: true,
    company_unverified: true,
    axle_unverified: true,
    is_active: true,
    created_at: true,
    updated_at: true,
    regional: {
      select: { id: true, code: true, name: true },
    },
    terminal: {
      select: { id: true, code: true, name: true },
    },
    company: {
      select: { id: true, code: true, name: true },
    },
    axle: {
      select: { id: true, code: true },
    },
  } satisfies Prisma.VehicleSelect;

  private readonly vehicleDocumentSelect = {
    id: true,
    vehicle_id: true,
    brand: true,
    year: true,
    vehicle_type: true,
    tank_manufacture_year: true,
    chassis_number: true,
    engine_number: true,
    fuel_type: true,
    hazmat_permit_number: true,
    pressure_vessel_certificate: true,
    psv_certificate: true,
    stnk_expires_at: true,
    tank_keur_expires_at: true,
    head_keur_expires_at: true,
    tank_disnaker_expires_at: true,
    tank_expires_at: true,
    tank_coi_expires_at: true,
    hazmat_expires_at: true,
    migas_expires_at: true,
    psv_expires_at: true,
    psv_coi_expires_at: true,
    head_truck_expires_at: true,
    is_active: true,
  } satisfies Prisma.VehicleDocumentSelect;

  private readonly vehicleDetailSelect = {
    ...this.vehicleSelect,
    vehicleDocument: {
      select: this.vehicleDocumentSelect,
    },
  } satisfies Prisma.VehicleSelect;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
    private readonly tireTxnBa: TireTransactionBaHelper,
  ) {}

  findAll(query: FindVehicleDto) {
    const where: Prisma.VehicleWhereInput = {
      is_active: true,
      ...(query.regional_id ? { regional_id: query.regional_id } : {}),
      ...(query.terminal_id ? { terminal_id: query.terminal_id } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.company_unverified !== undefined
        ? { company_unverified: query.company_unverified }
        : {}),
      ...(query.axle_unverified !== undefined ? { axle_unverified: query.axle_unverified } : {}),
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
        orderBy: { created_at: 'desc' },
        select: this.vehicleSelect,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.VEHICLES,
        entity: Vehicle,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(id: number) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id },
      select: this.vehicleDetailSelect,
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    const { vehicleDocument, ...rest } = vehicle;
    return {
      ...rest,
      vehicle_document: vehicleDocument && vehicleDocument.is_active ? vehicleDocument : null,
    };
  }

  async getTireOverview(vehicleId: number, query: FindVehicleTireOverviewDto) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id: vehicleId },
      select: {
        id: true,
        is_active: true,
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
      throw new NotFoundException('Vehicle not found');
    }

    const page = query.page ?? 1;
    const perPage = query.per_page ?? 20;
    const skip = (page - 1) * perPage;

    const logWhere: Prisma.TireTransactionLogWhereInput = {
      transaction_type: {
        in: [TireTransactionType.PASANG, TireTransactionType.LEPAS, TireTransactionType.ROTASI],
      },
      OR: [{ vehicle_id: vehicleId }, { source_vehicle_id: vehicleId }],
    };

    const [mountedRows, logTotal, logRows] = await Promise.all([
      this.prisma.inventoryBan.findMany({
        where: { vehicle_id: vehicleId, status: TireInventoryStatus.Terpasang },
        select: MOUNTED_TIRE_SELECT,
      }),
      this.prisma.tireTransactionLog.count({ where: logWhere }),
      this.prisma.tireTransactionLog.findMany({
        where: logWhere,
        orderBy: { transaction_at: 'desc' },
        skip,
        take: perPage,
        select: {
          id: true,
          transaction_type: true,
          tire_position: true,
          source_tire_position: true,
          odometer: true,
          session_distance_km: true,
          transaction_at: true,
          user_name: true,
          notes: true,
          rotasi_id: true,
          inventory_ban: { select: { serial_number: true } },
          vehicle: { select: { fleet_code: true } },
          source_vehicle: { select: { fleet_code: true } },
        },
      }),
    ]);

    const positions = normalizeTirePositions(vehicle.axle.tire_positions);
    const { mounted, orphans } = splitOrphanTires(
      mountedRows,
      positions.map((p) => p.name),
    );
    const position_summary = computePositionSummary(positions, mounted);

    const baByLogId = await this.tireTxnBa.loadBaIdsForTransactionLogs(logRows);

    const mountedMap: Record<string, VehicleMountedTire> = {};
    for (const [key, value] of Object.entries(mounted)) {
      mountedMap[key] = plainToInstance(VehicleMountedTire, value, {
        excludeExtraneousValues: true,
      });
    }

    const lastPage = Math.max(1, Math.ceil(logTotal / (perPage || 1)));

    return plainToInstance(
      VehicleTireOverview,
      {
        axle: {
          code: vehicle.axle.code,
          axle_count: vehicle.axle.axle_count,
          tire_count: vehicle.axle.tire_count,
          axle_types: vehicle.axle.axle_types,
          tire_positions: positions,
        },
        position_summary,
        mounted_tires: mountedMap,
        orphan_tires: plainToInstance(VehicleMountedTire, orphans, {
          excludeExtraneousValues: true,
        }),
        transaction_logs: {
          data: plainToInstance(
            VehicleTireTransactionLog,
            logRows.map((log) => ({
              id: log.id,
              transaction_type: log.transaction_type,
              serial_number: log.inventory_ban.serial_number,
              tire_position: log.tire_position,
              source_tire_position: log.source_tire_position,
              source_fleet_code: log.source_vehicle?.fleet_code ?? null,
              target_fleet_code: log.vehicle?.fleet_code ?? null,
              odometer: log.odometer,
              session_distance_km: log.session_distance_km,
              transaction_at: log.transaction_at,
              user_name: log.user_name,
              notes: log.notes,
              berita_acara_id: baByLogId.get(log.id) ?? null,
              rotasi_id: log.rotasi_id,
            })),
            { excludeExtraneousValues: true },
          ),
          current_page: page,
          per_page: perPage,
          total: logTotal,
          last_page: lastPage,
        },
      },
      { excludeExtraneousValues: true },
    );
  }

  async findAvailableForDocuments() {
    return this.prisma.vehicle.findMany({
      where: {
        is_active: true,
        status: 'ACTIVE',
        vehicleDocument: null,
      },
      orderBy: { fleet_code: 'asc' },
      select: {
        id: true,
        fleet_code: true,
        plate_number: true,
        regional: { select: { code: true, name: true } },
        terminal: { select: { name: true } },
      },
    });
  }

  async create(dto: CreateVehicleDto) {
    await this.assertFleetCodeUnique(dto.fleet_code);
    await this.validateRegionalTerminal(dto.regional_id, dto.terminal_id);
    await this.validateCompany(dto.company_id);
    await this.validateAxle(dto.axle_id);

    const plateNumber = dto.plate_number.trim();

    return this.prisma.vehicle.create({
      data: {
        fleet_code: dto.fleet_code.trim().toUpperCase(),
        plate_number: plateNumber,
        current_plate_number: dto.current_plate_number?.trim() || plateNumber,
        regional_id: dto.regional_id,
        terminal_id: dto.terminal_id,
        company_id: dto.company_id,
        ownership: dto.ownership.trim(),
        mt_status: dto.mt_status.trim(),
        odometer: dto.odometer ?? 0,
        axle_id: dto.axle_id,
        capacity: dto.capacity.trim(),
        status: dto.status,
        supply_transfer_date: dto.supply_transfer_date ? new Date(dto.supply_transfer_date) : null,
        company_unverified: dto.company_unverified ?? false,
        axle_unverified: dto.axle_unverified ?? false,
        is_active: dto.is_active ?? true,
      },
      select: this.vehicleSelect,
    });
  }

  async update(id: number, dto: UpdateVehicleDto) {
    const current = await this.findOne(id);

    if (dto.fleet_code !== undefined) {
      const fleetCode = dto.fleet_code.trim().toUpperCase();
      if (fleetCode !== current.fleet_code) {
        await this.assertFleetCodeUnique(fleetCode, id);
      }
    }

    const regionalId = dto.regional_id ?? current.regional_id;
    const terminalId = dto.terminal_id ?? current.terminal_id;

    if (dto.regional_id !== undefined || dto.terminal_id !== undefined) {
      await this.validateRegionalTerminal(regionalId, terminalId);
    }

    if (dto.company_id !== undefined) {
      await this.validateCompany(dto.company_id);
    }

    if (dto.axle_id !== undefined) {
      await this.validateAxle(dto.axle_id);
    }

    const data: Prisma.VehicleUpdateInput = {};

    if (dto.fleet_code !== undefined) data.fleet_code = dto.fleet_code.trim().toUpperCase();
    if (dto.plate_number !== undefined) data.plate_number = dto.plate_number.trim();
    if (dto.current_plate_number !== undefined) {
      data.current_plate_number = dto.current_plate_number.trim();
    }
    if (dto.regional_id !== undefined) data.regional = { connect: { id: dto.regional_id } };
    if (dto.terminal_id !== undefined) data.terminal = { connect: { id: dto.terminal_id } };
    if (dto.company_id !== undefined) data.company = { connect: { id: dto.company_id } };
    if (dto.ownership !== undefined) data.ownership = dto.ownership.trim();
    if (dto.mt_status !== undefined) data.mt_status = dto.mt_status.trim();
    if (dto.odometer !== undefined) data.odometer = dto.odometer;
    if (dto.axle_id !== undefined) data.axle = { connect: { id: dto.axle_id } };
    if (dto.capacity !== undefined) data.capacity = dto.capacity.trim();
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.supply_transfer_date !== undefined) {
      data.supply_transfer_date = dto.supply_transfer_date
        ? new Date(dto.supply_transfer_date)
        : null;
    }
    if (dto.company_unverified !== undefined) data.company_unverified = dto.company_unverified;
    if (dto.axle_unverified !== undefined) data.axle_unverified = dto.axle_unverified;
    if (dto.is_active !== undefined) data.is_active = dto.is_active;

    return this.prisma.vehicle.update({
      where: { id },
      data,
      select: this.vehicleSelect,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.vehicle.update({
      where: { id },
      data: { is_active: false, status: 'INACTIVE' },
    });

    return { msg: 'ok' };
  }

  private async assertFleetCodeUnique(fleetCode: string, excludeId?: number) {
    const existing = await this.prisma.vehicle.findUnique({
      where: { fleet_code: fleetCode },
      select: { id: true },
    });

    if (existing && existing.id !== excludeId) {
      throw new ConflictException('Fleet code already exists');
    }
  }

  private async validateRegionalTerminal(regionalId: number, terminalId: number) {
    const terminal = await this.prisma.terminal.findUnique({
      where: { id: terminalId },
      select: { regional_id: true, is_active: true },
    });

    if (!terminal || !terminal.is_active) {
      throw new ConflictException('Terminal not found');
    }

    if (terminal.regional_id !== regionalId) {
      throw new ConflictException('Terminal does not belong to the selected regional');
    }

    const regional = await this.prisma.regional.findUnique({
      where: { id: regionalId },
      select: { is_active: true },
    });

    if (!regional || !regional.is_active) {
      throw new ConflictException('Regional not found');
    }
  }

  private async validateCompany(companyId: number) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: { is_active: true },
    });

    if (!company || !company.is_active) {
      throw new ConflictException('Company not found');
    }
  }

  private async validateAxle(axleId: number) {
    const axle = await this.prisma.axle.findUnique({
      where: { id: axleId },
      select: { is_active: true },
    });

    if (!axle || !axle.is_active) {
      throw new ConflictException('Axle not found');
    }
  }
}
