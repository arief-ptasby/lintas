import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  PERMISSIONS,
  SessionService,
  TVC_STATUS_APPROVAL_COLORS,
  TVC_STATUS_APPROVAL_OPTIONS,
  TireVisualCheck,
  tvcFollowUpStatusColor,
  tvcStatusAkhirColor,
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
  selector: 'app-tire-visual-check',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, LintasDataTableCardComponent, LintasTableFiltersCardComponent],
  templateUrl: './tire-visual-check.component.html',
  styleUrls: ['./tire-visual-check.component.less'],
})
export class TireVisualCheckComponent implements AfterViewInit {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly session = inject(SessionService);

  readonly canCreate = computed(() =>
    this.session.hasPermission(PERMISSIONS.TIRE_VISUAL_CHECK.CREATE),
  );

  readonly filtersVisible = signal(false);
  readonly statusFilter = signal('');
  readonly followUpFilter = signal(this.route.snapshot.queryParamMap.get('follow_up_status') ?? '');
  readonly statusOptions = TVC_STATUS_APPROVAL_OPTIONS;
  readonly followUpOptions = [
    { value: 'OPEN', label: 'OPEN' },
    { value: 'PARTIAL', label: 'PARTIAL' },
    { value: 'CLOSED', label: 'CLOSED' },
  ];

  /** Explicit width so fixed Actions column stays aligned after Follow-up was added. */
  readonly tableScroll = { x: '1520px' };

  readonly filterQuery = computed(() => ({
    ...(this.statusFilter() ? { status_approval: this.statusFilter() } : {}),
    ...(this.followUpFilter() ? { follow_up_status: this.followUpFilter() } : {}),
  }));

  get tableActions(): DataTableActionInput[] {
    const actions: DataTableActionInput[] = [];
    if (this.canCreate()) {
      actions.push({ type: 'add', label: 'Tambah TVC', primary: true });
    }
    actions.push({ type: 'refresh' });
    return actions;
  }

  readonly tableUrl = 'tire-visual-check';

  columns: STColumn[] = [
    { title: 'Log ID', index: 'log_id', width: '200px' },
    { title: 'ID MT', index: 'fleet_code', width: '110px' },
    { title: 'Nopol', index: 'plate_number', width: '120px' },
    {
      title: 'Perusahaan',
      index: 'company_name',
      width: '160px',
      format: (item: TireVisualCheck) => item.company_name ?? '—',
    },
    { title: 'Inspector', index: 'inspector_name', width: '140px' },
    {
      title: 'Tanggal',
      index: 'inspected_at',
      width: '150px',
      type: 'date',
      dateFormat: 'dd MMM yyyy HH:mm',
    },
    {
      title: 'Hasil',
      index: 'status_akhir',
      width: '90px',
      type: 'tag',
      tag: {
        GO: { text: 'GO', color: tvcStatusAkhirColor('GO') },
        'NO GO': { text: 'NO GO', color: tvcStatusAkhirColor('NO GO') },
      },
    },
    {
      title: 'Approval',
      index: 'status_approval',
      width: '120px',
      type: 'tag',
      tag: Object.fromEntries(
        TVC_STATUS_APPROVAL_OPTIONS.map((item) => [
          item.value,
          { text: item.label, color: TVC_STATUS_APPROVAL_COLORS[item.value] },
        ]),
      ),
    },
    {
      title: 'Follow-up',
      index: 'follow_up_status',
      width: '110px',
      type: 'tag',
      default: '—',
      tag: {
        OPEN: { text: 'OPEN', color: tvcFollowUpStatusColor('OPEN') },
        PARTIAL: { text: 'PARTIAL', color: tvcFollowUpStatusColor('PARTIAL') },
        CLOSED: { text: 'CLOSED', color: tvcFollowUpStatusColor('CLOSED') },
        '—': { text: '—', color: 'default' },
      },
    },
    { title: 'Ban Dicek', index: 'total_tires_checked', width: '90px' },
    {
      title: 'Actions',
      fixed: 'right',
      width: '80px',
      buttons: [
        { icon: 'eye', tooltip: 'Detail', click: (item: TireVisualCheck) => this.view(item) },
      ],
    },
  ];

  ngAfterViewInit(): void {
    const query = this.filterQuery();
    if (Object.keys(query).length === 0) return;
    this.filtersVisible.set(true);
    // Defer so ST finishes its first bind before reset applies dashboard deep-link filters.
    queueMicrotask(() => this.table.reset(query));
  }

  onTableAction(type: DataTableActionEmit): void {
    if (type === 'add') {
      this.router.navigate(['/tire-visual-check/new']);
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
    this.followUpFilter.set('');
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
      replaceUrl: true,
    });
    this.table.reset({});
  }

  view(item: TireVisualCheck): void {
    this.router.navigate(['/tire-visual-check', item.id]);
  }
}
