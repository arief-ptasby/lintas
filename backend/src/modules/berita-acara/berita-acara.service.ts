import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { API_PATHS } from '../../common/constants/api-paths.constant';
import { PrismaService } from '../../core/prisma/prisma.service';
import { FindBeritaAcaraDto } from './dto/find-berita-acara.dto';
import { BeritaAcaraEntity, BeritaAcaraListItem } from './entities/berita-acara.entity';

export type CreateBeritaAcaraFromTvcInput = {
  tireVisualCheckId: number;
  logId: string;
  fleetCode: string;
  plateNumber: string;
  companyName: string | null;
  axleCode: string | null;
  odometer: number;
  inspectorName: string;
  inspectedAt: Date;
  detailPerPosition: unknown;
  generalNotes: string | null;
  statusAkhir: string;
  approverName: string;
  totalTiresChecked: number;
  totalCriticalKurang: number;
  totalNonCriticalKurang: number;
  regionalId: number | null;
  terminalId: number | null;
  photosUmum: unknown;
  createdByName: string;
  createdByEmail: string;
};

export type CreateBeritaAcaraFromMutasiInput = {
  tireTransactionLogId: number;
  transactionType: string;
  fleetCode: string;
  plateNumber: string;
  companyName: string | null;
  axleCode: string | null;
  serialNumber: string;
  tirePosition: string | null;
  odometer: number | null;
  sessionDistanceKm: number | null;
  notes: string | null;
  statusAkhir: string | null;
  conditionAkhir: string | null;
  regionalId: number | null;
  terminalId: number | null;
  photos: unknown;
  createdByName: string;
  createdByEmail: string;
};

export type CreateBeritaAcaraFromRotasiInput = {
  rotasiId: number;
  logId: string;
  sourceFleetCode: string;
  targetFleetCode: string;
  sourcePosition: string;
  targetPosition: string;
  sourceSerialNumber: string;
  targetSerialNumber: string | null;
  submitterName: string;
  approverName: string;
  notes: string | null;
  regionalId: number | null;
  terminalId: number | null;
  photos: unknown;
  createdByName: string;
  createdByEmail: string;
};

type SnapshotFields = {
  fleet_code?: string;
  plate_number?: string;
  status_akhir?: string;
  transaction_type?: string;
};

type ListRow = {
  id: number;
  document_number: string;
  type: string;
  reference_id: string;
  reference_table: string;
  issued_at: Date;
  regional_id: number | null;
  terminal_id: number | null;
  data_snapshot: unknown;
  created_by_name: string | null;
};

@Injectable()
export class BeritaAcaraService {
  private readonly logger = new Logger(BeritaAcaraService.name);

  private readonly listSelect = {
    id: true,
    document_number: true,
    type: true,
    reference_id: true,
    reference_table: true,
    issued_at: true,
    regional_id: true,
    terminal_id: true,
    data_snapshot: true,
    created_by_name: true,
  } satisfies Prisma.BeritaAcaraSelect;

