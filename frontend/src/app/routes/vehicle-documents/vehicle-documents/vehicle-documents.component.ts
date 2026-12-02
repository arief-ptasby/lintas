import { ChangeDetectionStrategy, Component, ViewChild, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  PERMISSIONS,
  SessionService,
  VehicleDocument,
  VehicleDocumentsService,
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
  selector: 'app-vehicle-documents',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, LintasDataTableCardComponent],
  templateUrl: './vehicle-documents.component.html',
})
export class VehicleDocumentsComponent {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly vehicleDocumentsService = inject(VehicleDocumentsService);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly canCreate = computed(() =>
    this.session.hasPermission(PERMISSIONS.VEHICLE_DOCUMENTS.CREATE),
  );
  readonly canUpdate = computed(() =>
    this.session.hasPermission(PERMISSIONS.VEHICLE_DOCUMENTS.UPDATE),
  );
  readonly canDelete = computed(() =>
    this.session.hasPermission(PERMISSIONS.VEHICLE_DOCUMENTS.DELETE),
  );

  get tableActions(): DataTableActionInput[] {
    const actions: DataTableActionInput[] = [];
    if (this.canCreate()) {
      actions.push({ type: 'add', label: 'Tambah Dokumen', primary: true });
    }
    actions.push({ type: 'refresh' });
    return actions;
  }

  readonly tableUrl = 'vehicle-documents';

  columns: STColumn[] = [
    { title: 'Vehicle ID', index: 'vehicle_id', width: '100px' },
    { title: 'Merek', index: 'brand' },
    { title: 'Tahun', index: 'year', width: '80px' },
    { title: 'Tipe', index: 'vehicle_type' },
    {
      title: 'Actions',
      fixed: 'right',
      width: '120px',
      buttons: [
        { icon: 'eye', tooltip: 'Detail', click: (item: VehicleDocument) => this.view(item) },
        {
          icon: 'edit',
          tooltip: 'Edit',
          iif: () => this.canUpdate(),
          click: (item: VehicleDocument) => this.edit(item),
        },
        {
          icon: 'delete',
          tooltip: 'Hapus',
          className: 'text-error',
          pop: 'Hapus dokumen ini?',
          iif: () => this.canDelete(),
          click: (item: VehicleDocument) => this.remove(item),
        },
      ],
    },
  ];

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.vehicleDocumentsService.delete(id)),
    onSuccess: () => {
      this.msg.success('Dokumen berhasil dihapus');
      this.table.reload();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus dokumen'));
    },
  }));

  onTableAction(type: DataTableActionEmit): void {
    if (type === 'add') {
      this.router.navigate(['/vehicle-documents/new']);
    }
  }

  view(doc: VehicleDocument): void {
    this.router.navigate(['/vehicle-documents', doc.id]);
  }

  edit(doc: VehicleDocument): void {
    this.router.navigate(['/vehicle-documents', doc.id, 'edit']);
  }

  remove(doc: VehicleDocument): void {
    this.deleteMutation.mutate(doc.id);
  }
}
