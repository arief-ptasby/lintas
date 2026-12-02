import { ChangeDetectionStrategy, Component, ViewChild, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  PERMISSIONS,
  SessionService,
  Warehouse,
  warehouseStorageTypeLabel,
  WarehousesService,
  mutationErrorMessage,
} from '@core';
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
  selector: 'app-warehouses',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, LintasDataTableCardComponent],
  templateUrl: './warehouses.component.html',
})
export class WarehousesComponent {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly warehousesService = inject(WarehousesService);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly canCreate = computed(() => this.session.hasPermission(PERMISSIONS.WAREHOUSES.CREATE));
  readonly canUpdate = computed(() => this.session.hasPermission(PERMISSIONS.WAREHOUSES.UPDATE));
  readonly canDelete = computed(() => this.session.hasPermission(PERMISSIONS.WAREHOUSES.DELETE));

  get tableActions(): DataTableActionInput[] {
    const actions: DataTableActionInput[] = [];
    if (this.canCreate()) {
      actions.push({ type: 'add', label: 'Tambah Gudang', primary: true });
    }
    actions.push({ type: 'refresh' });
    return actions;
  }

  readonly tableUrl = 'settings/warehouses';

  columns: STColumn[] = [
    { title: 'Kode', index: 'code', width: '140px' },
    { title: 'Nama', index: 'name' },
    {
      title: 'Tipe',
      index: 'storage_type',
      width: '160px',
      format: (item: Warehouse) => warehouseStorageTypeLabel(item.storage_type),
    },
    {
      title: 'Kapasitas',
      index: 'capacity_tire',
      width: '100px',
      format: (item: Warehouse) => (item.capacity_tire != null ? String(item.capacity_tire) : '—'),
    },
    {
      title: 'Actions',
      fixed: 'right',
      width: '120px',
      buttons: [
        { icon: 'eye', tooltip: 'Detail', click: (item: Warehouse) => this.view(item) },
        {
          icon: 'edit',
          tooltip: 'Edit',
          iif: () => this.canUpdate(),
          click: (item: Warehouse) => this.edit(item),
        },
        {
          icon: 'delete',
          tooltip: 'Nonaktifkan',
          className: 'text-error',
          pop: 'Nonaktifkan gudang ini?',
          iif: () => this.canDelete(),
          click: (item: Warehouse) => this.remove(item),
        },
      ],
    },
  ];

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.warehousesService.delete(id)),
    onSuccess: () => {
      this.msg.success('Gudang berhasil dinonaktifkan');
      this.table.reload();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menonaktifkan gudang'));
    },
  }));

  onTableAction(type: DataTableActionEmit): void {
    if (type === 'add') {
      this.router.navigate(['/warehouses/new']);
    }
  }

  view(warehouse: Warehouse): void {
    this.router.navigate(['/warehouses', warehouse.id]);
  }

  edit(warehouse: Warehouse): void {
    this.router.navigate(['/warehouses', warehouse.id, 'edit']);
  }

  remove(warehouse: Warehouse): void {
    this.deleteMutation.mutate(warehouse.id);
  }
}
