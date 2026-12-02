import { Injectable } from '@nestjs/common';
import {
  Prisma,
  TireInventoryStatus,
  VehicleStatus,
  VulkanisirStatus,
} from '@prisma/client';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { PrismaService } from '../../core/prisma/prisma.service';
import {
  DashboardAlert,
  DashboardCriticalFleet,
  DashboardPendingAction,
  DashboardPipelineItem,
  DashboardSummary,
} from './entities/dashboard.entity';

const TIMEZONE = 'Asia/Jakarta';
const BAN_STATUSES: TireInventoryStatus[] = [
  TireInventoryStatus.Terpasang,
  TireInventoryStatus.Gudang,
  TireInventoryStatus.Proses_Vulka,
  TireInventoryStatus.Vulkanisir,
  TireInventoryStatus.Afkir,
];
const DOCUMENT_EXPIRY_FIELDS = [
  'stnk_expires_at',
  'tank_keur_expires_at',
  'head_keur_expires_at',
  'tank_disnaker_expires_at',
  'tank_expires_at',
  'tank_coi_expires_at',
  'hazmat_expires_at',
  'migas_expires_at',
  'psv_expires_at',
  'psv_coi_expires_at',
  'head_truck_expires_at',
] as const;

const DOCUMENT_LABELS: Record<(typeof DOCUMENT_EXPIRY_FIELDS)[number], string> = {
  stnk_expires_at: 'STNK',
  tank_keur_expires_at: 'KIR Tangki',
  head_keur_expires_at: 'KIR Head',
  tank_disnaker_expires_at: 'Disnaker Tangki',
  tank_expires_at: 'Masa Tangki',
  tank_coi_expires_at: 'COI Tangki',
  hazmat_expires_at: 'Hazmat',
  migas_expires_at: 'Migas',
  psv_expires_at: 'PSV',
  psv_coi_expires_at: 'COI PSV',
  head_truck_expires_at: 'Head Truck',
};

export const CRITICAL_TREAD_MM = 3;
export const WARNING_TREAD_MM = 4;

