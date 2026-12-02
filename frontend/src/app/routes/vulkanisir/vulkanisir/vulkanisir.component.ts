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
  VULKANISIR_STATUS_COLORS,
  VULKANISIR_STATUS_OPTIONS,
  SessionService,
  Vulkanisir,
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
  selector: 'app-vulkanisir',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, LintasDataTableCardComponent, LintasTableFiltersCardComponent],
  templateUrl: './vulkanisir.component.html',
  styleUrls: ['./vulkanisir.component.less'],
})
export class VulkanisirComponent {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly router = inject(Router);
  private readonly session = inject(SessionService);

  readonly canCreate = computed(() => this.session.hasPermission(PERMISSIONS.VULKANISIR.CREATE));

  readonly filtersVisible = signal(false);
  readonly statusFilter = signal('');
  readonly statusOptions = VULKANISIR_STATUS_OPTIONS;

  readonly filterQuery = computed(() => ({
    ...(this.statusFilter() ? { status: this.statusFilter() } : {}),
  }));

  get tableActions(): DataTableActionInput[] {
    const actions: DataTableActionInput[] = [];
    if (this.canCreate()) {
      actions.push({ type: 'add', label: 'Kirim Vulkanisir', primary: true });
    }
    actions.push({ type: 'refresh' });
    return actions;
  }

  readonly tableUrl = 'vulkanisir';

  columns: STColumn[] = [
    { title: 'Log ID', index: 'log_id', width: '200px' },
    { title: 'No. Seri', index: 'serial_number', width: '120px' },
    { title: 'Emboss', index: 'emboss_before', width: '140px' },
    { title: 'Merk', index: 'brand', width: '120px' },
    { title: 'Ukuran', index: 'tire_size_label', width: '110px' },
    { title: 'Vendor', index: 'vendor_name', width: '160px' },
    { title: 'Inspector', index: 'inspector_name', width: '140px' },
    {
      title: 'Tgl Kirim',
      index: 'sent_at',
      width: '140px',
      type: 'date',
      dateFormat: 'dd MMM yyyy',
    },
    {
      title: 'Status',
      index: 'status',
      width: '120px',
      type: 'tag',
      tag: Object.fromEntries(
        VULKANISIR_STATUS_OPTIONS.map((item) => [
          item.value,
          { text: item.label, color: VULKANISIR_STATUS_COLORS[item.value] },
        ]),
      ),
    },
    {
      title: 'Actions',
      fixed: 'right',
      width: '80px',
      buttons: [{ icon: 'eye', tooltip: 'Detail', click: (item: Vulkanisir) => this.view(item) }],
    },
  ];

  onTableAction(type: DataTableActionEmit): void {
    if (type === 'add') {
      this.router.navigate(['/vulkanisir/new']);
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

  view(item: Vulkanisir): void {
    this.router.navigate(['/vulkanisir', item.id]);
  }
}
