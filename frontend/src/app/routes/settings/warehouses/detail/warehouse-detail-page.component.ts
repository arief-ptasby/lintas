import { DecimalPipe } from '@angular/common';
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
  WarehousesService,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { injectMutation, injectQuery } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-warehouse-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, RouterLink, DecimalPipe, LintasSelectComponent],
  templateUrl: './warehouse-detail-page.component.html',
  styleUrls: ['./warehouse-detail-page.component.less'],
})
export class WarehouseDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly warehousesService = inject(WarehousesService);
  private readonly inventoryBansService = inject(InventoryBansService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly headerActions = viewChild<TemplateRef<void>>('headerActionsTpl');
  readonly stockCardExtra = viewChild<TemplateRef<void>>('stockCardExtraTpl');
  readonly permissions = PERMISSIONS.WAREHOUSES;
  readonly banPermissions = PERMISSIONS.INVENTORY_BANS;

  readonly warehouseId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly warehouseQuery = injectWarehouseDetailQuery(() => this.warehouseId());

  readonly canUpdate = computed(() => this.session.hasPermission(this.permissions.UPDATE));
  readonly canDelete = computed(() => this.session.hasPermission(this.permissions.DELETE));
  readonly canReadBans = computed(() => this.session.hasPermission(this.banPermissions.READ));
  readonly canCreateBan = computed(() => this.session.hasPermission(this.banPermissions.CREATE));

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
}