type AccessScope = {
  unrestricted: boolean;
  regional_id?: number;
  terminal_id?: number;
};

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(user: JwtPayload): Promise<DashboardSummary> {
    const scope = await this.resolveScope(user);
    const now = new Date();
    const { startOfMonth, trendStart, trendDates } = this.buildJakartaWindows(now);

    const vehicleScope = this.vehicleWhere(scope);
    const banScope = this.banWhere(scope);
    const tvcScope = this.regionalTerminalWhere(scope);
    const rotasiScope = this.regionalTerminalWhere(scope);
    const vulkanisirScope = this.regionalTerminalWhere(scope);
    const documentScope: Prisma.VehicleDocumentWhereInput = {
      is_active: true,
      vehicle: vehicleScope,
    };

    const [
      totalArmada,
      banGroups,
      tvcTrendRows,
      regionalGroups,
      tvcPending,
      tvcFollowUpOpen,
      rotasiPending,
      vulkanisirProses,
      expiredDocuments,
      recentTvc,
      mountedTreads,
      afkirThisMonth,
      rotasiThisMonth,
      vehiclesWithDocs,
    ] = await Promise.all([
      this.prisma.vehicle.count({
        where: { ...vehicleScope, status: VehicleStatus.ACTIVE, is_active: true },
      }),
      this.prisma.inventoryBan.groupBy({
        by: ['status'],
        where: banScope,
        _count: { _all: true },
      }),
      this.prisma.tireVisualCheck.findMany({
        where: { ...tvcScope, inspected_at: { gte: trendStart } },
        select: { inspected_at: true },
      }),
      this.prisma.vehicle.groupBy({
        by: ['regional_id'],
        where: { ...vehicleScope, status: VehicleStatus.ACTIVE, is_active: true },
        _count: { _all: true },
      }),
      this.prisma.tireVisualCheck.count({
        where: { ...tvcScope, status_approval: 'Pending' },
      }),
      this.prisma.tireVisualCheck.count({
        where: {
          ...tvcScope,
          status_approval: { in: ['GO', 'NO GO'] },
          follow_up_open_count: { gt: 0 },
          follow_ups: { some: { status: 'OPEN', severity: 'critical' } },
        },
      }),
      this.prisma.logRotasiBan.count({
        where: { ...rotasiScope, status_approval: 'PENDING' },
      }),
      this.prisma.logVulkanisir.count({
        where: { ...vulkanisirScope, status: VulkanisirStatus.Proses },
      }),
      this.prisma.vehicleDocument.findMany({
        where: {
          ...documentScope,
          OR: DOCUMENT_EXPIRY_FIELDS.map((field) => ({ [field]: { lt: now } })),
        },
        select: {
          updated_at: true,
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
          vehicle: { select: { fleet_code: true } },
        },
        take: 50,
      }),
      this.prisma.tireVisualCheck.findMany({
        where: tvcScope,
        orderBy: { inspected_at: 'desc' },
        take: 7,
        select: {
          id: true,
          fleet_code: true,
          company_name: true,
          terminal_id: true,
          status_approval: true,
          inspected_at: true,
        },
      }),
      this.prisma.inventoryBan.findMany({
        where: {
          ...banScope,
          status: TireInventoryStatus.Terpasang,
          actual_rtd_mm: { not: null },
          vehicle_id: { not: null },
        },
        select: {
          actual_rtd_mm: true,
          updated_at: true,
          vehicle: { select: { fleet_code: true } },
        },
      }),
      this.prisma.inventoryBan.count({
        where: {
          ...banScope,
          status: TireInventoryStatus.Afkir,
          updated_at: { gte: startOfMonth },
        },
      }),
      this.prisma.logRotasiBan.count({
        where: { ...rotasiScope, submitted_at: { gte: startOfMonth } },
      }),
      this.prisma.vehicleDocument.findMany({
        where: documentScope,
        select: {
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
        },
      }),
    ]);

    const banCountMap = new Map(
      banGroups.map((row) => [row.status, row._count._all] as const),
    );
    const banStatus = BAN_STATUSES.map((status) => ({
      status: status === TireInventoryStatus.Proses_Vulka ? 'Proses Vulka' : status,
      count: banCountMap.get(status) ?? 0,
    }));

    const banTerpasang = banCountMap.get(TireInventoryStatus.Terpasang) ?? 0;
    const stockGudang = banCountMap.get(TireInventoryStatus.Gudang) ?? 0;
    const banAfkir = banCountMap.get(TireInventoryStatus.Afkir) ?? 0;

    const trendCountByDate = new Map<string, number>();
    for (const row of tvcTrendRows) {
      const key = this.formatJakartaDate(row.inspected_at);
      trendCountByDate.set(key, (trendCountByDate.get(key) ?? 0) + 1);
    }
    const inspectionTrend = trendDates.map((date) => ({
      date,
      tvc_count: trendCountByDate.get(date) ?? 0,
    }));

    const regionalIds = regionalGroups.map((row) => row.regional_id);
    const regionals = regionalIds.length
      ? await this.prisma.regional.findMany({
          where: { id: { in: regionalIds } },
          select: { id: true, code: true, name: true },
        })
      : [];
    const regionalMap = new Map(regionals.map((row) => [row.id, row]));
    const regionalPerformance = regionalGroups
      .map((row) => {
        const regional = regionalMap.get(row.regional_id);
        return {
          regional_id: row.regional_id,
          code: regional?.code ?? String(row.regional_id),
          name: regional?.name ?? `Regional ${row.regional_id}`,
          active_fleet: row._count._all,
        };
      })
      .sort((a, b) => b.active_fleet - a.active_fleet || a.name.localeCompare(b.name));

    const documentsExpiredCount = expiredDocuments.length;
    const pendingActions = this.buildPendingActions({
      tvcPending,
      tvcFollowUpOpen,
      rotasiPending,
      vulkanisirProses,
      documentsExpired: documentsExpiredCount,
    });

    const terminalIds = [
      ...new Set(
        recentTvc
          .map((row) => row.terminal_id)
          .filter((id): id is number => typeof id === 'number'),
      ),
    ];
    const terminals = terminalIds.length
      ? await this.prisma.terminal.findMany({
          where: { id: { in: terminalIds } },
          select: { id: true, name: true },
        })
      : [];
    const terminalMap = new Map(terminals.map((row) => [row.id, row.name]));

    const recentInspections = recentTvc.map((row) => ({
      id: row.id,
      mt_number: row.fleet_code,
      company: row.company_name,
      terminal: row.terminal_id ? (terminalMap.get(row.terminal_id) ?? null) : null,
      status: row.status_approval,
      inspected_at: row.inspected_at.toISOString(),
    }));

    const criticalFleets = this.buildCriticalFleets(mountedTreads);
    const alerts = this.buildAlerts({
      criticalFleets,
      expiredDocuments,
      now,
    });

    const compliantDocs = vehiclesWithDocs.filter(
      (doc) => !this.isDocumentExpired(doc, now),
    ).length;
    const documentCompliancePct =
      vehiclesWithDocs.length === 0
        ? 100
        : Math.round((compliantDocs / vehiclesWithDocs.length) * 100);

    const pipeline = this.buildPipeline({
      vulkanisirProses,
      afkirThisMonth,
      rotasiThisMonth,
      documentCompliancePct,
    });

    return {
      stats: {
        total_armada: totalArmada,
        ban_terpasang: banTerpasang,
        stock_gudang: stockGudang,
        ban_afkir: banAfkir,
      },
      ban_status: banStatus,
      inspection_trend: inspectionTrend,
      regional_performance: regionalPerformance,
      pending_actions: pendingActions,
      alerts,
      recent_inspections: recentInspections,
      critical_fleets: criticalFleets,
      pipeline,
    };
  }

  async resolveScope(user: JwtPayload): Promise<AccessScope> {
    if (user.is_superadmin) {
      return { unrestricted: true };
    }

    const dbUser = await this.prisma.user.findUnique({
      where: { id: user.sub },
      select: {
        is_superadmin: true,
        regional_id: true,
        terminal_id: true,
        role: { select: { is_super: true } },
      },
    });

    if (!dbUser || dbUser.is_superadmin || dbUser.role.is_super) {
      return { unrestricted: true };
    }

    if (dbUser.terminal_id) {
      return {
        unrestricted: false,
        regional_id: dbUser.regional_id ?? undefined,
        terminal_id: dbUser.terminal_id,
      };
    }

    if (dbUser.regional_id) {
      return { unrestricted: false, regional_id: dbUser.regional_id };
    }

    return { unrestricted: true };
  }

  vehicleWhere(scope: AccessScope): Prisma.VehicleWhereInput {
    if (scope.unrestricted) return {};
    return {
      ...(scope.regional_id ? { regional_id: scope.regional_id } : {}),
      ...(scope.terminal_id ? { terminal_id: scope.terminal_id } : {}),
    };
  }

  banWhere(scope: AccessScope): Prisma.InventoryBanWhereInput {
    if (scope.unrestricted) return {};
    return {
      warehouse: {
        ...(scope.regional_id ? { regional_id: scope.regional_id } : {}),
        ...(scope.terminal_id ? { terminal_id: scope.terminal_id } : {}),
      },
    };
  }

  regionalTerminalWhere(scope: AccessScope): {
    regional_id?: number;
    terminal_id?: number;
  } {
    if (scope.unrestricted) return {};
    return {
      ...(scope.regional_id ? { regional_id: scope.regional_id } : {}),
      ...(scope.terminal_id ? { terminal_id: scope.terminal_id } : {}),
    };
  }

  buildJakartaWindows(now: Date) {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const todayKey = formatter.format(now);
    const [year, month, day] = todayKey.split('-').map(Number);
    const startOfToday = this.jakartaLocalToUtc(year, month, day);
    const startOfMonth = this.jakartaLocalToUtc(year, month, 1);
    const trendStart = this.jakartaLocalToUtc(year, month, day - 29);

    const trendDates: string[] = [];
    for (let i = 29; i >= 0; i -= 1) {
      const date = this.jakartaLocalToUtc(year, month, day - i);
      trendDates.push(formatter.format(date));
    }

    return { startOfToday, startOfMonth, trendStart, trendDates, todayKey };
  }

  formatJakartaDate(date: Date): string {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  }

  private jakartaLocalToUtc(year: number, month: number, day: number): Date {
    // Asia/Jakarta is UTC+7 with no DST.
    return new Date(Date.UTC(year, month - 1, day, -7, 0, 0, 0));
  }

  private buildPendingActions(input: {
    tvcPending: number;
    tvcFollowUpOpen: number;
    rotasiPending: number;
    vulkanisirProses: number;
    documentsExpired: number;
  }): DashboardPendingAction[] {
    return [
      {
        key: 'tvc_pending',
        label: 'TVC Approval',
        count: input.tvcPending,
        severity: 'processing',
        icon: 'eye',
      },
      {
        key: 'tvc_follow_up_open',
        label: 'TVC Follow-up',
        count: input.tvcFollowUpOpen,
        severity: 'error',
        icon: 'alert',
      },
      {
        key: 'rotasi_pending',
        label: 'Rotasi Menunggu',
        count: input.rotasiPending,
        severity: 'default',
        icon: 'swap',
      },
      {
        key: 'vulkanisir_proses',
        label: 'Vulkanisir Proses',
        count: input.vulkanisirProses,
        severity: 'warning',
        icon: 'tool',
      },
      {
        key: 'documents_expired',
        label: 'Dokumen Expired',
        count: input.documentsExpired,
        severity: 'error',
        icon: 'file-exclamation',
      },
    ];
  }

  private buildCriticalFleets(
    rows: Array<{
      actual_rtd_mm: Prisma.Decimal | null;
      vehicle: { fleet_code: string } | null;
    }>,
  ): DashboardCriticalFleet[] {
    const minByFleet = new Map<string, number>();
    for (const row of rows) {
      if (!row.vehicle || row.actual_rtd_mm == null) continue;
      const tread = Number(row.actual_rtd_mm);
      const current = minByFleet.get(row.vehicle.fleet_code);
      if (current === undefined || tread < current) {
        minByFleet.set(row.vehicle.fleet_code, tread);
      }
    }

    return [...minByFleet.entries()]
      .sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]))
      .slice(0, 5)
      .map(([mt_number, min_tread_mm], index) => ({
        rank: index + 1,
        mt_number,
        min_tread_mm: Number(min_tread_mm.toFixed(2)),
        severity: this.treadSeverity(min_tread_mm),
      }));
  }

  private buildAlerts(input: {
    criticalFleets: DashboardCriticalFleet[];
    expiredDocuments: Array<
      Record<(typeof DOCUMENT_EXPIRY_FIELDS)[number], Date | null> & {
        updated_at: Date;
        vehicle: { fleet_code: string };
      }
    >;
    now: Date;
  }): DashboardAlert[] {
    const alerts: DashboardAlert[] = [];

    for (const fleet of input.criticalFleets.filter((item) => item.min_tread_mm < WARNING_TREAD_MM)) {
      alerts.push({
        severity: fleet.severity,
        title: 'Ban Tread Kritis',
        description: `${fleet.mt_number} — tread depth ${fleet.min_tread_mm}mm (batas min ${CRITICAL_TREAD_MM}mm)`,
        occurred_at: input.now.toISOString(),
      });
    }

    for (const doc of input.expiredDocuments) {
      const expired = DOCUMENT_EXPIRY_FIELDS.filter((field) => {
        const value = doc[field];
        return value instanceof Date && value < input.now;
      });
      if (expired.length === 0) continue;
      const labels = expired.map((field) => DOCUMENT_LABELS[field]).join(', ');
      const earliest = expired
        .map((field) => doc[field] as Date)
        .sort((a, b) => a.getTime() - b.getTime())[0];
      alerts.push({
        severity: 'error',
        title: 'Dokumen Expired',
        description: `${doc.vehicle.fleet_code} — ${labels}`,
        occurred_at: earliest.toISOString(),
      });
    }

    return alerts
      .sort((a, b) => {
        const severityRank = { error: 0, warning: 1, default: 2 } as const;
        const bySeverity = severityRank[a.severity] - severityRank[b.severity];
        if (bySeverity !== 0) return bySeverity;
        return new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime();
      })
      .slice(0, 10);
  }

  private buildPipeline(input: {
    vulkanisirProses: number;
    afkirThisMonth: number;
    rotasiThisMonth: number;
    documentCompliancePct: number;
  }): DashboardPipelineItem[] {
    const numericMax = Math.max(
      input.vulkanisirProses,
      input.afkirThisMonth,
      input.rotasiThisMonth,
      1,
    );

    return [
      {
        key: 'vulkanisir_proses',
        label: 'Vulkanisir Pipeline',
        value: input.vulkanisirProses,
        percent: Math.round((input.vulkanisirProses / numericMax) * 100),
        icon: 'tool',
      },
      {
        key: 'afkir_this_month',
        label: 'Afkir Bulan Ini',
        value: input.afkirThisMonth,
        percent: Math.round((input.afkirThisMonth / numericMax) * 100),
        icon: 'delete',
      },
      {
        key: 'rotasi_this_month',
        label: 'Rotasi Bulan Ini',
        value: input.rotasiThisMonth,
        percent: Math.round((input.rotasiThisMonth / numericMax) * 100),
        icon: 'swap',
      },
      {
        key: 'document_compliance',
        label: 'Kepatuhan Dokumen',
        value: `${input.documentCompliancePct}%`,
        percent: input.documentCompliancePct,
        icon: 'file-done',
      },
    ];
  }

  private isDocumentExpired(
    doc: Partial<Record<(typeof DOCUMENT_EXPIRY_FIELDS)[number], Date | null>>,
    now: Date,
  ): boolean {
    return DOCUMENT_EXPIRY_FIELDS.some((field) => {
      const value = doc[field];
      return value instanceof Date && value < now;
    });
  }

  private treadSeverity(mm: number): 'error' | 'warning' | 'default' {
    if (mm < CRITICAL_TREAD_MM) return 'error';
    if (mm < WARNING_TREAD_MM) return 'warning';
    return 'default';
  }
}
