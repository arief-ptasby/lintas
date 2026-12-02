import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, TireInventoryStatus, VehicleStatus } from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { API_PATHS } from '../../common/constants/api-paths.constant';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { PrismaPaginationService } from '../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import { BeritaAcaraService } from '../berita-acara/berita-acara.service';
import { BeritaAcaraSummary } from '../berita-acara/entities/berita-acara.entity';
import { mapTirePositionToAxle } from '../settings/tire-checklist-items/utils/tire-position.util';
import {
  ApproveTireVisualCheckDto,
  CancelTireVisualCheckDto,
  CreateTireVisualCheckDto,
  FindEligibleVehicleDto,
  FindTireVisualCheckDto,
  RejectTireVisualCheckDto,
  TVC_COMPONENTS,
  TireVisualCheckPositionDto,
} from './dto/tire-visual-check.dto';
import { TireVisualCheckDetail, TireVisualCheckListItem } from './entities/tire-visual-check.entity';
import {
  assertAllComponentsPresent,
  computeStatusAkhir,
  computeSummary,
  enrichKomponen,
  generateLogId,
  worstVisualCondition,
} from './helpers/tvc-summary.helper';
import {
  SavedUpload,
  TireVisualCheckStorageService,
} from './tire-visual-check-storage.service';
import { TvcFollowUpService } from './tvc-follow-up.service';

type TirePositionJson = { name: string; type: string };

export type CreateTireVisualCheckFiles = {
  fotoBan: Map<string, { buffer: Buffer; filename: string }>;
  photosUmum: Array<{ buffer: Buffer; filename: string }>;
};

const listSelect = {
  id: true,
  log_id: true,
  fleet_code: true,
  plate_number: true,
  company_name: true,
  regional_id: true,
  terminal_id: true,
  odometer: true,
  inspector_name: true,
  inspected_at: true,
  status_akhir: true,
  status_approval: true,
  total_tires_checked: true,
  total_critical_kurang: true,
  total_non_critical_kurang: true,
  follow_up_status: true,
  follow_up_open_count: true,
} satisfies Prisma.TireVisualCheckSelect;

const detailSelect = {
  ...listSelect,
  vehicle_id: true,
  axle_code: true,
  inspector_email: true,
  detail_per_position: true,
  general_notes: true,
  photos_umum: true,
  approver_name: true,
  approver_email: true,
  approved_at: true,
  approval_notes: true,
  cancelled_by: true,
  cancelled_email: true,
  cancelled_at: true,
  cancel_reason: true,
  created_at: true,
  updated_at: true,
  vehicle: {
    select: {
      axle: {
        select: {
          code: true,
          axle_types: true,
          tire_positions: true,
        },
      },
    },
  },
} satisfies Prisma.TireVisualCheckSelect;

type TireVisualCheckDetailRow = Prisma.TireVisualCheckGetPayload<{ select: typeof detailSelect }>;

