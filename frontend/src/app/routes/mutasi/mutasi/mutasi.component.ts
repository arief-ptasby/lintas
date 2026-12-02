import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MutasiVehicleListItem } from '@core';
import { STColumn } from '@delon/abc/st';
import { DataTableActionInput, LintasDataTableCardComponent, SHARED_IMPORTS } from '@shared';

@Component({
  selector: 'app-mutasi',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, LintasDataTableCardComponent],
  templateUrl: './mutasi.component.html',
})
export class MutasiComponent {
  private readonly router = inject(Router);

  get tableActions(): DataTableActionInput[] {
    return [{ type: 'refresh' }];
  }

  readonly tableUrl = 'mutasi';

  columns: STColumn[] = [
    { title: 'ID MT', index: 'fleet_code', width: '120px' },
    { title: 'Nopol', index: 'plate_number', width: '130px' },
    {
      title: 'Regional',
      index: 'regional',
      format: (item: MutasiVehicleListItem) => item.regional?.name ?? '—',
    },
    {
      title: 'Terminal',
      index: 'terminal',
      format: (item: MutasiVehicleListItem) => item.terminal?.name ?? '—',
    },
    {
      title: 'Axle',
      index: 'axle',
      width: '100px',
      format: (item: MutasiVehicleListItem) => item.axle?.code ?? '—',
    },
    {
      title: 'Odometer',
      index: 'odometer',
      width: '110px',
      format: (item: MutasiVehicleListItem) => `${item.odometer ?? 0} KM`,
    },
    {
      title: 'Actions',
      fixed: 'right',
      width: '120px',
      buttons: [
        {
          text: 'Kelola Ban',
          click: (item: MutasiVehicleListItem) => this.open(item),
        },
      ],
    },
  ];

  open(item: MutasiVehicleListItem): void {
    this.router.navigate(['/mutasi', item.id]);
  }
}
