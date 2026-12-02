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
  TireCondition,
  TireInventoryStatus,
} from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { PERMISSIONS } from '../../common/constants/permissions.constant';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { PrismaService } from '../../core/prisma/prisma.service';
import { BeritaAcaraService } from '../berita-acara/berita-acara.service';
import {
  MutasiService,
  MutasiUploadFiles,
} from '../mutasi/mutasi.service';
import { VulkanisirService } from '../vulkanisir/vulkanisir.service';
import { ExecuteTvcFollowUpDto } from './dto/tvc-follow-up.dto';
import {
  ExecuteTvcFollowUpResult,
  TvcFollowUpItem,
  TvcFollowUpOptions,
} from './entities/tvc-follow-up.entity';
import {
  computeFollowUpRules,
  computeTvcFollowUpAggregate,
  extractKurangComponents,
  FollowUpAction,
} from './helpers/tvc-follow-up-rules.helper';

type PositionDetail = {
  serial_number?: string;
  rtd_aktual?: number | null;
  komponen?: Record<
    string,
    { status?: string; is_kritis?: boolean; catatan?: string | null }
  >;
};

@Injectable()
export class TvcFollowUpService {
  private readonly logger = new Logger(TvcFollowUpService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mutasiService: MutasiService,
    private readonly vulkanisirService: VulkanisirService,
    private readonly beritaAcaraService: BeritaAcaraService,
  ) {}

  async generateFromTvc(tvcId: number): Promise<void> {
    const tvc = await this.prisma.tireVisualCheck.findUnique({
      where: { id: tvcId },
      select: {
        id: true,
        vehicle_id: true,
        detail_per_position: true,
        status_approval: true,
      },
    });
    if (!tvc) throw new NotFoundException(`Tire visual check #${tvcId} not found`);
    if (tvc.status_approval !== 'GO' && tvc.status_approval !== 'NO GO') {
      return;
    }

    const details = (tvc.detail_per_position ?? {}) as Record<string, PositionDetail>;

    for (const [position, detail] of Object.entries(details)) {
      const serial = detail?.serial_number?.trim();
      if (!serial) continue;

      const kurang = extractKurangComponents(detail.komponen ?? {});
      if (kurang.length === 0) continue;

      const ban = await this.prisma.inventoryBan.findFirst({
        where: {
          serial_number: serial,
          OR: [
            { vehicle_id: tvc.vehicle_id, tire_position: position },
            { serial_number: serial },
          ],
        },
        select: {
          id: true,
          actual_rtd_mm: true,
          retread_count: true,
          condition: true,
        },
        orderBy: { updated_at: 'desc' },
      });

      if (!ban) {
        this.logger.warn(
          `Skip follow-up generate: ban ${serial} not found for TVC #${tvcId} pos ${position}`,
        );
        continue;
      }

      const rtd =
        detail.rtd_aktual != null
          ? Number(detail.rtd_aktual)
          : ban.actual_rtd_mm != null
            ? Number(ban.actual_rtd_mm)
            : null;

      const rules = computeFollowUpRules(kurang, {
        actual_rtd_mm: rtd,
        retread_count: ban.retread_count,
        condition: ban.condition,
      });
      if (!rules) continue;

      await this.prisma.tvcFollowUp.upsert({
        where: {
          tire_visual_check_id_tire_position: {
            tire_visual_check_id: tvcId,
            tire_position: position,
          },
        },
        create: {
          tire_visual_check_id: tvcId,
          tire_position: position,
          inventory_ban_id: ban.id,
          serial_number: serial,
          severity: rules.severity,
          triggering_components: rules.triggering_components as Prisma.InputJsonValue,
          recommended_action: rules.recommended_action,
          allowed_actions: rules.allowed_actions as Prisma.InputJsonValue,
          status: 'OPEN',
        },
        update: {},
      });
    }

    await this.refreshAggregates(tvcId);
  }

  async listByTvc(tvcId: number): Promise<TvcFollowUpItem[]> {
    await this.requireTvc(tvcId);
    const rows = await this.prisma.tvcFollowUp.findMany({
      where: { tire_visual_check_id: tvcId },
      orderBy: { tire_position: 'asc' },
      include: { vulkanisir: { select: { log_id: true } } },
    });
    return Promise.all(rows.map((row) => this.toItem(row)));
  }

