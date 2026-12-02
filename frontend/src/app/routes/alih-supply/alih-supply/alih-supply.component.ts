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
  ALIH_SUPPLY_STATUS_COLORS,
  ALIH_SUPPLY_STATUS_OPTIONS,
  AlihSupply,
  PERMISSIONS,
  SessionService,
} from '@core';
import { STColumn } from '@delon/abc/st';
import {
  DataTableActionEmit,
  DataTableActionInput,
  LintasDataTableCardComponent,
  LintasTableFiltersCardComponent,
  SHARED_IMPORTS,
} from '@shared';

@Component({
  selector: 'app-alih-supply',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, LintasDataTableCardComponent, LintasTableFiltersCardComponent],
  templateUrl: './alih-supply.component.html',
  styleUrls: ['./alih-supply.component.less'],
})
export class AlihSupplyComponent {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly router = inject(Router);
  private readonly session = inject(SessionService);

  readonly canCreate = computed(() => this.session.hasPermission(PERMISSIONS.ALIH_SUPPLY.CREATE));

  readonly filtersVisible = signal(false);
  readonly statusFilter = signal('');
  readonly statusOptions = ALIH_SUPPLY_STATUS_OPTIONS;

  readonly filterQuery = computed(() => ({
    ...(this.statusFilter() ? { status: this.statusFilter() } : {}),
  }));

  get tableActions(): DataTableActionInput[] {
    const actions: DataTableActionInput[] = [];
    if (this.canCreate()) {
      actions.push({ type: 'add', label: 'Ajukan Alih Supply', primary: true });
    }
    actions.push({ type: 'refresh' });
    return actions;
  }

  readonly tableUrl = 'alih-supply';

  columns: STColumn[] = [
    { title: 'Log ID', index: 'log_id', width: '200px' },
    {
      title: 'Armada',
      index: 'fleet_code',
      width: '160px',
      format: (item: AlihSupply) => `${item.fleet_code} · ${item.plate_number}`,
    },
    {
      title: 'Dari',
      index: 'from_regional_code',
      width: '140px',
      format: (item: AlihSupply) => `${item.from_regional_code} / ${item.from_terminal_code}`,
    },
    {
      title: 'Ke',
      index: 'to_regional_code',
      width: '140px',
      format: (item: AlihSupply) => `${item.to_regional_code} / ${item.to_terminal_code}`,
    },
    { title: 'Pengaju', index: 'submitter_name', width: '140px' },
    {
      title: 'Tgl Mulai',
      index: 'start_date',
      width: '120px',
      type: 'date',
      dateFormat: 'dd MMM yyyy',
    },
    {
      title: 'Status',
      index: 'status',
      width: '120px',
      type: 'tag',
      tag: Object.fromEntries(
        ALIH_SUPPLY_STATUS_OPTIONS.map((item) => [
          item.value,
          { text: item.label, color: ALIH_SUPPLY_STATUS_COLORS[item.value] },
        ]),
      ),
    },
    {
      title: 'Actions',
      fixed: 'right',
      width: '80px',
      buttons: [{ icon: 'eye', tooltip: 'Detail', click: (item: AlihSupply) => this.view(item) }],
    },
  ];

  onTableAction(type: DataTableActionEmit): void {
    if (type === 'add') {
      this.router.navigate(['/alih-supply/new']);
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
    this.table.reset({});
  }

  view(item: AlihSupply): void {
    this.router.navigate(['/alih-supply', item.id]);
  }
}
