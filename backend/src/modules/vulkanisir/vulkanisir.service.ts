import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Prisma,
  TireCondition,
  TireInventoryStatus,
  TireTransactionType,
  VulkanisirStatus,
} from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { API_PATHS } from '../../common/constants/api-paths.constant';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { PrismaPaginationService } from '../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import {
  CancelVulkanisirDto,
  CreateVulkanisirDto,
  FindEligibleBanDto,
  FindVulkanisirDto,
  FinishVulkanisirDto,
  UpdateVulkanisirDto,
} from './dto/vulkanisir.dto';
import {
  EligibleBanItem,
  VulkanisirDetail,
  VulkanisirListItem,
} from './entities/vulkanisir.entity';
import { generateVulkanisirLogId, MAX_RETREAD } from './helpers/vulkanisir-log-id.helper';

const listSelect = {
  id: true,
  log_id: true,
  inventory_ban_id: true,
  serial_number: true,
  emboss_before: true,
  emboss_after: true,
  brand: true,
  tire_size_label: true,
  vendor_name: true,
  status: true,
  inspector_name: true,
  sent_at: true,
  returned_at: true,
  regional_id: true,
  terminal_id: true,
} satisfies Prisma.LogVulkanisirSelect;

const detailSelect = {
  ...listSelect,
  odometer_before: true,
  odometer_after: true,
  retread_count_before: true,
  inspector_email: true,
  notes: true,
  finished_by: true,
  cancelled_by: true,
  cancelled_email: true,
  cancelled_at: true,
  cancel_reason: true,
  created_at: true,
  updated_at: true,
} satisfies Prisma.LogVulkanisirSelect;

