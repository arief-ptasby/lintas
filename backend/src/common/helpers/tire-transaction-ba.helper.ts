import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';

@Injectable()
export class TireTransactionBaHelper {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Map tire_transaction_log id → berita_acara id for MUT (PASANG/LEPAS) BAs.
   */
  async loadBaIdsForMutasiLogs(logIds: number[]): Promise<Map<number, number>> {
    const map = new Map<number, number>();
    if (logIds.length === 0) return map;

    const rows = await this.prisma.beritaAcara.findMany({
      where: {
        type: 'MUT',
        is_active: true,
        reference_id: { in: logIds.map(String) },
      },
      select: { id: true, reference_id: true },
    });

    for (const row of rows) {
      const logId = Number.parseInt(row.reference_id, 10);
      if (!Number.isNaN(logId)) map.set(logId, row.id);
    }
    return map;
  }

  /**
   * Map rotasi id → berita_acara id for ROT BAs.
   */
  async loadBaIdsForRotasi(rotasiIds: number[]): Promise<Map<number, number>> {
    const map = new Map<number, number>();
    const unique = [...new Set(rotasiIds.filter((id) => id > 0))];
    if (unique.length === 0) return map;

    const rows = await this.prisma.beritaAcara.findMany({
      where: {
        type: 'ROT',
        is_active: true,
        reference_id: { in: unique.map(String) },
      },
      select: { id: true, reference_id: true },
    });

    for (const row of rows) {
      const rotasiId = Number.parseInt(row.reference_id, 10);
      if (!Number.isNaN(rotasiId)) map.set(rotasiId, row.id);
    }
    return map;
  }

  /**
   * Resolve BA id per transaction log (MUT by log id, ROT by rotasi_id).
   */
  async loadBaIdsForTransactionLogs(
    logs: Array<{ id: number; rotasi_id?: number | null }>,
  ): Promise<Map<number, number>> {
    const result = new Map<number, number>();
    if (logs.length === 0) return result;

    const mutasiBa = await this.loadBaIdsForMutasiLogs(logs.map((l) => l.id));
    const rotasiIds = logs
      .map((l) => l.rotasi_id)
      .filter((id): id is number => typeof id === 'number' && id > 0);
    const rotasiBa = await this.loadBaIdsForRotasi(rotasiIds);

    for (const log of logs) {
      if (log.rotasi_id && rotasiBa.has(log.rotasi_id)) {
        result.set(log.id, rotasiBa.get(log.rotasi_id)!);
      } else if (mutasiBa.has(log.id)) {
        result.set(log.id, mutasiBa.get(log.id)!);
      }
    }
    return result;
  }
}
