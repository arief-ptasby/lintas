import {
  ChangeDetectionStrategy,
  Component,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { BERITA_ACARA_TYPE_OPTIONS, BeritaAcara, tvcStatusAkhirColor } from '@core';
import { STColumn } from '@delon/abc/st';
import {
  DataTableActionEmit,
  DataTableActionInput,
  LintasDataTableCardComponent,
  LintasTableFiltersCardComponent,
  SHARED_IMPORTS,
} from '@shared';

@Component({
  selector: 'app-berita-acara',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, LintasDataTableCardComponent, LintasTableFiltersCardComponent],
  templateUrl: './berita-acara.component.html',
  styleUrls: ['./berita-acara.component.less'],
})
export class BeritaAcaraComponent {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly router = inject(Router);

  readonly filtersVisible = signal(false);
  readonly typeFilter = signal('');
  readonly typeOptions = BERITA_ACARA_TYPE_OPTIONS;

  readonly filterQuery = computed(() => ({
    ...(this.typeFilter() ? { type: this.typeFilter() } : {}),
  }));

  get tableActions(): DataTableActionInput[] {
    return [{ type: 'refresh' }];
  }

  readonly tableUrl = 'berita-acara';

  columns: STColumn[] = [
    { title: 'Nomor BA', index: 'document_number', width: '180px' },
    {
      title: 'Tipe',
      index: 'type',
      width: '90px',
      type: 'tag',
      tag: {
        TVC: { text: 'TVC', color: 'blue' },
        MUT: { text: 'MUT', color: 'purple' },
        ROT: { text: 'ROT', color: 'orange' },
      },
    },
    {
      title: 'ID MT',
      index: 'fleet_code',
      width: '110px',
      format: (item: BeritaAcara) => item.fleet_code ?? '—',
    },
    {
      title: 'Nopol',
      index: 'plate_number',
      width: '120px',
      format: (item: BeritaAcara) => item.plate_number ?? '—',
    },
    {
      title: 'Hasil',
      index: 'status_akhir',
      width: '110px',
      type: 'tag',
      tag: {
        GO: { text: 'GO', color: tvcStatusAkhirColor('GO') },
        'NO GO': { text: 'NO GO', color: tvcStatusAkhirColor('NO GO') },
        PASANG: { text: 'PASANG', color: 'success' },
        LEPAS: { text: 'LEPAS', color: 'warning' },
        APPROVED: { text: 'APPROVED', color: 'success' },
      },
    },
    {
      title: 'Diterbitkan',
      index: 'issued_at',
      width: '150px',
      type: 'date',
      dateFormat: 'dd MMM yyyy HH:mm',
    },
    {
      title: 'Dibuat oleh',
      index: 'created_by_name',
      format: (item: BeritaAcara) => item.created_by_name ?? '—',
    },
    {
      title: 'Actions',
      fixed: 'right',
      width: '120px',
      buttons: [
        { icon: 'eye', tooltip: 'Detail', click: (item: BeritaAcara) => this.view(item) },
        { icon: 'printer', tooltip: 'Cetak PDF', click: (item: BeritaAcara) => this.print(item) },
      ],
    },
  ];

  onTableAction(_type: DataTableActionEmit): void {
    // refresh handled by table card
  }

  onFiltersVisibleChange(visible: boolean): void {
    this.filtersVisible.set(visible);
  }

  applyFilters(): void {
    this.table.reset(this.filterQuery());
  }

  resetFilters(): void {
    this.typeFilter.set('');
    this.table.reset({});
  }

  view(item: BeritaAcara): void {
    this.router.navigate(['/berita-acara', item.id]);
  }

  print(item: BeritaAcara): void {
    this.router.navigate(['/berita-acara', item.id, 'print']);
  }
}
