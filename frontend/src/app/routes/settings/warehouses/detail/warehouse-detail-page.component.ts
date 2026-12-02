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
  InventoryBansService,
  injectWarehouseDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  PERMISSIONS,
  queryKeys,
  SessionService,
  TIRE_CONDITION_OPTIONS,
  TireCondition,
  toQueryFn,
  warehouseStorageTypeLabel,
  WarehousesService,
  WarehouseStorageZonesService,
  WAREHOUSE_STORAGE_TYPE_OPTIONS,
  WarehouseStorageZone,
  WarehouseStorageMovement,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { injectMutation, injectQuery } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { FormsModule } from '@angular/forms';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-warehouse-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SHARED_IMPORTS,
    PageHeaderModule,
    RouterLink,
    DecimalPipe,
    DatePipe,
    LintasSelectComponent,
    FormsModule,
    NzDrawerModule,
    NzModalModule,
  ],
  templateUrl: './warehouse-detail-page.component.html',
  styleUrls: ['./warehouse-detail-page.component.less'],
})
export class WarehouseDetailPageComponent {
  readonly storageTypeLabel = warehouseStorageTypeLabel;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly warehousesService = inject(WarehousesService);
  private readonly zonesService = inject(WarehouseStorageZonesService);
  private readonly inventoryBansService = inject(InventoryBansService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly headerActions = viewChild<TemplateRef<void>>('headerActionsTpl');
  readonly stockCardExtra = viewChild<TemplateRef<void>>('stockCardExtraTpl');
  readonly permissions = PERMISSIONS.WAREHOUSES;
  readonly banPermissions = PERMISSIONS.INVENTORY_BANS;
  readonly zonePermissions = PERMISSIONS.WAREHOUSE_STORAGE_ZONES;
  readonly storageTypeOptions = WAREHOUSE_STORAGE_TYPE_OPTIONS;

  readonly warehouseId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly warehouseQuery = injectWarehouseDetailQuery(() => this.warehouseId());

  readonly canUpdate = computed(() => this.session.hasPermission(this.permissions.UPDATE));
  readonly canDelete = computed(() => this.session.hasPermission(this.permissions.DELETE));
  readonly canReadBans = computed(() => this.session.hasPermission(this.banPermissions.READ));
  readonly canCreateBan = computed(() => this.session.hasPermission(this.banPermissions.CREATE));
  readonly canReadZones = computed(() => this.session.hasPermission(this.zonePermissions.READ));
  readonly canManageZones = computed(
    () =>
      this.session.hasPermission(this.zonePermissions.CREATE) ||
      this.session.hasPermission(this.zonePermissions.UPDATE),
  );
  readonly canDeleteZone = computed(() => this.session.hasPermission(this.zonePermissions.DELETE));

  readonly zoneCreateOpen = signal(false);
  readonly zoneName = signal('');
  readonly zoneStorageType = signal('RACKING');
  readonly zoneCapacityMax = signal<number | null>(null);
  readonly historyOpen = signal(false);
  readonly historyZone = signal<WarehouseStorageZone | null>(null);
  readonly historyPage = signal(1);

  readonly zonesQuery = injectQuery(() => {
    const warehouseId = this.warehouseId();
    return {
      queryKey: ['warehouse-storage-zones', warehouseId ?? 0],
      queryFn: toQueryFn(this.zonesService.list(warehouseId!)),
      enabled: warehouseId !== undefined && this.canReadZones(),
    };
  });

  readonly movementsQuery = injectQuery(() => {
    const warehouseId = this.warehouseId();
    const zone = this.historyZone();
    return {
      queryKey: ['warehouse-zone-movements', warehouseId ?? 0, zone?.id ?? 0, this.historyPage()],
      queryFn: toQueryFn(
        this.zonesService.listMovements(warehouseId!, zone!.id, this.historyPage(), 20),
      ),
      enabled:
        warehouseId !== undefined && zone != null && this.historyOpen() && this.canReadZones(),
    };
  });

  readonly page = signal(1);
  readonly perPage = 20;
  readonly conditionFilter = signal<TireCondition | ''>('');
  readonly searchQ = signal('');

  readonly conditionOptions = [{ value: '', label: 'Semua' }, ...TIRE_CONDITION_OPTIONS];

  readonly bansQuery = injectQuery(() => {
    const warehouseId = this.warehouseId();
    const condition = this.conditionFilter();
    const q = this.searchQ().trim();
    const filters = {
      page: this.page(),
      per_page: this.perPage,
      status: 'Gudang' as const,
      ...(condition ? { condition } : {}),
      ...(q ? { q } : {}),
    };

    return {
      queryKey: queryKeys.inventoryBans.byWarehouse(warehouseId ?? 0, filters),
      queryFn: toQueryFn(
        this.inventoryBansService.list({
          warehouse_id: warehouseId!,
          ...filters,
        }),
      ),
      enabled: warehouseId !== undefined && this.canReadBans(),
    };
  });

  readonly stockTitle = computed(() => {
    if (!this.canReadBans()) return 'Ban Tersedia';
    return `Ban Tersedia (${this.bansQuery.data()?.total ?? 0})`;
  });

  get warehouse() {
    return this.warehouseQuery.data();
  }

  get bans() {
    return this.bansQuery.data();
  }

  readonly showBanPagination = computed(() => {
    const total = this.bans?.total ?? 0;
    return total > this.perPage;
  });

  readonly createZoneMutation = injectMutation(() => ({
    mutationFn: () => {
      const warehouseId = this.warehouseId();
      if (!warehouseId) return Promise.reject(new Error('Gudang tidak valid'));
      return lastValueFrom(
        this.zonesService.create({
          warehouse_id: warehouseId,
          name: this.zoneName().trim(),
          storage_type: this.zoneStorageType(),
          capacity_max: this.zoneCapacityMax() ?? undefined,
        }),
      );
    },
    onSuccess: () => {
      this.msg.success('Zona berhasil ditambahkan');
      this.zoneCreateOpen.set(false);
      this.zoneName.set('');
      void this.zonesQuery.refetch();
    },
    onError: (err) => this.msg.error(mutationErrorMessage(err, 'Gagal menambah zona')),
  }));

  readonly deleteZoneMutation = injectMutation(() => ({
    mutationFn: (zoneId: number) => lastValueFrom(this.zonesService.remove(zoneId)),
    onSuccess: () => {
      this.msg.success('Zona dinonaktifkan');
      void this.zonesQuery.refetch();
    },
    onError: (err) => this.msg.error(mutationErrorMessage(err, 'Gagal menonaktifkan zona')),
  }));

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.warehousesService.delete(id)),
    onSuccess: () => {
      this.msg.success('Gudang berhasil dinonaktifkan');
      this.router.navigate(['/warehouses']);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menonaktifkan gudang'));
    },
  }));

  onConditionChange(value: TireCondition | ''): void {
    this.conditionFilter.set(value ?? '');
    this.page.set(1);
  }

  onSearchChange(value: string): void {
    this.searchQ.set(value);
    this.page.set(1);
  }

  onBanPageChange(page: number): void {
    this.page.set(page);
  }

  addBan(): void {
    const item = this.warehouse;
    if (!item) return;
    this.router.navigate(['/inventory-ban/new'], {
      queryParams: {
        warehouse_id: item.id,
        regional_id: item.regional.id,
        terminal_id: item.terminal.id,
      },
    });
  }

  edit(): void {
    const id = this.warehouseId();
    if (id) this.router.navigate(['/warehouses', id, 'edit']);
  }

  remove(): void {
    const id = this.warehouseId();
    if (id) this.deleteMutation.mutate(id);
  }

  back(): void {
    this.router.navigate(['/warehouses']);
  }

  openCreateZone(): void {
    this.zoneName.set('');
    this.zoneStorageType.set('RACKING');
    this.zoneCapacityMax.set(null);
    this.zoneCreateOpen.set(true);
  }

  submitCreateZone(): void {
    if (!this.zoneName().trim()) {
      this.msg.warning('Nama zona wajib diisi');
      return;
    }
    this.createZoneMutation.mutate();
  }

  openHistory(zone: WarehouseStorageZone): void {
    this.historyZone.set(zone);
    this.historyPage.set(1);
    this.historyOpen.set(true);
  }

  get historyMovements(): WarehouseStorageMovement[] {
    return this.movementsQuery.data()?.data ?? [];
  }
}
