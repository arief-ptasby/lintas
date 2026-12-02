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
  PERMISSIONS,
  ROTASI_STATUS_APPROVAL_COLORS,
  ROTASI_STATUS_APPROVAL_OPTIONS,
  Rotasi,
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
  selector: 'app-rotasi',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, LintasDataTableCardComponent, LintasTableFiltersCardComponent],
  templateUrl: './rotasi.component.html',
  styleUrls: ['./rotasi.component.less'],
})
export class RotasiComponent {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly router = inject(Router);
  private readonly session = inject(SessionService);

  readonly canCreate = computed(() => this.session.hasPermission(PERMISSIONS.ROTASI.CREATE));

  readonly filtersVisible = signal(false);
  readonly statusFilter = signal('');
  readonly statusOptions = ROTASI_STATUS_APPROVAL_OPTIONS;

  readonly filterQuery = computed(() => ({
    ...(this.statusFilter() ? { status_approval: this.statusFilter() } : {}),
  }));

  get tableActions(): DataTableActionInput[] {
    const actions: DataTableActionInput[] = [];
    if (this.canCreate()) {
      actions.push({ type: 'add', label: 'Tambah Rotasi', primary: true });
    }
    actions.push({ type: 'refresh' });
    return actions;
  }

  readonly tableUrl = 'rotasi';

  columns: STColumn[] = [
    { title: 'Log ID', index: 'log_id', width: '200px' },
    { title: 'MT Asal', index: 'source_fleet_code', width: '110px' },
    { title: 'Pos Asal', index: 'source_position', width: '90px' },
    { title: 'Seri Asal', index: 'source_serial_number', width: '120px' },
    { title: 'MT Tujuan', index: 'target_fleet_code', width: '110px' },
    { title: 'Pos Tujuan', index: 'target_position', width: '90px' },
    {
      title: 'Seri Tujuan',
      index: 'target_serial_number',
      width: '120px',
      format: (item: Rotasi) => item.target_serial_number ?? '—',
    },
    { title: 'Pengaju', index: 'submitter_name', width: '140px' },
    {
      title: 'Tanggal',
      index: 'submitted_at',
      width: '150px',
      type: 'date',
      dateFormat: 'dd MMM yyyy HH:mm',
    },
    {
      title: 'Status',
      index: 'status_approval',
      width: '120px',
      type: 'tag',
      tag: Object.fromEntries(
        ROTASI_STATUS_APPROVAL_OPTIONS.map((item) => [
          item.value,
          { text: item.label, color: ROTASI_STATUS_APPROVAL_COLORS[item.value] },
        ]),
      ),
    },
    {
      title: 'Actions',
      fixed: 'right',
      width: '80px',
      buttons: [{ icon: 'eye', tooltip: 'Detail', click: (item: Rotasi) => this.view(item) }],
    },
  ];

  onTableAction(type: DataTableActionEmit): void {
    if (type === 'add') {
      this.router.navigate(['/rotasi/new']);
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

  view(item: Rotasi): void {
    this.router.navigate(['/rotasi', item.id]);
  }
}