  async getOptions(tvcId: number, position: string): Promise<TvcFollowUpOptions> {
    const tvc = await this.requireTvc(tvcId);
    const details = (tvc.detail_per_position ?? {}) as Record<string, PositionDetail>;
    const detail = details[position];
    if (!detail?.serial_number) {
      throw new NotFoundException(`Position ${position} not found on TVC #${tvcId}`);
    }

    const existing = await this.prisma.tvcFollowUp.findUnique({
      where: {
        tire_visual_check_id_tire_position: {
          tire_visual_check_id: tvcId,
          tire_position: position,
        },
      },
    });

    const banRow = existing
      ? await this.prisma.inventoryBan.findUnique({
          where: { id: existing.inventory_ban_id },
          select: {
            id: true,
            status: true,
            vehicle_id: true,
            tire_position: true,
            serial_number: true,
            actual_rtd_mm: true,
            retread_count: true,
            condition: true,
          },
        })
      : await this.prisma.inventoryBan.findFirst({
          where: { serial_number: detail.serial_number },
          select: {
            id: true,
            status: true,
            vehicle_id: true,
            tire_position: true,
            serial_number: true,
            actual_rtd_mm: true,
            retread_count: true,
            condition: true,
          },
        });

    const kurang = extractKurangComponents(detail.komponen ?? {});
    const rtd =
      detail.rtd_aktual != null
        ? Number(detail.rtd_aktual)
        : banRow?.actual_rtd_mm != null
          ? Number(banRow.actual_rtd_mm)
          : null;

    const rules = computeFollowUpRules(kurang, {
      actual_rtd_mm: rtd,
      retread_count: banRow?.retread_count ?? 0,
      condition: banRow?.condition ?? 'Baru',
    });

    if (!rules) {
      throw new BadRequestException(`No Kurang components on position ${position}`);
    }

    const banStillMounted =
      !!banRow &&
      banRow.status === TireInventoryStatus.Terpasang &&
      banRow.vehicle_id === tvc.vehicle_id &&
      banRow.tire_position === position &&
      banRow.serial_number === detail.serial_number;

    return plainToInstance(
      TvcFollowUpOptions,
      {
        tire_position: position,
        serial_number: detail.serial_number,
        severity: rules.severity,
        triggering_components: rules.triggering_components,
        recommended_action: rules.recommended_action,
        allowed_actions: rules.allowed_actions,
        vulcanisir_eligible: rules.vulcanisir_eligible,
        ban_still_mounted: banStillMounted,
      },
      { excludeExtraneousValues: true },
    );
  }