@Injectable()
export class VulkanisirService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
  ) {}

  findAll(query: FindVulkanisirDto) {
    const q = query.q?.trim();
    const where: Prisma.LogVulkanisirWhereInput = {
      ...(query.status ? { status: query.status as VulkanisirStatus } : {}),
      ...(query.regional_id ? { regional_id: query.regional_id } : {}),
      ...(query.terminal_id ? { terminal_id: query.terminal_id } : {}),
      ...(q
        ? {
            OR: [
              { log_id: { contains: q, mode: 'insensitive' } },
              { serial_number: { contains: q, mode: 'insensitive' } },
              { emboss_before: { contains: q, mode: 'insensitive' } },
              { emboss_after: { contains: q, mode: 'insensitive' } },
              { vendor_name: { contains: q, mode: 'insensitive' } },
              { brand: { contains: q, mode: 'insensitive' } },
              { inspector_name: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return this.pagination.paginate(
      this.prisma.logVulkanisir,
      {
        where,
        orderBy: { sent_at: 'desc' },
        select: listSelect,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.VULKANISIR,
        entity: VulkanisirListItem,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(id: number) {
    const row = await this.prisma.logVulkanisir.findUnique({
      where: { id },
      select: detailSelect,
    });
    if (!row) throw new NotFoundException(`Vulkanisir #${id} not found`);
    return this.toDetail(row);
  }

  async findEligibleBans(query: FindEligibleBanDto) {
    const q = query.q?.trim();
    const warehouseFilter =
      query.regional_id || query.terminal_id
        ? {
            ...(query.regional_id ? { regional_id: query.regional_id } : {}),
            ...(query.terminal_id ? { terminal_id: query.terminal_id } : {}),
          }
        : undefined;

    const where: Prisma.InventoryBanWhereInput = {
      status: TireInventoryStatus.Gudang,
      condition: { in: [TireCondition.Baru, TireCondition.Vulkanisir] },
      retread_count: { lt: MAX_RETREAD },
      ...(warehouseFilter ? { warehouse: warehouseFilter } : {}),
      ...(q
        ? {
            OR: [
              { serial_number: { contains: q, mode: 'insensitive' } },
              { emboss_number: { contains: q, mode: 'insensitive' } },
              { brand: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const page = query.page ?? 1;
    const perPage = query.per_page ?? 100;
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.inventoryBan.count({ where }),
      this.prisma.inventoryBan.findMany({
        where,
        skip: (page - 1) * perPage,
        take: perPage,
        orderBy: { serial_number: 'asc' },
        select: {
          id: true,
          serial_number: true,
          emboss_number: true,
          brand: true,
          condition: true,
          odometer_km: true,
          retread_count: true,
          warehouse_id: true,
          tire_size: { select: { dimension: true, size_code: true } },
        },
      }),
    ]);

    return {
      data: plainToInstance(
        EligibleBanItem,
        rows.map((b) => ({
          id: b.id,
          serial_number: b.serial_number,
          emboss_number: b.emboss_number,
          brand: b.brand,
          tire_size_label: b.tire_size.dimension || b.tire_size.size_code,
          condition: b.condition,
          odometer_km: b.odometer_km,
          retread_count: b.retread_count,
          warehouse_id: b.warehouse_id,
        })),
        { excludeExtraneousValues: true },
      ),
      current_page: page,
      per_page: perPage,
      total,
      total_filtered: total,
    };
  }

  async create(dto: CreateVulkanisirDto, user: JwtPayload) {
    const actor = await this.resolveActor(user);
    const created = await this.createInternal({
      inventoryBanId: dto.inventory_ban_id,
      vendorName: dto.vendor_name,
      sentAt: dto.sent_at,
      notes: dto.notes,
      actor,
    });
    return this.toDetail(created);
  }

  /**
   * Create vulkanisir log for a ban that is already Gudang.
   * When `tx` is provided, uses that transaction client.
   */
  async createInternal(input: {
    inventoryBanId: number;
    vendorName: string;
    sentAt: string | Date;
    notes?: string | null;
    actor: { name: string; email: string };
    tx?: Prisma.TransactionClient;
  }) {
    const db = input.tx ?? this.prisma;
    const ban = await db.inventoryBan.findUnique({
      where: { id: input.inventoryBanId },
      select: {
        id: true,
        serial_number: true,
        emboss_number: true,
        brand: true,
        condition: true,
        status: true,
        odometer_km: true,
        retread_count: true,
        warehouse: { select: { regional_id: true, terminal_id: true } },
        tire_size: { select: { dimension: true, size_code: true } },
      },
    });
    if (!ban) throw new NotFoundException(`Inventory ban #${input.inventoryBanId} not found`);

    if (ban.status !== TireInventoryStatus.Gudang) {
      throw new BadRequestException('Ban harus berstatus Gudang untuk bisa divulkanisir.');
    }
    if (!ban.warehouse) {
      throw new BadRequestException('Ban tidak terhubung ke master gudang.');
    }
    const warehouse = ban.warehouse;
    if (ban.condition !== TireCondition.Baru && ban.condition !== TireCondition.Vulkanisir) {
      throw new BadRequestException('Kondisi ban harus Baru atau Vulkanisir.');
    }
    if (ban.retread_count >= MAX_RETREAD) {
      throw new BadRequestException(
        `Ban ini sudah mencapai batas maksimal vulkanisir (${MAX_RETREAD}x).`,
      );
    }

    const now = new Date();
    const sentAt = new Date(input.sentAt);

    const run = async (tx: Prisma.TransactionClient) => {
      await tx.inventoryBan.update({
        where: { id: ban.id },
        data: { status: TireInventoryStatus.Proses_Vulka },
      });

      return tx.logVulkanisir.create({
        data: {
          log_id: generateVulkanisirLogId(now),
          inventory_ban_id: ban.id,
          serial_number: ban.serial_number,
          emboss_before: ban.emboss_number,
          odometer_before: ban.odometer_km,
          retread_count_before: ban.retread_count,
          brand: ban.brand,
          tire_size_label: ban.tire_size.dimension || ban.tire_size.size_code,
          vendor_name: input.vendorName.trim(),
          sent_at: sentAt,
          status: VulkanisirStatus.Proses,
          inspector_name: input.actor.name,
          inspector_email: input.actor.email,
          regional_id: warehouse.regional_id,
          terminal_id: warehouse.terminal_id,
          notes: input.notes?.trim() || null,
        },
        select: detailSelect,
      });
    };

    return input.tx ? run(input.tx) : this.prisma.$transaction(run);
  }

  async update(id: number, dto: UpdateVulkanisirDto, user: JwtPayload) {
    const row = await this.requireRow(id);
    if (row.status !== VulkanisirStatus.Proses) {
      throw new ConflictException('Hanya vulkanisir status Proses yang bisa diedit.');
    }

    const actor = await this.resolveActor(user);
    this.assertOwnerOrAdmin(user, actor.email, row.inspector_email);

    const updated = await this.prisma.logVulkanisir.update({
      where: { id },
      data: {
        vendor_name: dto.vendor_name.trim(),
        sent_at: new Date(dto.sent_at),
        notes: dto.notes?.trim() || null,
      },
      select: detailSelect,
    });

    return this.toDetail(updated);
  }

  async finish(id: number, dto: FinishVulkanisirDto, user: JwtPayload) {
    const row = await this.requireRow(id);
    if (row.status !== VulkanisirStatus.Proses) {
      throw new ConflictException('Vulkanisir ini sudah selesai atau dibatalkan.');
    }

    const ban = await this.prisma.inventoryBan.findUnique({
      where: { id: row.inventory_ban_id },
      select: { id: true, retread_count: true, status: true },
    });
    if (!ban) throw new NotFoundException(`Inventory ban #${row.inventory_ban_id} not found`);

    const actor = await this.resolveActor(user);
    const now = new Date();
    const newVulkCount = ban.retread_count + 1;
    const embossAfter = `${row.emboss_before}-V${newVulkCount}`;
    const notesFinish = dto.notes_finish?.trim();
    const mergedNotes = notesFinish
      ? row.notes
        ? `${row.notes}\n${notesFinish}`
        : notesFinish
      : row.notes;

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.inventoryBan.update({
        where: { id: ban.id },
        data: {
          status: TireInventoryStatus.Gudang,
          condition: TireCondition.Vulkanisir,
          emboss_number: embossAfter,
          odometer_km: 0,
          retread_count: newVulkCount,
        },
      });

      const log = await tx.logVulkanisir.update({
        where: { id },
        data: {
          status: VulkanisirStatus.Selesai,
          emboss_after: embossAfter,
          odometer_after: 0,
          returned_at: new Date(dto.returned_at),
          notes: mergedNotes,
          finished_by: actor.name,
        },
        select: detailSelect,
      });

      await tx.tireTransactionLog.create({
        data: {
          inventory_ban_id: ban.id,
          transaction_type: TireTransactionType.VULKANISIR,
          vulkanisir_id: id,
          odometer: 0,
          transaction_at: now,
          user_name: actor.name,
          user_email: actor.email,
          regional_id: row.regional_id,
          terminal_id: row.terminal_id,
          notes: `Vulkanisir selesai (ke-${newVulkCount}). Emboss baru: ${embossAfter}`,
        },
      });

      return log;
    });

    return this.toDetail(updated);
  }

  async cancel(id: number, dto: CancelVulkanisirDto, user: JwtPayload) {
    const row = await this.requireRow(id);
    if (row.status !== VulkanisirStatus.Proses) {
      throw new ConflictException('Hanya vulkanisir Proses yang bisa dibatalkan.');
    }

    const actor = await this.resolveActor(user);
    this.assertOwnerOrAdmin(user, actor.email, row.inspector_email);

    const updated = await this.prisma.$transaction(async (tx) => {
      const ban = await tx.inventoryBan.findUnique({
        where: { id: row.inventory_ban_id },
        select: { id: true, status: true },
      });
      if (ban?.status === TireInventoryStatus.Proses_Vulka) {
        await tx.inventoryBan.update({
          where: { id: ban.id },
          data: { status: TireInventoryStatus.Gudang },
        });
      }

      return tx.logVulkanisir.update({
        where: { id },
        data: {
          status: VulkanisirStatus.Dibatalkan,
          cancelled_by: actor.name,
          cancelled_email: actor.email,
          cancelled_at: new Date(),
          cancel_reason: dto.cancel_reason?.trim() || null,
        },
        select: detailSelect,
      });
    });

    return this.toDetail(updated);
  }

  private async requireRow(id: number) {
    const row = await this.prisma.logVulkanisir.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        inspector_email: true,
        inventory_ban_id: true,
        emboss_before: true,
        notes: true,
        regional_id: true,
        terminal_id: true,
      },
    });
    if (!row) throw new NotFoundException(`Vulkanisir #${id} not found`);
    return row;
  }

  private assertOwnerOrAdmin(user: JwtPayload, actorEmail: string, ownerEmail: string) {
    const isAdmin =
      Boolean(user.is_superadmin) || user.role === 'admin' || user.role === 'super_admin';
    if (!isAdmin && ownerEmail !== actorEmail) {
      throw new ForbiddenException('Anda tidak berhak mengubah vulkanisir ini.');
    }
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

  private toDetail(row: Prisma.LogVulkanisirGetPayload<{ select: typeof detailSelect }>) {
    return plainToInstance(VulkanisirDetail, row, { excludeExtraneousValues: true });
  }
}