@Injectable()
export class TireVisualCheckService {
  private readonly logger = new Logger(TireVisualCheckService.name);
  private readonly listSelect = listSelect;
  private readonly detailSelect = detailSelect;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
    private readonly storage: TireVisualCheckStorageService,
    private readonly beritaAcaraService: BeritaAcaraService,
    private readonly tvcFollowUpService: TvcFollowUpService,
  ) {}

  findAll(query: FindTireVisualCheckDto) {
    const where: Prisma.TireVisualCheckWhereInput = {
      ...(query.status_approval ? { status_approval: query.status_approval } : {}),
      ...(query.follow_up_status ? { follow_up_status: query.follow_up_status } : {}),
      ...(query.regional_id ? { regional_id: query.regional_id } : {}),
      ...(query.terminal_id ? { terminal_id: query.terminal_id } : {}),
      ...(query.q?.trim()
        ? {
            OR: [
              { log_id: { contains: query.q.trim(), mode: 'insensitive' } },
              { fleet_code: { contains: query.q.trim(), mode: 'insensitive' } },
              { plate_number: { contains: query.q.trim(), mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return this.pagination.paginate(
      this.prisma.tireVisualCheck,
      {
        where,
        orderBy: { inspected_at: 'desc' },
        select: this.listSelect,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.TIRE_VISUAL_CHECK,
        entity: TireVisualCheckListItem,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(id: number) {
    const row = await this.prisma.tireVisualCheck.findUnique({
      where: { id },
      select: this.detailSelect,
    });
    if (!row) throw new NotFoundException(`Tire visual check #${id} not found`);

    const kritisMap = await this.buildKritisMap();
    const beritaAcara = await this.beritaAcaraService.findByTvcId(id);
    return this.toDetail(row, kritisMap, beritaAcara);
  }

  async findEligibleVehicles(query: FindEligibleVehicleDto) {
    const where: Prisma.VehicleWhereInput = {
      is_active: true,
      status: VehicleStatus.ACTIVE,
      inventoryBans: { some: { status: TireInventoryStatus.Terpasang } },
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
    const perPage = query.per_page ?? 10;
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.vehicle.count({ where }),
      this.prisma.vehicle.findMany({
        where,
        skip: (page - 1) * perPage,
        take: perPage,
        orderBy: { fleet_code: 'asc' },
        select: {
          id: true,
          fleet_code: true,
          plate_number: true,
          regional_id: true,
          terminal_id: true,
          odometer: true,
          axle: { select: { code: true } },
          _count: {
            select: { inventoryBans: { where: { status: TireInventoryStatus.Terpasang } } },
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
        odometer: v.odometer,
        mounted_tire_count: v._count.inventoryBans,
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
        status: true,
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
            odometer_km: true,
            actual_rtd_mm: true,
            actual_psi: true,
            last_inspection_at: true,
            tire_size: { select: { dimension: true, size_code: true } },
          },
        },
      },
    });

    if (!vehicle) throw new NotFoundException(`Vehicle #${vehicleId} not found`);
    if (vehicle.inventoryBans.length === 0) {
      throw new ConflictException('Vehicle has no mounted tires');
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
          odometer_km: number;
          actual_rtd_mm: number | null;
          actual_psi: number | null;
          last_inspection_at: Date | null;
        } | null;
      }
    > = {};

    for (const pos of positions) {
      const key = pos.name.toUpperCase();
      const ban = banByPos.get(key);
      posisi_data[pos.name] = {
        name: pos.name,
        type: pos.type ?? 'Utama',
        has_ban: Boolean(ban),
        ban: ban
          ? {
              serial_number: ban.serial_number,
              brand: ban.brand,
              size: ban.tire_size.dimension || ban.tire_size.size_code,
              odometer_km: ban.odometer_km,
              actual_rtd_mm: ban.actual_rtd_mm ? Number(ban.actual_rtd_mm) : null,
              actual_psi: ban.actual_psi,
              last_inspection_at: ban.last_inspection_at,
            }
          : null,
      };
    }

    const checklist = await this.buildChecklistGrouped();
    const kritisMap = await this.buildKritisMap();
    const inactiveOnlyPositions = await this.loadTirePositionsWithNoActiveItems();
    this.ensureChecklistForAxlePositions(positions, checklist, kritisMap, inactiveOnlyPositions);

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
      checklist,
    };
  }

  async create(
    rawDto: CreateTireVisualCheckDto,
    user: JwtPayload,
    files: CreateTireVisualCheckFiles = { fotoBan: new Map(), photosUmum: [] },
  ) {
    const dto = await this.validateCreateDto(rawDto);
    const checkedEntries = Object.entries(dto.detail_per_position).filter(
      ([, pos]) => pos?.serial_number?.trim(),
    );
    if (checkedEntries.length === 0) {
      throw new BadRequestException('At least one tire position must be checked');
    }

    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id: dto.vehicle_id },
      select: {
        id: true,
        fleet_code: true,
        plate_number: true,
        regional_id: true,
        terminal_id: true,
        odometer: true,
        company: { select: { name: true } },
        axle: { select: { code: true } },
      },
    });
    if (!vehicle) throw new NotFoundException(`Vehicle #${dto.vehicle_id} not found`);

    const inspector = await this.prisma.user.findUnique({
      where: { id: user.sub },
      select: { name: true, email: true },
    });
    if (!inspector) throw new NotFoundException('Inspector user not found');

    const kritisMap = await this.buildKritisMap();
    const detailPersisted: Record<string, unknown> = {};
    let totalCritical = 0;
    let totalNonCritical = 0;

    for (const [position, pos] of checkedEntries) {
      const missing = assertAllComponentsPresent(pos.komponen);
      if (missing.length > 0) {
        throw new BadRequestException(
          `Position ${position}: incomplete components (${missing.join(', ')})`,
        );
      }
      if (pos.void_odo && (pos.km_akt_ban_baru === null || pos.km_akt_ban_baru === undefined)) {
        throw new BadRequestException(`Position ${position}: km_akt_ban_baru required when void_odo`);
      }

      const ban = await this.prisma.inventoryBan.findFirst({
        where: {
          serial_number: pos.serial_number.trim(),
          status: TireInventoryStatus.Terpasang,
          vehicle_id: vehicle.id,
          tire_position: position,
        },
        select: { id: true },
      });
      if (!ban) {
        throw new ConflictException(
          `Tire ${pos.serial_number} is no longer mounted at ${position}`,
        );
      }

      const komponen = enrichKomponen(
        pos.komponen,
        kritisMap,
        pos.rtd_aktual ?? null,
        pos.psi_aktual ?? null,
      );
      const summary = computeSummary(komponen, kritisMap);
      totalCritical += summary.kurang_kritis;
      totalNonCritical += summary.kurang_non_kritis;

      const fotoFile = files.fotoBan.get(position);
      const foto_ban = fotoFile
        ? await this.storage.saveTirePhoto(position, fotoFile.buffer, fotoFile.filename)
        : null;

      detailPersisted[position] = {
        serial_number: pos.serial_number.trim(),
        brand: pos.brand ?? null,
        size: pos.size ?? null,
        km_akt_ban: pos.km_akt_ban ?? 0,
        void_odo: Boolean(pos.void_odo),
        km_akt_ban_baru: pos.void_odo ? pos.km_akt_ban_baru : null,
        psi_aktual: pos.psi_aktual ?? null,
        rtd_aktual: pos.rtd_aktual ?? null,
        komponen,
        summary,
        foto_ban,
      };
    }

    const statusAkhir = computeStatusAkhir(
      detailPersisted as Record<string, { summary: ReturnType<typeof computeSummary> }>,
    );

    const photosUmum: SavedUpload[] = [];
    for (const file of files.photosUmum.slice(0, 2)) {
      const saved = await this.storage.saveGeneralPhoto(file.buffer, file.filename);
      if (saved) photosUmum.push(saved);
    }

    const now = new Date();
    const created = await this.prisma.$transaction(async (tx) => {
      for (const [position, detail] of Object.entries(detailPersisted) as Array<
        [
          string,
          {
            serial_number: string;
            void_odo: boolean;
            km_akt_ban_baru: number | null;
            rtd_aktual: number | null;
            psi_aktual: number | null;
            summary: ReturnType<typeof computeSummary>;
          },
        ]
      >) {
        const visual = worstVisualCondition(detail.summary);
        await tx.inventoryBan.updateMany({
          where: {
            serial_number: detail.serial_number,
            vehicle_id: vehicle.id,
            tire_position: position,
            status: TireInventoryStatus.Terpasang,
          },
          data: {
            last_inspection_at: now,
            actual_rtd_mm:
              detail.rtd_aktual !== null && detail.rtd_aktual !== undefined
                ? detail.rtd_aktual
                : undefined,
            actual_psi:
              detail.psi_aktual !== null && detail.psi_aktual !== undefined
                ? Math.round(detail.psi_aktual)
                : undefined,
            visual_condition: visual,
            ...(detail.void_odo && detail.km_akt_ban_baru != null
              ? {
                  odometer_km: detail.km_akt_ban_baru,
                  manual_odometer_km: detail.km_akt_ban_baru,
                }
              : {}),
          },
        });
      }

      if (dto.odometer > vehicle.odometer) {
        await tx.vehicle.update({
          where: { id: vehicle.id },
          data: { odometer: dto.odometer },
        });
      }

      return tx.tireVisualCheck.create({
        data: {
          log_id: generateLogId(now),
          vehicle_id: vehicle.id,
          fleet_code: vehicle.fleet_code,
          plate_number: vehicle.plate_number,
          company_name: vehicle.company.name,
          regional_id: vehicle.regional_id,
          terminal_id: vehicle.terminal_id,
          axle_code: vehicle.axle.code,
          odometer: dto.odometer,
          inspector_name: inspector.name,
          inspector_email: inspector.email,
          inspected_at: now,
          detail_per_position: detailPersisted as Prisma.InputJsonValue,
          general_notes: dto.general_notes ?? null,
          photos_umum: photosUmum as unknown as Prisma.InputJsonValue,
          status_akhir: statusAkhir,
          status_approval: 'Pending',
          total_tires_checked: checkedEntries.length,
          total_critical_kurang: totalCritical,
          total_non_critical_kurang: totalNonCritical,
        },
        select: this.detailSelect,
      });
    });

    return this.toDetail(created, kritisMap, null);
  }

  async approve(id: number, dto: ApproveTireVisualCheckDto, user: JwtPayload) {
    const row = await this.requireRow(id);
    if (row.status_approval !== 'Pending') {
      throw new ConflictException('Only Pending inspections can be approved');
    }

    const actor = await this.requireActor(user);
    const updated = await this.prisma.tireVisualCheck.update({
      where: { id },
      data: {
        status_approval: dto.final_status,
        status_akhir: dto.final_status,
        approver_name: actor.name,
        approver_email: actor.email,
        approved_at: new Date(),
        approval_notes: dto.notes ?? null,
      },
      select: this.detailSelect,
    });

    let beritaAcara = null;
    if (dto.final_status === 'NO GO') {
      try {
        beritaAcara = await this.beritaAcaraService.createFromTvc({
          tireVisualCheckId: updated.id,
          logId: updated.log_id,
          fleetCode: updated.fleet_code,
          plateNumber: updated.plate_number,
          companyName: updated.company_name,
          axleCode: updated.axle_code,
          odometer: updated.odometer,
          inspectorName: updated.inspector_name,
          inspectedAt: updated.inspected_at,
          detailPerPosition: updated.detail_per_position,
          generalNotes: updated.general_notes,
          statusAkhir: updated.status_akhir,
          approverName: actor.name,
          totalTiresChecked: updated.total_tires_checked,
          totalCriticalKurang: updated.total_critical_kurang,
          totalNonCriticalKurang: updated.total_non_critical_kurang,
          regionalId: updated.regional_id,
          terminalId: updated.terminal_id,
          photosUmum: updated.photos_umum,
          createdByName: actor.name,
          createdByEmail: actor.email,
        });
      } catch (error) {
        this.logger.error(`BA auto-create failed for TVC #${id}`, error);
      }
    } else {
      beritaAcara = await this.beritaAcaraService.findByTvcId(id);
    }

    try {
      await this.tvcFollowUpService.generateFromTvc(id);
    } catch (error) {
      this.logger.error(`Follow-up generate failed for TVC #${id}`, error);
    }

    const refreshed = await this.prisma.tireVisualCheck.findUnique({
      where: { id },
      select: this.detailSelect,
    });

    return this.toDetail(
      refreshed ?? updated,
      await this.buildKritisMap(),
      beritaAcara,
    );
  }

  async reject(id: number, dto: RejectTireVisualCheckDto, user: JwtPayload) {
    const row = await this.requireRow(id);
    if (row.status_approval !== 'Pending') {
      throw new ConflictException('Only Pending inspections can be rejected');
    }

    const actor = await this.requireActor(user);
    const updated = await this.prisma.tireVisualCheck.update({
      where: { id },
      data: {
        status_approval: 'REJECTED',
        approver_name: actor.name,
        approver_email: actor.email,
        approved_at: new Date(),
        approval_notes: dto.notes,
      },
      select: this.detailSelect,
    });

    return this.toDetail(updated, await this.buildKritisMap(), await this.beritaAcaraService.findByTvcId(id));
  }

  async cancel(id: number, dto: CancelTireVisualCheckDto, user: JwtPayload) {
    const row = await this.requireRow(id);
    if (row.status_approval !== 'Pending' && row.status_approval !== 'REJECTED') {
      throw new ConflictException('Only Pending or Rejected inspections can be cancelled');
    }

    const actor = await this.requireActor(user);
    const isAdmin = Boolean(user.is_superadmin) || user.role === 'admin' || user.role === 'super_admin';
    if (!isAdmin && row.inspector_email !== actor.email) {
      throw new ForbiddenException('Only the original inspector or admin can cancel');
    }

    const updated = await this.prisma.tireVisualCheck.update({
      where: { id },
      data: {
        status_approval: 'CANCELLED',
        cancelled_by: actor.name,
        cancelled_email: actor.email,
        cancelled_at: new Date(),
        cancel_reason: dto.reason ?? null,
      },
      select: this.detailSelect,
    });

    return this.toDetail(
      updated,
      await this.buildKritisMap(),
      await this.beritaAcaraService.findByTvcId(id),
    );
  }

  private async requireRow(id: number) {
    const row = await this.prisma.tireVisualCheck.findUnique({
      where: { id },
      select: { id: true, status_approval: true, inspector_email: true },
    });
    if (!row) throw new NotFoundException(`Tire visual check #${id} not found`);
    return row;
  }

  private async requireActor(user: JwtPayload) {
    const actor = await this.prisma.user.findUnique({
      where: { id: user.sub },
      select: { name: true, email: true },
    });
    if (!actor) throw new NotFoundException('User not found');
    return actor;
  }

  private async validateCreateDto(raw: CreateTireVisualCheckDto): Promise<CreateTireVisualCheckDto> {
    const dto = plainToInstance(CreateTireVisualCheckDto, raw);
    const errors = await validate(dto, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });
    if (errors.length > 0) {
      throw new BadRequestException(errors);
    }

    for (const [pos, value] of Object.entries(dto.detail_per_position ?? {})) {
      const posDto = plainToInstance(TireVisualCheckPositionDto, value);
      const posErrors = await validate(posDto, { whitelist: true });
      if (posErrors.length > 0) {
        throw new BadRequestException({ position: pos, errors: posErrors });
      }
      dto.detail_per_position[pos] = posDto;
    }

    return dto;
  }

  private async buildKritisMap(): Promise<Record<string, boolean>> {
    const items = await this.prisma.tireChecklistItem.findMany({
      where: { is_active: true },
      select: { component: true, is_critical: true },
    });
    const map: Record<string, boolean> = {};
    for (const item of items) {
      if (map[item.component] === undefined) {
        map[item.component] = item.is_critical;
      } else {
        map[item.component] = map[item.component] || item.is_critical;
      }
    }
    for (const name of TVC_COMPONENTS) {
      if (map[name] === undefined) map[name] = true;
    }
    return map;
  }

  private async buildChecklistGrouped() {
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
      if (!grouped[item.tire_position]) grouped[item.tire_position] = [];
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

  /**
   * Spare/CAD positions may not have rows in tire_checklist_items yet.
   * Synthesize the canonical 8 components so TVC modal is usable.
   */
  /** Posisi yang punya master checklist tapi semua item nonaktif — jangan diisi template TVC. */
  private async loadTirePositionsWithNoActiveItems(): Promise<Set<string>> {
    const distinct = await this.prisma.tireChecklistItem.findMany({
      select: { tire_position: true },
      distinct: ['tire_position'],
    });
    const active = await this.prisma.tireChecklistItem.findMany({
      where: { is_active: true },
      select: { tire_position: true },
      distinct: ['tire_position'],
    });
    const activeSet = new Set(active.map((row) => row.tire_position));
    return new Set(distinct.map((row) => row.tire_position).filter((pos) => !activeSet.has(pos)));
  }

  private ensureChecklistForAxlePositions(
    positions: TirePositionJson[],
    grouped: Record<
      string,
      Array<{
        item_code: string;
        component: string;
        description: string | null;
        is_critical: boolean;
        axle_position: number;
      }>
    >,
    kritisMap: Record<string, boolean>,
    inactiveOnlyPositions: Set<string>,
  ): void {
    const template =
      Object.values(grouped).find((items) => items.length >= TVC_COMPONENTS.length) ?? null;
    const descByComponent = new Map(
      (template ?? []).map((item) => [item.component, item.description] as const),
    );

    for (const pos of positions) {
      const key = pos.name;
      if ((grouped[key]?.length ?? 0) > 0) continue;
      if (inactiveOnlyPositions.has(key)) continue;

      const axlePosition = mapTirePositionToAxle(key);
      grouped[key] = TVC_COMPONENTS.map((component) => ({
        item_code: `MDB-${key}-${component.replace(/[\s/]/g, '').toUpperCase()}`,
        component,
        description: descByComponent.get(component) ?? null,
        is_critical: kritisMap[component] ?? true,
        axle_position: axlePosition,
      }));
    }
  }

  private normalizeTirePositions(raw: unknown): TirePositionJson[] {
    if (!Array.isArray(raw)) return [];
    const result: TirePositionJson[] = [];
    for (const item of raw) {
      if (typeof item === 'string') {
        result.push({ name: item, type: 'Utama' });
        continue;
      }
      if (item && typeof item === 'object' && 'name' in item) {
        const obj = item as { name: unknown; type?: unknown };
        result.push({
          name: String(obj.name),
          type: typeof obj.type === 'string' ? obj.type : 'Utama',
        });
      }
    }
    return result;
  }

  private async toDetail(
    row: TireVisualCheckDetailRow,
    kritisMap: Record<string, boolean>,
    beritaAcara: { id: number; document_number: string; type: string; issued_at: Date } | null,
  ) {
    const { vehicle, ...rest } = row;
    const baSummary = beritaAcara
      ? plainToInstance(
          BeritaAcaraSummary,
          {
            id: beritaAcara.id,
            document_number: beritaAcara.document_number,
            type: beritaAcara.type,
            issued_at: beritaAcara.issued_at,
          },
          { excludeExtraneousValues: true },
        )
      : null;

    let followUps: unknown[] = [];
    try {
      followUps = await this.tvcFollowUpService.listByTvc(row.id);
    } catch {
      followUps = [];
    }

    return plainToInstance(
      TireVisualCheckDetail,
      {
        ...rest,
        axle: vehicle?.axle
          ? {
              code: vehicle.axle.code,
              axle_types: vehicle.axle.axle_types,
              tire_positions: vehicle.axle.tire_positions,
            }
          : null,
        kritis_map: kritisMap,
        berita_acara: baSummary,
        follow_ups: followUps,
      },
      { excludeExtraneousValues: true },
    );
  }
}
