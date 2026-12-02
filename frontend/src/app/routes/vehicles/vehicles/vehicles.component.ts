import { ChangeDetectionStrategy, Component, ViewChild, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { PERMISSIONS, SessionService, Vehicle, VehiclesService, mutationErrorMessage } from '@core';
import { STColumn } from '@delon/abc/st';
import {
  DataTableActionEmit,
  DataTableActionInput,
  LintasDataTableCardComponent,
  SHARED_IMPORTS,
} from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-vehicles',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, LintasDataTableCardComponent],
  templateUrl: './vehicles.component.html',
})
export class VehiclesComponent {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly vehiclesService = inject(VehiclesService);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly canCreate = computed(() => this.session.hasPermission(PERMISSIONS.VEHICLES.CREATE));
  readonly canUpdate = computed(() => this.session.hasPermission(PERMISSIONS.VEHICLES.UPDATE));
  readonly canDelete = computed(() => this.session.hasPermission(PERMISSIONS.VEHICLES.DELETE));

  get tableActions(): DataTableActionInput[] {
    const actions: DataTableActionInput[] = [];
    if (this.canCreate()) {
      actions.push({ type: 'add', label: 'Tambah Armada', primary: true });
    }
    actions.push({ type: 'refresh' });
    return actions;
  }

  readonly tableUrl = 'vehicles';

  columns: STColumn[] = [
    { title: 'Fleet Code', index: 'fleet_code', width: '140px' },
    { title: 'Plat', index: 'plate_number', width: '140px' },
    {
      title: 'Regional',
      index: 'regional',
      format: (item: Vehicle) => item.regional?.name ?? '-',
    },
    {
      title: 'Terminal',
      index: 'terminal',
      format: (item: Vehicle) => item.terminal?.name ?? '-',
    },
    {
      title: 'Perusahaan',
      index: 'company',
      format: (item: Vehicle) => item.company?.name ?? '-',
    },
    {
      title: 'Status',
      index: 'status',
      width: '100px',
      type: 'tag',
      tag: {
        ACTIVE: { text: 'Active', color: 'success' },
        INACTIVE: { text: 'Inactive', color: 'default' },
      },
    },
    {
      title: 'Actions',
      fixed: 'right',
      width: '120px',
      buttons: [
        {
          icon: 'eye',
          tooltip: 'Detail',
          click: (item: Vehicle) => this.view(item),
        },
        {
          icon: 'edit',
          tooltip: 'Edit',
          iif: () => this.canUpdate(),
          click: (item: Vehicle) => this.edit(item),
        },
        {
          icon: 'delete',
          tooltip: 'Hapus',
          className: 'text-error',
          pop: 'Hapus armada ini?',
          iif: () => this.canDelete(),
          click: (item: Vehicle) => this.remove(item),
        },
      ],
    },
  ];

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.vehiclesService.delete(id)),
    onSuccess: () => {
      this.msg.success('Armada berhasil dihapus');
      this.table.reload();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus armada'));
    },
  }));

  onTableAction(type: DataTableActionEmit): void {
    if (type === 'add') {
      this.router.navigate(['/vehicles/new']);
    }
  }

  view(vehicle: Vehicle): void {
    this.router.navigate(['/vehicles', vehicle.id]);
  }

  edit(vehicle: Vehicle): void {
    this.router.navigate(['/vehicles', vehicle.id, 'edit']);
  }

  remove(vehicle: Vehicle): void {
    this.deleteMutation.mutate(vehicle.id);
  }
}