  async execute(
    tvcId: number,
    position: string,
    dto: ExecuteTvcFollowUpDto,
    user: JwtPayload,
    files: MutasiUploadFiles = { photosBefore: [], photosAfter: [] },
  ): Promise<ExecuteTvcFollowUpResult> {
    const tvc = await this.requireTvc(tvcId);
    if (tvc.status_approval !== 'GO' && tvc.status_approval !== 'NO GO') {
      throw new ConflictException('Follow-up only after GO or NO GO approval');
    }

    const item = await this.prisma.tvcFollowUp.findUnique({
      where: {
        tire_visual_check_id_tire_position: {
          tire_visual_check_id: tvcId,
          tire_position: position,
        },
      },
    });
    if (!item) {
      throw new NotFoundException(`Follow-up for position ${position} not found`);
    }
    if (item.status !== 'OPEN') {
      throw new ConflictException('Follow-up item already DONE');
    }

    const allowed = (item.allowed_actions as string[]) ?? [];
    if (!allowed.includes(dto.action_type)) {
      throw new BadRequestException(`Action ${dto.action_type} is not allowed for this position`);
    }

    this.assertDerivedPermissions(user, dto.action_type);

    const actor = await this.resolveActor(user);
    const notes = dto.notes?.trim() || dto.action_notes?.trim() || null;

    let tireTransactionLogId: number | null = null;
    let vulkanisirId: number | null = null;
    let mutasiBaId: number | null = null;

    if (
      dto.action_type === 'LEPAS_GUDANG' ||
      dto.action_type === 'LEPAS_AFKIR' ||
      dto.action_type === 'VULKANISIR'
    ) {
      await this.assertBanStillMounted(tvc.vehicle_id, position, item);

      if (dto.unmount_odometer_km == null) {
        throw new BadRequestException('unmount_odometer_km is required');
      }
      if (
        (dto.action_type === 'LEPAS_GUDANG' || dto.action_type === 'VULKANISIR') &&
        !dto.warehouse_id
      ) {
        throw new BadRequestException('warehouse_id wajib dipilih untuk lepas ke gudang');
      }

      const photos = await this.mutasiService.prepareLepasPhotos(files);
      const ban = await this.prisma.inventoryBan.findUnique({
        where: { id: item.inventory_ban_id },
        select: { condition: true },
      });

      if (dto.action_type === 'VULKANISIR') {
        if (!dto.vendor_name?.trim() || !dto.sent_at) {
          throw new BadRequestException('vendor_name and sent_at are required for VULKANISIR');
        }

        const chainResult = await this.prisma.$transaction(async (tx) => {
          const lepas = await this.mutasiService.lepasInternal({
            vehicleId: tvc.vehicle_id,
            inventoryBanId: item.inventory_ban_id,
            unmountOdometerKm: dto.unmount_odometer_km!,
            statusAkhir: TireInventoryStatus.Gudang,
            conditionAkhir: dto.condition_akhir ?? ban?.condition ?? TireCondition.Baru,
            notes: notes ?? `TVC follow-up #${item.id} → Vulkanisir`,
            photosBefore: photos.photosBefore,
            photosAfter: photos.photosAfter,
            actor,
            tvcId,
            tvcFollowUpId: item.id,
            warehouseId: dto.warehouse_id,
            userId: user.sub,
            tx,
            skipBa: true,
          });

          const vulk = await this.vulkanisirService.createInternal({
            inventoryBanId: item.inventory_ban_id,
            vendorName: dto.vendor_name!,
            sentAt: dto.sent_at!,
            notes: notes ?? `Dari TVC follow-up #${item.id}`,
            actor,
            tx,
          });

          return { lepas, vulk };
        });

        tireTransactionLogId = chainResult.lepas.log.id;
        vulkanisirId = chainResult.vulk.id;

        try {
          const vehicle = await this.prisma.vehicle.findUnique({
            where: { id: tvc.vehicle_id },
            select: {
              fleet_code: true,
              plate_number: true,
              regional_id: true,
              terminal_id: true,
              company: { select: { name: true } },
              axle: { select: { code: true } },
            },
          });
          if (vehicle) {
            const ba = await this.beritaAcaraService.createFromMutasi({
              tireTransactionLogId: chainResult.lepas.log.id,
              transactionType: 'LEPAS',
              fleetCode: vehicle.fleet_code,
              plateNumber: vehicle.plate_number,
              companyName: vehicle.company.name,
              axleCode: vehicle.axle.code,
              serialNumber: item.serial_number,
              tirePosition: position,
              odometer: dto.unmount_odometer_km,
              sessionDistanceKm: chainResult.lepas.sessionDistance,
              notes: notes ?? `TVC follow-up #${item.id} → Vulkanisir`,
              statusAkhir: TireInventoryStatus.Gudang,
              conditionAkhir: chainResult.lepas.conditionAkhir,
              regionalId: vehicle.regional_id,
              terminalId: vehicle.terminal_id,
              photos: [...photos.photosBefore, ...photos.photosAfter],
              createdByName: actor.name,
              createdByEmail: actor.email,
            });
            mutasiBaId = ba.id;
          }
        } catch (error) {
          this.logger.error(`BA after TVC vulk chain failed for follow-up #${item.id}`, error);
        }
      } else {
        const statusAkhir =
          dto.action_type === 'LEPAS_AFKIR'
            ? TireInventoryStatus.Afkir
            : TireInventoryStatus.Gudang;
        const conditionAkhir =
          dto.action_type === 'LEPAS_AFKIR'
            ? TireCondition.Afkir
            : (dto.condition_akhir ?? ban?.condition ?? TireCondition.Baru);

        const lepas = await this.mutasiService.lepasInternal({
          vehicleId: tvc.vehicle_id,
          inventoryBanId: item.inventory_ban_id,
          unmountOdometerKm: dto.unmount_odometer_km,
          statusAkhir,
          conditionAkhir,
          notes: notes ?? `TVC follow-up #${item.id}`,
          photosBefore: photos.photosBefore,
          photosAfter: photos.photosAfter,
          actor,
          tvcId,
          tvcFollowUpId: item.id,
          warehouseId: dto.warehouse_id,
          userId: user.sub,
        });
        tireTransactionLogId = lepas.log.id;
        mutasiBaId = lepas.beritaAcara?.id ?? null;
      }
    } else if (dto.action_type === 'MONITOR') {
      if (!dto.monitor_until) {
        throw new BadRequestException('monitor_until is required for MONITOR');
      }
      if (!notes) {
        throw new BadRequestException('notes is required for MONITOR');
      }
    } else if (dto.action_type === 'PERBAIKAN_DI_TEMPAT') {
      if (!notes) {
        throw new BadRequestException('notes is required for PERBAIKAN_DI_TEMPAT');
      }
    }

    const updated = await this.prisma.tvcFollowUp.update({
      where: { id: item.id },
      data: {
        status: 'DONE',
        action_type: dto.action_type,
        action_notes: notes,
        monitor_until:
          dto.action_type === 'MONITOR' && dto.monitor_until
            ? new Date(dto.monitor_until)
            : null,
        executed_by_name: actor.name,
        executed_by_email: actor.email,
        executed_at: new Date(),
        tire_transaction_log_id: tireTransactionLogId,
        vulkanisir_id: vulkanisirId,
      },
      include: { vulkanisir: { select: { log_id: true } } },
    });

    const aggregates = await this.refreshAggregates(tvcId);
    const followUp = await this.toItem(updated, mutasiBaId);

    return plainToInstance(
      ExecuteTvcFollowUpResult,
      {
        follow_up: followUp,
        follow_up_status: aggregates.follow_up_status,
        follow_up_open_count: aggregates.follow_up_open_count,
      },
      { excludeExtraneousValues: true },
    );
  }

