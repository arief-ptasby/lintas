import {
  ChangeDetectionStrategy,
  Component,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  InventoryBan,
  InventoryBansService,
  PERMISSIONS,
  SessionService,
  TIRE_CONDITION_OPTIONS,
  TIRE_INVENTORY_STATUS_OPTIONS,
  TIRE_STATUS_COLORS,
  TireInventoryStatus,
  mutationErrorMessage,
} from '@core';
import { STColumn } from '@delon/abc/st';
import {
  DataTableActionEmit,
  DataTableActionInput,
  LintasDataTableCardComponent,
  LintasTableFiltersCardComponent,
  SHARED_IMPORTS,
} from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-inventory-bans',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, LintasDataTableCardComponent, LintasTableFiltersCardComponent],
  templateUrl: './inventory-bans.component.html',
  styleUrls: ['./inventory-bans.component.less'],
})
export class InventoryBansComponent {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly inventoryBansService = inject(InventoryBansService);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly canCreate = computed(() =>
    this.session.hasPermission(PERMISSIONS.INVENTORY_BANS.CREATE),
  );
  readonly canUpdate = computed(() =>
    this.session.hasPermission(PERMISSIONS.INVENTORY_BANS.UPDATE),
  );
  readonly canDelete = computed(() =>
    this.session.hasPermission(PERMISSIONS.INVENTORY_BANS.DELETE),
  );

  readonly filtersVisible = signal(false);
  readonly statusFilter = signal<TireInventoryStatus | ''>('');
  readonly conditionFilter = signal('');
  readonly fleetCodeFilter = signal('');
  readonly tirePositionFilter = signal('');

  readonly statusOptions = TIRE_INVENTORY_STATUS_OPTIONS;
  readonly conditionOptions = TIRE_CONDITION_OPTIONS;

  readonly filterQuery = computed(() => ({
    ...(this.statusFilter() ? { status: this.statusFilter() } : {}),
    ...(this.conditionFilter() ? { condition: this.conditionFilter() } : {}),
    ...(this.fleetCodeFilter().trim() ? { fleet_code: this.fleetCodeFilter().trim() } : {}),
    ...(this.tirePositionFilter().trim()
      ? { tire_position: this.tirePositionFilter().trim() }
      : {}),
  }));

  get tableActions(): DataTableActionInput[] {
    const actions: DataTableActionInput[] = [];
    if (this.canCreate()) {
      actions.push({ type: 'add', label: 'Tambah Ban', primary: true });
    }
    actions.push({ type: 'refresh' });
    return actions;
  }

  readonly tableUrl = 'inventory-bans';

  columns: STColumn[] = [
    { title: 'No Seri', index: 'serial_number', width: '140px' },
    { title: 'No Embos', index: 'emboss_number', width: '140px' },
    {
      title: 'Merk / Ukuran',
      index: 'brand',
      format: (item: InventoryBan) => `${item.brand} / ${item.tire_size?.dimension ?? '-'}`,
    },
    { title: 'Kondisi', index: 'condition', width: '110px' },
    {
      title: 'Status',
      index: 'status',
      width: '130px',
      type: 'tag',
      tag: Object.fromEntries(
        TIRE_INVENTORY_STATUS_OPTIONS.map((item) => [
          item.value,
          { text: item.label, color: TIRE_STATUS_COLORS[item.value] },
        ]),
      ),
    },
    {
      title: 'ID MT',
      index: 'vehicle',
      width: '120px',
      format: (item: InventoryBan) => item.vehicle?.fleet_code ?? '—',
    },
    {
      title: 'Posisi',
      index: 'tire_position',
      width: '90px',
      format: (item: InventoryBan) => item.tire_position ?? '—',
    },
    { title: 'KM', index: 'odometer_km', width: '90px' },
    {
      title: 'Actions',
      fixed: 'right',
      width: '120px',
      buttons: [
        { icon: 'eye', tooltip: 'Detail', click: (item: InventoryBan) => this.view(item) },
        {
          icon: 'edit',
          tooltip: 'Edit',
          iif: () => this.canUpdate(),
          click: (item: InventoryBan) => this.edit(item),
        },
        {
          icon: 'delete',
          tooltip: 'Hapus',
          className: 'text-error',
          pop: 'Hapus ban ini?',
          iif: () => this.canDelete(),
          click: (item: InventoryBan) => this.remove(item),
        },
      ],
    },
  ];

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.inventoryBansService.delete(id)),
    onSuccess: () => {
      this.msg.success('Data ban berhasil dihapus');
      this.table.reload();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus data ban'));
    },
  }));

  onTableAction(type: DataTableActionEmit): void {
    if (type === 'add') {
      this.router.navigate(['/inventory-ban/new']);
    }
  }

  onFiltersVisibleChange(visible: boolean): void {
    this.filtersVisible.set(visible);
  }

  applyFilters(): void {
    this.table.reset(this.filterQuery());
  }

  resetFilters(): void {
    this.statusFilter.set('');
    this.conditionFilter.set('');
    this.fleetCodeFilter.set('');
    this.tirePositionFilter.set('');
    this.table.reset({});
  }

  view(ban: InventoryBan): void {
    this.router.navigate(['/inventory-ban', ban.id]);
  }

  edit(ban: InventoryBan): void {
    this.router.navigate(['/inventory-ban', ban.id, 'edit']);
  }

  remove(ban: InventoryBan): void {
    this.deleteMutation.mutate(ban.id);
  }
}
