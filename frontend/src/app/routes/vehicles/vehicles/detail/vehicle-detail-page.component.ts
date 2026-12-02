import { DatePipe, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AxleType,
  buildDocumentExpiryItems,
  injectVehicleDetailQuery,
  injectVehicleTireOverviewQuery,
  mutationErrorMessage,
  parseRouteId,
  PERMISSIONS,
  SessionService,
  TirePosition,
  VehicleMountedTire,
  VehiclesService,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import {
  ChassisPositionStatusMap,
  LintasAxleChassisVisualComponent,
  SHARED_IMPORTS,
} from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-vehicle-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SHARED_IMPORTS,
    PageHeaderModule,
    RouterLink,
    DatePipe,
    DecimalPipe,
    LintasAxleChassisVisualComponent,
  ],
  templateUrl: './vehicle-detail-page.component.html',
  styleUrls: ['./vehicle-detail-page.component.less'],
})
export class VehicleDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly vehiclesService = inject(VehiclesService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly headerActions = viewChild<TemplateRef<void>>('headerActionsTpl');

  /** 0 = Spesifikasi & Dokumen, 1 = Posisi Ban, 2 = Riwayat */
  readonly activeTab = signal(0);

  readonly vehicleId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly vehicleQuery = injectVehicleDetailQuery(() => this.vehicleId());

  readonly logPage = signal(1);
  readonly logPerPage = 20;
  readonly tireOverviewQuery = injectVehicleTireOverviewQuery(
    () => this.vehicleId(),
    () => this.logPage(),
    () => this.logPerPage,
    () => this.activeTab() >= 1,
  );

  readonly canUpdate = computed(() => this.session.hasPermission(PERMISSIONS.VEHICLES.UPDATE));
  readonly canDelete = computed(() => this.session.hasPermission(PERMISSIONS.VEHICLES.DELETE));
  readonly canMutasi = computed(() => this.session.hasPermission(PERMISSIONS.MUTASI.READ));
  readonly canDocRead = computed(() =>
    this.session.hasPermission(PERMISSIONS.VEHICLE_DOCUMENTS.READ),
  );
  readonly canDocCreate = computed(() =>
    this.session.hasPermission(PERMISSIONS.VEHICLE_DOCUMENTS.CREATE),
  );

  get vehicle() {
    return this.vehicleQuery.data();
  }

  get tireOverview() {
    return this.tireOverviewQuery.data();
  }

  readonly documentExpiryItems = computed(() => {
    const doc = this.vehicle?.vehicle_document;
    return doc ? buildDocumentExpiryItems(doc) : [];
  });

  readonly axleTypes = computed((): AxleType[] => {
    const types = (this.tireOverview?.axle.axle_types ?? []) as unknown[];
    return types.filter((t): t is AxleType => t === 'Single' || t === 'Dual');
  });

  readonly tirePositions = computed((): TirePosition[] => {
    const positions = (this.tireOverview?.axle.tire_positions ?? []) as Array<{
      name?: string;
      type?: string;
    }>;
    return positions
      .filter((p) => p?.name)
      .map((p) => ({
        name: String(p.name),
        type: (p.type === 'Cadangan' || p.type === 'Spare'
          ? p.type
          : 'Utama') as TirePosition['type'],
      }));
  });

  readonly positionStatus = computed((): ChassisPositionStatusMap => {
    const mounted = this.tireOverview?.mounted_tires ?? {};
    const map: ChassisPositionStatusMap = {};
    for (const pos of this.tirePositions()) {
      map[pos.name] = mounted[pos.name] ? 'ok' : 'empty';
    }
    return map;
  });

  readonly mountedEntries = computed(() => {
    const overview = this.tireOverview;
    if (!overview) return [] as Array<{ position: string; tire: VehicleMountedTire }>;

    const fromAxle = this.tirePositions()
      .map((pos) => {
        const tire = overview.mounted_tires[pos.name];
        return tire ? { position: pos.name, tire } : null;
      })
      .filter((entry): entry is { position: string; tire: VehicleMountedTire } => entry != null);

    const orphans = overview.orphan_tires.map((tire) => ({
      position: tire.tire_position ?? '—',
      tire,
    }));

    return [...fromAxle, ...orphans];
  });

  readonly summaryFilled = computed(() => this.tireOverview?.position_summary.filled ?? 0);
  readonly summaryTotal = computed(() => this.tireOverview?.position_summary.total ?? 0);
  readonly summaryComplete = computed(() => {
    const total = this.summaryTotal();
    return total > 0 && this.summaryFilled() === total;
  });

  hasChassis(): boolean {
    return this.axleTypes().length > 0 && this.tirePositions().length > 0;
  }

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.vehiclesService.delete(id)),
    onSuccess: () => {
      this.msg.success('Armada berhasil dihapus');
      this.router.navigate(['/vehicles']);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus armada'));
    },
  }));

  onTabChange(index: number): void {
    this.activeTab.set(index);
  }

  edit(): void {
    const id = this.vehicleId();
    if (id) {
      this.router.navigate(['/vehicles', id, 'edit']);
    }
  }

  remove(): void {
    const id = this.vehicleId();
    if (id) {
      this.deleteMutation.mutate(id);
    }
  }

  kelolaBan(): void {
    const id = this.vehicleId();
    if (id) {
      this.router.navigate(['/mutasi', id]);
    }
  }

  openBan(banId: number): void {
    this.router.navigate(['/inventory-ban', banId]);
  }

  openPrint(logId: number): void {
    this.router.navigate(['/mutasi/logs', logId, 'print']);
  }

  openBa(baId: number): void {
    this.router.navigate(['/berita-acara', baId]);
  }

  openDocument(docId: number): void {
    this.router.navigate(['/vehicle-documents', docId]);
  }

  addDocument(): void {
    const id = this.vehicleId();
    if (id) {
      this.router.navigate(['/vehicle-documents', 'new'], {
        queryParams: { vehicle_id: id },
      });
    }
  }

  onLogPageChange(page: number): void {
    this.logPage.set(page);
  }

  txnColor(type: string): string {
    switch (type) {
      case 'PASANG':
        return 'success';
      case 'LEPAS':
        return 'warning';
      case 'ROTASI':
        return 'processing';
      default:
        return 'default';
    }
  }

  showTireError(): boolean {
    return !this.tireOverviewQuery.isPending() && this.tireOverviewQuery.isError();
  }

  showLogPagination(): boolean {
    const logs = this.tireOverview?.transaction_logs;
    if (!logs) return false;
    return logs.total > logs.per_page;
  }

  statusColor(status: string): string {
    return status === 'ACTIVE' ? 'success' : 'default';
  }

  tireBrandSize(tire: VehicleMountedTire): string {
    return `${tire.brand} · ${tire.tire_size.dimension || tire.tire_size.size_code}`;
  }

  formatMountKm(km: number | null): string {
    if (km == null) return '—';
    return `${km.toLocaleString('id-ID')} KM`;
  }

  formatMountDate(value: string | null): string {
    return this.formatExpiryDate(value);
  }

  formatOdometer(value: number | null): string {
    if (value == null) return '—';
    return `${value.toLocaleString('id-ID')} KM`;
  }

  formatLogPosition(log: {
    transaction_type: string;
    tire_position: string | null;
    source_tire_position: string | null;
  }): string {
    if (log.transaction_type === 'ROTASI') {
      return `${log.source_tire_position ?? '—'} → ${log.tire_position ?? '—'}`;
    }
    return log.tire_position ?? '—';
  }

  formatLogFleet(log: {
    transaction_type: string;
    source_fleet_code: string | null;
    target_fleet_code: string | null;
  }): string {
    if (log.transaction_type === 'ROTASI') {
      return `${log.source_fleet_code ?? '—'} → ${log.target_fleet_code ?? '—'}`;
    }
    return log.target_fleet_code ?? log.source_fleet_code ?? '—';
  }

  canPrintLog(type: string): boolean {
    return this.canMutasi() && (type === 'PASANG' || type === 'LEPAS');
  }

  formatExpiryDate(value: string | null): string {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  back(): void {
    this.router.navigate(['/vehicles']);
  }
}
