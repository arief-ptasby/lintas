import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ST_PAGINATION } from '@core';
import { STChange, STColumn, STComponent, STPage, STReq, STRes, STSingleSort } from '@delon/abc/st';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Subject, debounceTime } from 'rxjs';

import {
  DATA_TABLE_ACTION_ICONS,
  DATA_TABLE_ACTION_LABELS,
  DataTableActionConfig,
  DataTableActionEmit,
  DataTableActionInput,
  DataTableActionType,
  normalizeDataTableActions,
} from './data-table-card.types';
import { SHARED_IMPORTS } from '../../shared-imports';

@Component({
  selector: 'lintas-data-table-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS],
  templateUrl: './data-table-card.component.html',
  styleUrls: ['./data-table-card.component.less'],
})
export class LintasDataTableCardComponent implements OnInit {
  @ViewChild('st') private readonly st!: STComponent;

  private readonly msg = inject(NzMessageService);
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly search$ = new Subject<void>();

  @Input({ required: true }) url!: string;
  @Input({ required: true }) columns!: STColumn[];
  @Input() req: STReq = ST_PAGINATION.req;
  @Input() page: STPage = ST_PAGINATION.page;
  @Input() singleSort: STSingleSort | null = ST_PAGINATION.singleSort;
  @Input() actions: DataTableActionInput[] = [{ type: 'add', primary: true }, { type: 'refresh' }];
  @Input() searchPlaceholder = 'Search...';
  @Input() showSearch = true;
  @Input() extraQuery: Record<string, unknown> = {};
  @Input() scroll: { x?: string | null; y?: string | null } = { x: '100%' };
  @Input() hasFilters = false;
  @Input() filtersVisible = false;
  /** Override export filename; defaults to route `data.title` (menu name). */
  @Input() exportFilename?: string;

  @Output() readonly action = new EventEmitter<DataTableActionEmit>();
  @Output() readonly searched = new EventEmitter<void>();
  @Output() readonly filtersVisibleChange = new EventEmitter<boolean>();

  q = '';
  totalAll = 0;
  totalFiltered = 0;
  pageStart = 0;
  pageEnd = 0;

  readonly tableRes: STRes = {
    reName: (result, _ctx) => {
      const list = (result?.data ?? []) as unknown[];
      const totalFiltered = Number(result?.total_filtered ?? result?.total ?? 0);
      const totalAll = Number(result?.total_all ?? totalFiltered);

      this.totalAll = totalAll;
      this.totalFiltered = totalFiltered;
      this.cdr.markForCheck();

      return { list, total: totalFiltered };
    },
  };

  ngOnInit(): void {
    this.search$.pipe(debounceTime(1000), takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.reset();
      this.searched.emit();
    });
  }

  get resolvedActions(): DataTableActionConfig[] {
    return normalizeDataTableActions(this.actions);
  }

  actionLabel(action: DataTableActionConfig): string {
    const type = action.type as DataTableActionType;
    return action.label ?? DATA_TABLE_ACTION_LABELS[type] ?? action.label ?? '';
  }

  actionIcon(action: DataTableActionConfig): string {
    if (action.icon) {
      return action.icon;
    }
    const type = action.type as DataTableActionType;
    return DATA_TABLE_ACTION_ICONS[type] ?? 'appstore';
  }

  onSearchInput(): void {
    this.search$.next();
  }

  toggleFilters(): void {
    this.filtersVisible = !this.filtersVisible;
    this.filtersVisibleChange.emit(this.filtersVisible);
  }

  onAction(action: DataTableActionConfig): void {
    if (action.type === 'refresh') {
      this.reload();
    } else if (action.type === 'export') {
      this.exportPage();
      return;
    }
    this.action.emit(action.type);
  }

  onTableChange(event: STChange): void {
    if (
      event.type === 'loaded' ||
      event.type === 'pi' ||
      event.type === 'ps' ||
      event.type === 'sort'
    ) {
      this.totalFiltered = event.total;
      this.updatePageRange(event.pi, event.ps);
      this.cdr.markForCheck();
    }
  }

  /** Export current page rows to Excel (client-side, no API call). */
  exportPage(): void {
    if (!this.st?._data?.length) {
      this.msg.warning('No data to export');
      return;
    }

    this.st.export(undefined, { filename: this.resolveExportFilename() });
  }

  private resolveExportFilename(): string {
    const base = this.exportFilename ?? this.resolveRouteTitle() ?? 'export';
    return base.endsWith('.xlsx') ? base : `${base}.xlsx`;
  }

  private resolveRouteTitle(): string | null {
    let child: ActivatedRoute | null = this.route;
    while (child?.firstChild) {
      child = child.firstChild;
    }
    return (child?.snapshot.data?.['title'] as string) ?? null;
  }

  private updatePageRange(pageIndex: number, pageSize: number): void {
    if (this.totalFiltered <= 0) {
      this.pageStart = 0;
      this.pageEnd = 0;
      return;
    }

    this.pageStart = (pageIndex - 1) * pageSize + 1;
    this.pageEnd = Math.min(pageIndex * pageSize, this.totalFiltered);
  }

  reload(): void {
    this.st.reload();
  }

  /**
   * Reload table with search `q` plus filters.
   * Pass `extra` to replace `extraQuery` for this request (do not merge),
   * so cleared filters are actually removed from the API params.
   */
  reset(extra?: Record<string, unknown>): void {
    this.st.reset({
      q: this.q,
      ...(extra !== undefined ? extra : this.extraQuery),
    });
  }
}