  private readonly select = {
    id: true,
    document_number: true,
    type: true,
    reference_id: true,
    reference_table: true,
    issued_at: true,
    regional_id: true,
    terminal_id: true,
    data_snapshot: true,
    photos: true,
    created_by_name: true,
    created_by_email: true,
    is_active: true,
    created_at: true,
    updated_at: true,
  } satisfies Prisma.BeritaAcaraSelect;

  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: FindBeritaAcaraDto) {
    const where: Prisma.BeritaAcaraWhereInput = {
      is_active: true,
      ...(query.type?.trim() ? { type: query.type.trim().toUpperCase() } : {}),
      ...(query.regional_id ? { regional_id: query.regional_id } : {}),
      ...(query.terminal_id ? { terminal_id: query.terminal_id } : {}),
      ...(query.q?.trim()
        ? {
            OR: [
              { document_number: { contains: query.q.trim(), mode: 'insensitive' } },
              { created_by_name: { contains: query.q.trim(), mode: 'insensitive' } },
              { reference_id: { contains: query.q.trim(), mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const page = query.page ?? 1;
    const perPage = query.per_page ?? 10;
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.beritaAcara.count({ where }),
      this.prisma.beritaAcara.findMany({
        where,
        orderBy: { issued_at: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage,
        select: this.listSelect,
      }),
    ]);

    const lastPage = Math.max(1, Math.ceil(total / perPage));
    const path = API_PATHS.BERITA_ACARA;

    return {
      data: rows.map((row) => this.toListItem(row)),
      params: query as Record<string, unknown>,
      current_page: page,
      last_page: lastPage,
      total,
      total_all: total,
      total_filtered: total,
      per_page: perPage,
      first_page_url: `${path}?page=1`,
      last_page_url: `${path}?page=${lastPage}`,
      next_page_url: page < lastPage ? `${path}?page=${page + 1}` : null,
      prev_page_url: page > 1 ? `${path}?page=${page - 1}` : null,
    };
  }

  async findOne(id: number) {
    const row = await this.prisma.beritaAcara.findUnique({
      where: { id },
      select: this.select,
    });
    if (!row || !row.is_active) {
      throw new NotFoundException(`Berita acara #${id} not found`);
    }
    return plainToInstance(BeritaAcaraEntity, row, { excludeExtraneousValues: true });
  }

  async findByTvcId(tireVisualCheckId: number) {
    const row = await this.prisma.beritaAcara.findUnique({
      where: {
        type_reference_id: {
          type: 'TVC',
          reference_id: String(tireVisualCheckId),
        },
      },
      select: this.select,
    });
    if (!row || !row.is_active) return null;
    return plainToInstance(BeritaAcaraEntity, row, { excludeExtraneousValues: true });
  }

  /**
   * Auto-create BA from TVC NO GO approval. Idempotent on (type, reference_id).
   */
  async createFromTvc(input: CreateBeritaAcaraFromTvcInput) {
    const existing = await this.findByTvcId(input.tireVisualCheckId);
    if (existing) return existing;

    const documentNumber = await this.generateDocumentNumber('TVC');
    const snapshot = {
      log_id: input.logId,
      fleet_code: input.fleetCode,
      plate_number: input.plateNumber,
      company_name: input.companyName,
      axle_code: input.axleCode,
      odometer: input.odometer,
      inspector_name: input.inspectorName,
      inspected_at: input.inspectedAt.toISOString(),
      detail_per_position: input.detailPerPosition,
      general_notes: input.generalNotes,
      status_akhir: input.statusAkhir,
      approver_name: input.approverName,
      total_tires_checked: input.totalTiresChecked,
      total_critical_kurang: input.totalCriticalKurang,
      total_non_critical_kurang: input.totalNonCriticalKurang,
    };

    try {
      const created = await this.prisma.beritaAcara.create({
        data: {
          document_number: documentNumber,
          type: 'TVC',
          reference_id: String(input.tireVisualCheckId),
          reference_table: 'tire_visual_checks',
          issued_at: new Date(),
          regional_id: input.regionalId,
          terminal_id: input.terminalId,
          data_snapshot: snapshot as Prisma.InputJsonValue,
          photos: (input.photosUmum ?? []) as Prisma.InputJsonValue,
          created_by_name: input.createdByName,
          created_by_email: input.createdByEmail,
        },
        select: this.select,
      });
      return plainToInstance(BeritaAcaraEntity, created, { excludeExtraneousValues: true });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const again = await this.findByTvcId(input.tireVisualCheckId);
        if (again) return again;
      }
      this.logger.error(`Failed to create BA from TVC #${input.tireVisualCheckId}`, error);
      throw error;
    }
  }

  async findByMutasiLogId(tireTransactionLogId: number) {
    const row = await this.prisma.beritaAcara.findUnique({
      where: {
        type_reference_id: {
          type: 'MUT',
          reference_id: String(tireTransactionLogId),
        },
      },
      select: this.select,
    });
    if (!row || !row.is_active) return null;
    return plainToInstance(BeritaAcaraEntity, row, { excludeExtraneousValues: true });
  }

  /**
   * Auto-create BA from Mutasi PASANG/LEPAS. Idempotent on (type, reference_id).
   */
  async createFromMutasi(input: CreateBeritaAcaraFromMutasiInput) {
    const existing = await this.findByMutasiLogId(input.tireTransactionLogId);
    if (existing) return existing;

    const documentNumber = await this.generateDocumentNumber('MUT');
    const snapshot = {
      transaction_type: input.transactionType,
      fleet_code: input.fleetCode,
      plate_number: input.plateNumber,
      company_name: input.companyName,
      axle_code: input.axleCode,
      serial_number: input.serialNumber,
      tire_position: input.tirePosition,
      odometer: input.odometer,
      session_distance_km: input.sessionDistanceKm,
      notes: input.notes,
      status_akhir: input.statusAkhir,
      condition_akhir: input.conditionAkhir,
    };

    try {
      const created = await this.prisma.beritaAcara.create({
        data: {
          document_number: documentNumber,
          type: 'MUT',
          reference_id: String(input.tireTransactionLogId),
          reference_table: 'tire_transaction_logs',
          issued_at: new Date(),
          regional_id: input.regionalId,
          terminal_id: input.terminalId,
          data_snapshot: snapshot as Prisma.InputJsonValue,
          photos: (input.photos ?? []) as Prisma.InputJsonValue,
          created_by_name: input.createdByName,
          created_by_email: input.createdByEmail,
        },
        select: this.select,
      });
      return plainToInstance(BeritaAcaraEntity, created, { excludeExtraneousValues: true });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const again = await this.findByMutasiLogId(input.tireTransactionLogId);
        if (again) return again;
      }
      this.logger.error(
        `Failed to create BA from Mutasi log #${input.tireTransactionLogId}`,
        error,
      );
      throw error;
    }
  }

  async findByRotasiId(rotasiId: number) {
    const row = await this.prisma.beritaAcara.findUnique({
      where: {
        type_reference_id: {
          type: 'ROT',
          reference_id: String(rotasiId),
        },
      },
      select: this.select,
    });
    if (!row || !row.is_active) return null;
    return plainToInstance(BeritaAcaraEntity, row, { excludeExtraneousValues: true });
  }

  /**
   * Auto-create BA from Rotasi approval. Idempotent on (type, reference_id).
   */
  async createFromRotasi(input: CreateBeritaAcaraFromRotasiInput) {
    const existing = await this.findByRotasiId(input.rotasiId);
    if (existing) return existing;

    const documentNumber = await this.generateDocumentNumber('ROT');
    const snapshot = {
      log_id: input.logId,
      source_fleet_code: input.sourceFleetCode,
      target_fleet_code: input.targetFleetCode,
      source_position: input.sourcePosition,
      target_position: input.targetPosition,
      source_serial_number: input.sourceSerialNumber,
      target_serial_number: input.targetSerialNumber,
      submitter_name: input.submitterName,
      approver_name: input.approverName,
      notes: input.notes,
      fleet_code: input.sourceFleetCode,
      status_akhir: 'APPROVED',
    };

    try {
      const created = await this.prisma.beritaAcara.create({
        data: {
          document_number: documentNumber,
          type: 'ROT',
          reference_id: String(input.rotasiId),
          reference_table: 'log_rotasi_bans',
          issued_at: new Date(),
          regional_id: input.regionalId,
          terminal_id: input.terminalId,
          data_snapshot: snapshot as Prisma.InputJsonValue,
          photos: (input.photos ?? []) as Prisma.InputJsonValue,
          created_by_name: input.createdByName,
          created_by_email: input.createdByEmail,
        },
        select: this.select,
      });
      return plainToInstance(BeritaAcaraEntity, created, { excludeExtraneousValues: true });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const again = await this.findByRotasiId(input.rotasiId);
        if (again) return again;
      }
      this.logger.error(`Failed to create BA from Rotasi #${input.rotasiId}`, error);
      throw error;
    }
  }

  private toListItem(row: ListRow): BeritaAcaraListItem {
    const snap = (row.data_snapshot ?? {}) as SnapshotFields;
    return plainToInstance(
      BeritaAcaraListItem,
      {
        id: row.id,
        document_number: row.document_number,
        type: row.type,
        reference_id: row.reference_id,
        reference_table: row.reference_table,
        issued_at: row.issued_at,
        regional_id: row.regional_id,
        terminal_id: row.terminal_id,
        created_by_name: row.created_by_name,
        fleet_code: snap.fleet_code ?? null,
        plate_number: snap.plate_number ?? null,
        status_akhir: snap.status_akhir ?? snap.transaction_type ?? null,
      },
      { excludeExtraneousValues: true },
    );
  }

  private async generateDocumentNumber(type: string): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `BA/${type}/${year}/`;
    const last = await this.prisma.beritaAcara.findFirst({
      where: { document_number: { startsWith: prefix } },
      orderBy: { document_number: 'desc' },
      select: { document_number: true },
    });

    let next = 1;
    if (last?.document_number) {
      const suffix = last.document_number.slice(prefix.length);
      const parsed = Number.parseInt(suffix, 10);
      if (!Number.isNaN(parsed)) next = parsed + 1;
    }

    return `${prefix}${String(next).padStart(4, '0')}`;
  }
}