  async refreshAggregates(tvcId: number) {
    const items = await this.prisma.tvcFollowUp.findMany({
      where: { tire_visual_check_id: tvcId },
      select: { severity: true, status: true },
    });
    const aggregates = computeTvcFollowUpAggregate(items);
    await this.prisma.tireVisualCheck.update({
      where: { id: tvcId },
      data: {
        follow_up_status: aggregates.follow_up_status,
        follow_up_open_count: aggregates.follow_up_open_count,
      },
    });
    return aggregates;
  }

  private async assertBanStillMounted(
    vehicleId: number,
    position: string,
    item: { inventory_ban_id: number; serial_number: string },
  ) {
    const ban = await this.prisma.inventoryBan.findUnique({
      where: { id: item.inventory_ban_id },
      select: {
        status: true,
        vehicle_id: true,
        tire_position: true,
        serial_number: true,
      },
    });
    const ok =
      ban &&
      ban.status === TireInventoryStatus.Terpasang &&
      ban.vehicle_id === vehicleId &&
      ban.tire_position === position &&
      ban.serial_number === item.serial_number;

    if (!ok) {
      throw new ConflictException(
        `Tire ${item.serial_number} is no longer mounted; close follow-up manually or via mutasi`,
      );
    }
  }

  private assertDerivedPermissions(user: JwtPayload, action: FollowUpAction) {
    if (user.is_superadmin) return;
    const perms = user.permissions ?? [];
    const needsUnmount =
      action === 'LEPAS_GUDANG' || action === 'LEPAS_AFKIR' || action === 'VULKANISIR';
    if (needsUnmount && !perms.includes(PERMISSIONS.MUTASI.UNMOUNT)) {
      throw new ForbiddenException('Requires mutasi.unmount permission');
    }
    if (action === 'VULKANISIR' && !perms.includes(PERMISSIONS.VULKANISIR.CREATE)) {
      throw new ForbiddenException('Requires vulkanisir.create permission');
    }
  }

  private async requireTvc(tvcId: number) {
    const tvc = await this.prisma.tireVisualCheck.findUnique({
      where: { id: tvcId },
      select: {
        id: true,
        vehicle_id: true,
        detail_per_position: true,
        status_approval: true,
      },
    });
    if (!tvc) throw new NotFoundException(`Tire visual check #${tvcId} not found`);
    return tvc;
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

  private async toItem(
    row: {
      id: number;
      tire_position: string;
      inventory_ban_id: number;
      serial_number: string;
      severity: string;
      triggering_components: Prisma.JsonValue;
      recommended_action: string;
      allowed_actions: Prisma.JsonValue;
      status: string;
      action_type: string | null;
      action_notes: string | null;
      monitor_until: Date | null;
      executed_by_name: string | null;
      executed_by_email: string | null;
      executed_at: Date | null;
      tire_transaction_log_id: number | null;
      vulkanisir_id: number | null;
      vulkanisir?: { log_id: string } | null;
    },
    mutasiBaId?: number | null,
  ): Promise<TvcFollowUpItem> {
    let baId = mutasiBaId ?? null;
    if (baId == null && row.tire_transaction_log_id) {
      const ba = await this.beritaAcaraService.findByMutasiLogId(row.tire_transaction_log_id);
      baId = ba?.id ?? null;
    }

    return plainToInstance(
      TvcFollowUpItem,
      {
        id: row.id,
        tire_position: row.tire_position,
        inventory_ban_id: row.inventory_ban_id,
        serial_number: row.serial_number,
        severity: row.severity,
        triggering_components: row.triggering_components,
        recommended_action: row.recommended_action,
        allowed_actions: row.allowed_actions,
        status: row.status,
        action_type: row.action_type,
        action_notes: row.action_notes,
        monitor_until: row.monitor_until,
        executed_by_name: row.executed_by_name,
        executed_by_email: row.executed_by_email,
        executed_at: row.executed_at,
        tire_transaction_log_id: row.tire_transaction_log_id,
        vulkanisir_id: row.vulkanisir_id,
        links: {
          mutasi_ba_id: baId,
          vulkanisir_log_id: row.vulkanisir?.log_id ?? null,
        },
      },
      { excludeExtraneousValues: true },
    );
  }
}
