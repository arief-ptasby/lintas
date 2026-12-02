import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  PERMISSIONS,
  SessionService,
  WarehousePutawayService,
  WarehouseStorageZonesService,
  WarehousesService,
  mutationErrorMessage,
  toQueryFn,
  warehouseStorageTypeLabel,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { injectMutation, injectQuery } from '@tanstack/angular-query-experimental';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-warehouse-putaway-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SHARED_IMPORTS,
    PageHeaderModule,
    FormsModule,
    NzModalModule,
    NzCheckboxModule,
    LintasSelectComponent,
  ],
  templateUrl: './warehouse-putaway-page.component.html',
  styleUrls: ['./warehouse-putaway-page.component.less'],
})
export class WarehousePutawayPageComponent {
  private readonly putawayService = inject(WarehousePutawayService);
  private readonly warehousesService = inject(WarehousesService);
  private readonly zonesService = inject(WarehouseStorageZonesService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly storageTypeLabel = warehouseStorageTypeLabel;
  readonly canPutaway = computed(() => this.session.hasPermission(PERMISSIONS.WAREHOUSE_PUTAWAY.CREATE));
  readonly warehouseId = signal<number | null>(null);
  readonly searchQ = signal('');
  readonly page = signal(1);
  readonly selectedBanIds = signal<number[]>([]);
  readonly putawayOpen = signal(false);
  readonly targetZoneId = signal<number | null>(null);
  readonly putawayNotes = signal('');

  readonly warehousesQuery = injectQuery(() => ({
    queryKey: ['warehouses', 'putaway'],
    queryFn: toQueryFn(this.warehousesService.list({ per_page: 200 })),
  }));

  readonly warehouseOptions = computed(() => {
    const rows = this.warehousesQuery.data()?.data ?? [];
    return rows.map((w) => ({ value: w.id, label: `${w.code} · ${w.name}` }));
  });

  readonly stagingQuery = injectQuery(() => {
    const warehouseId = this.warehouseId();
    return {
      queryKey: ['warehouse-putaway', 'staging', warehouseId ?? 0, this.page(), this.searchQ()],
      queryFn: toQueryFn(
        this.putawayService.listStaging({
          warehouse_id: warehouseId ?? undefined,
          page: this.page(),
          per_page: 20,
          q: this.searchQ().trim() || undefined,
        }),
      ),
      enabled: warehouseId != null,
    };
  });

  readonly zonesQuery = injectQuery(() => {
    const warehouseId = this.warehouseId();
    return {
      queryKey: ['warehouse-zones', warehouseId ?? 0],
      queryFn: toQueryFn(this.zonesService.list(warehouseId!)),
      enabled: warehouseId != null,
    };
  });

  readonly targetZoneOptions = computed(() => {
    const zones = this.zonesQuery.data() ?? [];
    return zones
      .filter((z) => !z.is_staging && z.is_active)
      .map((z) => ({
        value: z.id,
        label: `${z.code} · ${z.name} (${z.capacity_current}/${z.capacity_max ?? '∞'})`,
      }));
  });

  readonly putawayMutation = injectMutation(() => ({
    mutationFn: () => {
      const warehouseId = this.warehouseId();
      const zoneId = this.targetZoneId();
      const banIds = this.selectedBanIds();
      if (!warehouseId || !zoneId || banIds.length === 0) {
        return Promise.reject(new Error('Data putaway tidak lengkap'));
      }
      return lastValueFrom(
        this.putawayService.execute({
          warehouse_id: warehouseId,
          target_zone_id: zoneId,
          inventory_ban_ids: banIds,
          notes: this.putawayNotes().trim() || undefined,
        }),
      );
    },
    onSuccess: (result) => {
      this.msg.success(`${result.moved_count} ban berhasil di-putaway`);
      result.warnings.forEach((w) => this.msg.warning(w));
      this.putawayOpen.set(false);
      this.selectedBanIds.set([]);
      this.putawayNotes.set('');
      void this.stagingQuery.refetch();
      void this.zonesQuery.refetch();
    },
    onError: (err) => this.msg.error(mutationErrorMessage(err, 'Gagal putaway')),
  }));

  toggleBan(id: number, checked: boolean): void {
    this.selectedBanIds.update((list) =>
      checked ? [...new Set([...list, id])] : list.filter((x) => x !== id),
    );
  }

  openPutaway(): void {
    if (this.selectedBanIds().length === 0) {
      this.msg.warning('Pilih minimal satu ban di staging');
      return;
    }
    this.targetZoneId.set(null);
    this.putawayNotes.set('');
    this.putawayOpen.set(true);
  }

  submitPutaway(): void {
    if (!this.targetZoneId()) {
      this.msg.warning('Pilih zona tujuan');
      return;
    }
    this.putawayMutation.mutate();
  }

  onWarehouseChange(id: number | null): void {
    this.warehouseId.set(id);
    this.page.set(1);
    this.selectedBanIds.set([]);
  }
}