import { Prisma } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;
  let prisma: {
    user: { findUnique: ReturnType<typeof vi.fn> };
    vehicle: { count: ReturnType<typeof vi.fn>; groupBy: ReturnType<typeof vi.fn> };
    inventoryBan: {
      groupBy: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
    };
    tireVisualCheck: { findMany: ReturnType<typeof vi.fn>; count: ReturnType<typeof vi.fn> };
    logRotasiBan: { count: ReturnType<typeof vi.fn> };
    logVulkanisir: { count: ReturnType<typeof vi.fn> };
    vehicleDocument: { findMany: ReturnType<typeof vi.fn> };
    regional: { findMany: ReturnType<typeof vi.fn> };
    terminal: { findMany: ReturnType<typeof vi.fn> };
  };

  const superUser: JwtPayload = {
    sub: 1,
    email: 'admin@lintas.local',
    username: 'admin',
    role: 'super_admin',
    permissions: ['dashboard.read'],
    is_superadmin: true,
  };

  beforeEach(() => {
    prisma = {
      user: { findUnique: vi.fn() },
      vehicle: { count: vi.fn(), groupBy: vi.fn() },
      inventoryBan: { groupBy: vi.fn(), findMany: vi.fn(), count: vi.fn() },
      tireVisualCheck: { findMany: vi.fn(), count: vi.fn() },
      logRotasiBan: { count: vi.fn() },
      logVulkanisir: { count: vi.fn() },
      vehicleDocument: { findMany: vi.fn() },
      regional: { findMany: vi.fn() },
      terminal: { findMany: vi.fn() },
    };

    service = new DashboardService(prisma as never);
  });

  it('resolves unrestricted scope for superadmin', async () => {
    await expect(service.resolveScope(superUser)).resolves.toEqual({ unrestricted: true });
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('scopes non-super users by terminal when set', async () => {
    prisma.user.findUnique.mockResolvedValue({
      is_superadmin: false,
      regional_id: 3,
      terminal_id: 12,
      role: { is_super: false },
    });

    await expect(
      service.resolveScope({
        ...superUser,
        sub: 9,
        is_superadmin: false,
        role: 'user',
      }),
    ).resolves.toEqual({
      unrestricted: false,
      regional_id: 3,
      terminal_id: 12,
    });
  });

  it('builds vehicle and ban where clauses from scope', () => {
    expect(service.vehicleWhere({ unrestricted: true })).toEqual({});
    expect(
      service.vehicleWhere({ unrestricted: false, regional_id: 2, terminal_id: 5 }),
    ).toEqual({ regional_id: 2, terminal_id: 5 });
    expect(
      service.banWhere({ unrestricted: false, regional_id: 2, terminal_id: 5 }),
    ).toEqual({ warehouse: { regional_id: 2, terminal_id: 5 } });
  });

  it('aggregates summary from prisma counts', async () => {
    prisma.vehicle.count.mockResolvedValue(2);
    prisma.inventoryBan.groupBy.mockResolvedValue([
      { status: 'Terpasang', _count: { _all: 4 } },
      { status: 'Gudang', _count: { _all: 1 } },
      { status: 'Afkir', _count: { _all: 1 } },
    ]);
    prisma.tireVisualCheck.findMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          id: 1,
          fleet_code: 'MT-1',
          company_name: 'PT A',
          terminal_id: 5,
          status_approval: 'Pending',
          inspected_at: new Date('2026-07-16T01:00:00.000Z'),
        },
      ]);
    prisma.vehicle.groupBy.mockResolvedValue([{ regional_id: 1, _count: { _all: 2 } }]);
    prisma.tireVisualCheck.count.mockResolvedValueOnce(1).mockResolvedValueOnce(2);
    prisma.logRotasiBan.count.mockResolvedValueOnce(0).mockResolvedValueOnce(1);
    prisma.logVulkanisir.count.mockResolvedValue(2);
    prisma.vehicleDocument.findMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ stnk_expires_at: new Date('2099-01-01') }]);
    prisma.inventoryBan.findMany.mockResolvedValue([
      {
        actual_rtd_mm: new Prisma.Decimal('2.1'),
        updated_at: new Date(),
        vehicle: { fleet_code: 'MT-1' },
      },
    ]);
    prisma.inventoryBan.count.mockResolvedValue(1);
    prisma.regional.findMany.mockResolvedValue([
      { id: 1, code: 'MOR-1', name: 'MOR I Pertamina' },
    ]);
    prisma.terminal.findMany.mockResolvedValue([{ id: 5, name: 'Jakarta' }]);

    const summary = await service.getSummary(superUser);

    expect(summary.stats).toEqual({
      total_armada: 2,
      ban_terpasang: 4,
      stock_gudang: 1,
      ban_afkir: 1,
    });
    expect(summary.ban_status).toHaveLength(5);
    expect(summary.inspection_trend).toHaveLength(30);
    expect(summary.regional_performance[0]).toMatchObject({
      code: 'MOR-1',
      active_fleet: 2,
    });
    expect(summary.pending_actions.find((item) => item.key === 'tvc_pending')?.count).toBe(1);
    expect(summary.pending_actions.find((item) => item.key === 'tvc_follow_up_open')?.count).toBe(2);
    expect(summary.critical_fleets[0]).toMatchObject({
      mt_number: 'MT-1',
      min_tread_mm: 2.1,
      severity: 'error',
    });
    expect(summary.recent_inspections[0].terminal).toBe('Jakarta');
    expect(summary.pipeline.find((item) => item.key === 'document_compliance')?.value).toBe(
      '100%',
    );
  });
});
